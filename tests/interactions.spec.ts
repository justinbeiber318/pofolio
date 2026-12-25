import { expect, test, type Page } from '@playwright/test';
import { dismissDialogue, enterLab, getMode, getPose, waitFrames, watchErrors } from './helpers';

// M2: nhìn vật thì có gợi ý, E để xem, camera bay vào ra, Esc và đổi tab, khung chat.
// Bàn robotics ở (-2.6, -1.2), màn hình lớn ở (2, -4.84). Yaw 0 là nhìn về -z.

const NEAR_TABLE = [-2.6, 1.0, 0, 0] as const;
const NEAR_SCREEN = [2, 0, 0, 0] as const;

const setPose = (page: Page, [x, z, yaw, pitch]: readonly [number, number, number, number]) =>
  page.evaluate(([px, pz, py, pp]) => window.__lab?.setPose(px, pz, py, pp), [x, z, yaw, pitch] as const);
const blend = (page: Page) => page.evaluate(() => window.__lab?.cameraBlend() ?? -1);
const waitBlend = (page: Page, value: 0 | 1) =>
  page.waitForFunction((v) => window.__lab?.cameraBlend() === v, value, { timeout: 20_000 });

test.describe('chuột và bàn phím', () => {
  test.use({ viewport: { width: 1280, height: 720 } });

  test('nhìn bàn robotics thì có gợi ý; E để vào, Esc để ra, về đúng chỗ cũ và đi tiếp được', async ({ page }) => {
    const errors = watchErrors(page);
    await enterLab(page);
    await setPose(page, NEAR_TABLE);
    await page.waitForFunction(() => window.__lab?.focus() === 'robot');
    await expect(page.getByRole('button', { name: /Bàn robotics/ })).toBeVisible();

    await page.keyboard.press('KeyE');
    expect(await getMode(page)).toBe('robotView');
    await waitBlend(page, 1);
    await expect(page.getByRole('heading', { name: 'Bàn robotics' })).toBeVisible();
    await dismissDialogue(page);

    await page.keyboard.press('Escape');
    expect(await getMode(page)).toBe('explore');
    await waitBlend(page, 0);
    const pose = await getPose(page);
    expect(pose.x).toBeCloseTo(NEAR_TABLE[0], 5);
    expect(pose.z).toBeCloseTo(NEAR_TABLE[1], 5);

    await page.keyboard.down('KeyS');
    await page.waitForFunction(() => (window.__lab?.getPose().z ?? 0) > 1.3, undefined, { timeout: 10_000 });
    await page.keyboard.up('KeyS');
    expect(errors).toEqual([]);
  });

  test('vào ra liên tục 10 lần, cả khi camera đang bay, vẫn về đúng chỗ và không kẹt', async ({ page }) => {
    await enterLab(page);
    await setPose(page, NEAR_SCREEN);
    await page.waitForFunction(() => window.__lab?.focus() === 'screen');
    // Lần vào đầu tiên Huy giới thiệu màn hình (người xem tới màn hình trước nên Huy đi theo),
    // ra lần đầu thì Huy rủ quay lại bàn robotics: nhấn qua cả hai, các lần sau không nói lại
    await page.keyboard.press('KeyE');
    await waitBlend(page, 1);
    await dismissDialogue(page);
    await page.keyboard.press('Escape');
    await waitBlend(page, 0);
    await expect.poll(() => page.evaluate(() => window.__lab?.dialogue())).toEqual(['lead_robot_back']);
    await dismissDialogue(page);
    await page.waitForFunction(() => window.__lab?.focus() === 'screen');
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('KeyE');
      await waitFrames(page, 1 + (i % 3));
      await page.keyboard.press('Escape');
      await waitBlend(page, 0);
      // Bộ dò vật đang nhìn chạy 10 lần mỗi giây: đợi nó thấy lại màn hình
      await page.waitForFunction(() => window.__lab?.focus() === 'screen');
    }
    expect(await getMode(page)).toBe('explore');
    const pose = await getPose(page);
    expect(pose.x).toBeCloseTo(NEAR_SCREEN[0], 5);
    expect(pose.z).toBeCloseTo(NEAR_SCREEN[1], 5);
    expect(await blend(page)).toBe(0);
  });

  test('đang xem thì đổi tab không bật tạm dừng; trợ giúp đóng lại về chế độ xem', async ({ page }) => {
    await enterLab(page);
    await setPose(page, NEAR_SCREEN);
    await page.waitForFunction(() => window.__lab?.focus() === 'screen');
    await page.keyboard.press('KeyE');
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(await getMode(page)).toBe('screenView');

    await page.keyboard.press('KeyH');
    expect(await getMode(page)).toBe('menu');
    await page.keyboard.press('Escape');
    expect(await getMode(page)).toBe('screenView');
    expect(await blend(page)).toBeGreaterThan(0);
  });

  test('nút Quay lại trả về explore; đang xem thì không đi được', async ({ page }) => {
    await enterLab(page);
    await setPose(page, NEAR_TABLE);
    await page.waitForFunction(() => window.__lab?.focus() === 'robot');
    await page.keyboard.press('KeyE');
    await waitBlend(page, 1);
    await dismissDialogue(page);
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(400);
    await page.keyboard.up('KeyW');
    expect((await getPose(page)).z).toBeCloseTo(NEAR_TABLE[1], 5);

    await page.getByRole('button', { name: 'Quay lại' }).click();
    expect(await getMode(page)).toBe('explore');
    await waitBlend(page, 0);
  });

  test('mở cửa thì Huy chào, có nhãn nháp; đang nói thì không đi, không xem được, nhấn mới sang câu', async ({ page }) => {
    await enterLab(page, false, true);
    await expect(page.getByText('Bản nháp').first()).toBeVisible();
    // Câu đầy đủ nằm trong vùng aria-live để trình đọc màn hình đọc một lần
    const live = page.locator('[aria-live="polite"]');
    await expect(live).toContainText('Mời bạn vào phòng lab');
    // Không tự sang câu
    await page.waitForTimeout(4000);
    await expect(live).toContainText('Mời bạn vào phòng lab');

    // Đứng trong phòng, nhìn bàn robotics: phím đi và E đều không có tác dụng
    await setPose(page, NEAR_TABLE);
    await page.keyboard.down('KeyS');
    await page.waitForTimeout(400);
    await page.keyboard.up('KeyS');
    expect((await getPose(page)).z).toBeCloseTo(NEAR_TABLE[1], 5);
    await page.keyboard.press('KeyE');
    expect(await getMode(page)).toBe('explore');
    await expect(page.getByRole('button', { name: /Bàn robotics/ })).toHaveCount(0);

    // Space (hoặc E, Enter, nhấn chuột) để sang câu: câu chào đã chạy xong nên sang câu kế
    await page.keyboard.press('Space');
    await expect(live).toContainText('WASD hoặc phím mũi tên');
    await dismissDialogue(page);
    expect(await getMode(page)).toBe('explore');
    await page.keyboard.down('KeyS');
    await page.waitForFunction((z) => (window.__lab?.getPose().z ?? 0) > z + 0.2, NEAR_TABLE[1], { timeout: 10_000 });
    await page.keyboard.up('KeyS');
  });
});

test.describe('cảm ứng', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('nút Xem để vào, Quay lại để ra; khi xem thì ẩn cần xoay', async ({ page }) => {
    const errors = watchErrors(page);
    await enterLab(page, true);
    await setPose(page, NEAR_TABLE);
    const view = page.getByRole('button', { name: /Xem: Bàn robotics/ });
    await expect(view).toBeVisible();
    await view.tap();
    expect(await getMode(page)).toBe('robotView');
    await expect(page.getByTestId('touch-stick')).toHaveCount(0);
    await waitBlend(page, 1);
    await dismissDialogue(page, true);
    await page.getByRole('button', { name: 'Quay lại' }).tap();
    await waitBlend(page, 0);
    await expect(page.getByTestId('touch-stick')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('chạm khung chat: lần đầu hiện hết câu, lần sau sang câu khác; có câu chỉ cách đi bằng cảm ứng', async ({ page }) => {
    await enterLab(page, true, true);
    const box = page.locator('[title^="Nhấn để xem hết câu"]');
    const live = page.locator('[aria-live="polite"]');
    await expect(box).toBeVisible();
    // Câu nào đang hiện cũng được (máy test chạy chậm, câu chào có thể đã qua)
    await box.tap();
    const full = (await live.textContent()) ?? '';
    expect(full.length).toBeGreaterThan(10);
    await expect(box).toContainText(full);
    await box.tap();
    await expect.poll(async () => (await live.count()) === 0 || (await live.textContent()) !== full).toBe(true);

    // Người dùng cảm ứng được chỉ cách đi bằng cần xoay, không phải WASD
    expect(full.includes('WASD')).toBe(false);
  });
});
