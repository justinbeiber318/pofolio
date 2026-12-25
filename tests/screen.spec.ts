import { expect, test, type Page } from '@playwright/test';
import { dismissDialogue, enterLab, getMode, waitFrames, watchErrors } from './helpers';

// M4: slide dự án trên màn hình lớn, chuyển slide, rã dự án và ráp lại. Chụp ảnh ở bốn cỡ.

async function openScreen(page: Page, touch: boolean) {
  await enterLab(page, touch);
  await page.evaluate(() => window.__lab?.setPose(2, 0, 0, 0.05));
  await page.waitForFunction(() => window.__lab?.focus() === 'screen');
  if (touch) await page.getByRole('button', { name: /Xem: Màn hình dự án/ }).tap();
  else await page.keyboard.press('KeyE');
  await page.waitForFunction(() => window.__lab?.cameraBlend() === 1, undefined, { timeout: 20_000 });
  // Lần đầu vào khu này Huy giới thiệu: nhấn qua để dùng được các nút
  await dismissDialogue(page, touch);
}

const SIZES = [
  { width: 1280, height: 720, touch: false },
  { width: 700, height: 600, touch: false },
  { width: 390, height: 844, touch: true },
  { width: 844, height: 390, touch: true },
] as const;

for (const size of SIZES) {
  const name = `${size.width}x${size.height}`;
  test.describe(name, () => {
    test.use(size.touch ? { viewport: size, isMobile: true, hasTouch: true } : { viewport: size });

    test('slide dự án đọc được, chuyển slide, rã và ráp lại', async ({ page }) => {
      const errors = watchErrors(page);
      await openScreen(page, size.touch);
      const press = async (label: RegExp) => {
        const button = page.getByRole('button', { name: label });
        await (size.touch ? button.tap() : button.click());
      };

      const title = page.locator('#slide-title');
      await expect(title).toContainText('UniLearn');
      await waitFrames(page, 3);
      await page.screenshot({ path: `shots/slide-0-${name}.png` });

      await press(/Slide tiếp/);
      await expect(title).toContainText('EaseMark');
      await press(/Slide trước/);
      await expect(title).toContainText('UniLearn');
      if (!size.touch) {
        await page.keyboard.press('ArrowLeft');
        await expect(title).toContainText('Web đánh giá học sinh');
        await page.keyboard.press('ArrowRight');
        await expect(title).toContainText('UniLearn');
      }
      // Chưa có ảnh sản phẩm thật: không có nút Xem kỹ hơn
      await expect(page.getByRole('button', { name: 'Xem kỹ hơn' })).toHaveCount(0);

      await press(/Rã dự án/);
      expect(await getMode(page)).toBe('webBurst');
      await page.waitForFunction(() => window.__lab?.webBurstProgress() === 1, undefined, { timeout: 30_000 });
      await waitFrames(page, 3);
      await page.screenshot({ path: `shots/web-burst-${name}.png` });
      const info = await page.evaluate(() => window.__lab?.renderInfo());
      expect(info?.calls ?? 0).toBeLessThanOrEqual(150);

      // Nhấn vào một khối kỹ năng: camera zoom vào, bảng chi tiết hiện, focus vào tiêu đề.
      // Máy tính nhấn thẳng vào khối 3D; điện thoại chạm vào bảng tên của khối.
      await expect(page.getByText(size.touch ? 'Chạm vào một khối để xem chi tiết' : 'Nhấn vào một khối để xem chi tiết')).toBeVisible();
      if (size.touch) {
        await page.locator('[data-card="web:database"] button').tap();
      } else {
        const at = await page.evaluate(() => window.__lab?.webBlockAt('database'));
        if (!at) throw new Error('Không thấy khối cơ sở dữ liệu');
        await page.mouse.click(((at.x + 1) / 2) * size.width, ((1 - at.y) / 2) * size.height);
      }
      expect(await page.evaluate(() => window.__lab?.webBlock())).toBe('database');
      await page.waitForFunction(() => window.__lab?.cameraZoomBlend() === 1, undefined, { timeout: 20_000 });
      const detail = page.getByRole('heading', { name: 'Thiết kế và quản lý dữ liệu' });
      await expect(detail).toBeFocused();
      await expect(page.locator('[data-card]')).toHaveCount(0);
      await page.waitForTimeout(500); // bảng hiện dần sau khi camera tới
      await page.screenshot({ path: `shots/web-zoom-${name}.png` });
      // Esc hoặc nút Quay lại: lùi ra, vẫn đang rã
      if (size.touch) await page.getByRole('button', { name: '‹ Quay lại' }).tap();
      else await page.keyboard.press('Escape');
      await page.waitForFunction(() => window.__lab?.cameraZoomBlend() === 0, undefined, { timeout: 20_000 });
      expect(await getMode(page)).toBe('webBurst');
      expect(await page.evaluate(() => window.__lab?.webBlock())).toBeNull();

      await press(/^Ráp lại$/);
      await page.waitForFunction(() => window.__lab?.webBurstProgress() === 0, undefined, { timeout: 30_000 });
      expect(await page.evaluate(() => window.__lab?.webHomeDistance() ?? -1)).toBeLessThan(1e-6);
      expect(await getMode(page)).toBe('screenView');
      expect(errors).toEqual([]);
    });
  });
}

test.describe('hủy giữa chừng', () => {
  test.use({ viewport: { width: 1280, height: 720 } });

  test('Esc khi đang rã dự án thì ráp lại về màn hình, Esc lần nữa mới ra ngoài', async ({ page }) => {
    await openScreen(page, false);
    await page.getByRole('button', { name: /Rã dự án/ }).click();
    await page.waitForFunction(() => (window.__lab?.webBurstProgress() ?? 0) > 0.3);
    await page.keyboard.press('Escape');
    expect(await getMode(page)).toBe('screenView');
    await page.waitForFunction(() => window.__lab?.webBurstProgress() === 0, undefined, { timeout: 30_000 });
    await page.keyboard.press('Escape');
    expect(await getMode(page)).toBe('explore');
  });
});
