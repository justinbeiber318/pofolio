import { expect, test, type Page } from '@playwright/test';
import { dismissDialogue, enterLab, getMode, waitFrames, watchErrors } from './helpers';

// M3.6: rã robot luân phiên, hủy giữa chừng, ráp đúng chỗ cũ. Chụp ảnh từng con khi rã.

type Id = 'sensor_car' | 'brick_rover' | 'leg_bot';
const progress = (page: Page, id: Id) => page.evaluate((r) => window.__lab?.burstProgress(r) ?? -1, id);
const homeDistance = (page: Page, id: Id) => page.evaluate((r) => window.__lab?.burstHomeDistance(r) ?? -1, id);
const waitProgress = (page: Page, id: Id, value: 0 | 1) =>
  page.waitForFunction(([r, v]) => window.__lab?.burstProgress(r as Id) === v, [id, value] as const, { timeout: 30_000 });

async function openRobotView(page: Page, touch = false) {
  await enterLab(page, touch);
  await page.evaluate(() => window.__lab?.setPose(-2.6, 1.0, 0, -0.1));
  await page.waitForFunction(() => window.__lab?.focus() === 'robot');
  if (touch) await page.getByRole('button', { name: /Xem: Bàn robotics/ }).tap();
  else await page.keyboard.press('KeyE');
  await page.waitForFunction(() => window.__lab?.cameraBlend() === 1, undefined, { timeout: 20_000 });
  // Lần đầu vào khu này Huy giới thiệu: nhấn qua để dùng được các nút
  await dismissDialogue(page, touch);
}

const SIZES = [
  { width: 1280, height: 720, touch: false },
  { width: 700, height: 600, touch: false },
  { width: 390, height: 844, touch: true },
] as const;

for (const size of SIZES) {
  const name = `${size.width}x${size.height}`;
  test.describe(name, () => {
    test.use(size.touch ? { viewport: size, isMobile: true, hasTouch: true } : { viewport: size });

    test('rã luân phiên ba con, có tên sáu mảnh chính, ráp lại đúng chỗ', async ({ page }) => {
      const errors = watchErrors(page);
      await openRobotView(page, size.touch);
      const press = async (label: RegExp) => {
        const button = page.getByRole('button', { name: label });
        await (size.touch ? button.tap() : button.click());
      };

      const order: Id[] = ['sensor_car', 'brick_rover', 'leg_bot'];
      await press(/^Rã: /);
      for (let i = 0; i < order.length; i++) {
        const id = order[i] as Id;
        await waitProgress(page, id, 1);
        await page.waitForFunction(() => window.__lab?.cameraBurstBlend() === 1);
        await expect(page.locator('[aria-expanded]')).toHaveCount(6);
        // Rã đủ ba con thì Huy nhắc bấm Quay lại để sang màn hình dự án: nhấn qua
        if (i === order.length - 1) {
          await expect.poll(() => page.evaluate(() => window.__lab?.dialogue())).toEqual(['robots_done']);
          await dismissDialogue(page, size.touch);
        }
        await waitFrames(page, 3);
        await page.screenshot({ path: `shots/burst-${id}-${name}.png` });
        const info = await page.evaluate(() => window.__lab?.renderInfo());
        expect(info?.calls ?? 0).toBeLessThanOrEqual(150);
        if (i < order.length - 1) {
          await press(/^Rã con tiếp/);
          await waitProgress(page, id, 0);
          expect(await homeDistance(page, id)).toBeLessThan(1e-6);
        }
      }
      // Mở một bảng kỹ năng: hiện "mình đã làm gì"
      const card = page.locator('[aria-expanded]').filter({ hasText: 'Lắp ráp cơ khí' });
      await (size.touch ? card.tap() : card.click());
      await expect(card).toHaveAttribute('aria-expanded', 'true');
      await expect(page.getByText('Mình lắp khung, bánh, xích, khớp nối và ốc vít.')).toBeVisible();
      await page.screenshot({ path: `shots/burst-card-open-${name}.png` });
      await (size.touch ? card.tap() : card.click());
      await expect(card).toHaveAttribute('aria-expanded', 'false');

      await press(/^Ráp lại$/);
      await waitProgress(page, 'leg_bot', 0);
      expect(await homeDistance(page, 'leg_bot')).toBeLessThan(1e-6);
      await expect(page.getByRole('button', { name: /^Rã: / })).toContainText('Xe cảm biến');
      expect(errors).toEqual([]);
    });
  });
}

test.describe('hủy giữa chừng', () => {
  test.use({ viewport: { width: 1280, height: 720 } });

  test('rã rồi hủy liên tục 10 lần vẫn ráp về đúng chỗ cũ', async ({ page }) => {
    await openRobotView(page);
    for (let i = 0; i < 10; i++) {
      await page.getByRole('button', { name: /^Rã: / }).click();
      // Lần rã con thứ ba Huy nhắc bấm Quay lại: nhấn qua (các lần khác không có câu nào)
      await dismissDialogue(page);
      await waitFrames(page, 2 + (i % 4));
      await page.getByRole('button', { name: /^Ráp lại$/ }).click();
    }
    for (const id of ['sensor_car', 'brick_rover', 'leg_bot'] as const) {
      await waitProgress(page, id, 0);
      expect(await homeDistance(page, id)).toBeLessThan(1e-6);
    }
  });

  test('Esc khi đang rã thì ráp lại, Esc lần nữa mới ra ngoài', async ({ page }) => {
    await openRobotView(page);
    await page.getByRole('button', { name: /^Rã: / }).click();
    await page.waitForFunction(() => (window.__lab?.burstProgress('sensor_car') ?? 0) > 0.3);
    await page.keyboard.press('Escape');
    expect(await getMode(page)).toBe('robotView');
    await waitProgress(page, 'sensor_car', 0);
    expect(await progress(page, 'sensor_car')).toBe(0);
    await page.keyboard.press('Escape');
    expect(await getMode(page)).toBe('explore');
  });

  test('bấm Quay lại khi đang rã thì robot ráp lại', async ({ page }) => {
    await openRobotView(page);
    await page.getByRole('button', { name: /^Rã: / }).click();
    await waitProgress(page, 'sensor_car', 1);
    await page.getByRole('button', { name: 'Quay lại' }).click();
    await waitProgress(page, 'sensor_car', 0);
    expect(await homeDistance(page, 'sensor_car')).toBeLessThan(1e-6);
    // Camera về hẳn mắt người xem, không còn lớp ngẩng lên lúc rã
    await page.waitForFunction(() => window.__lab?.cameraBlend() === 0 && window.__lab?.cameraBurstBlend() === 0);
  });
});
