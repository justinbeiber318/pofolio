import { expect, test } from '@playwright/test';
import { dismissDialogue, reachDoor, VIEWPORTS, waitFrames, watchErrors } from './helpers';

// Chụp các màn để tự mở ra xem. Ảnh lưu ở shots/<tên>-<rộng>x<cao>.png.

/** Các góc nhìn trong phòng: x, z, yaw, pitch. Yaw 0 là nhìn về tường màn hình. */
const LAB_VIEWS = {
  'lab-start': [0, 3.6, 0, -0.05],
  'lab-table': [0.4, 1.6, 0.82, -0.25],
  'lab-screen': [2, 0.6, 0, 0.08],
  'lab-overview': [5.3, 4.3, 0.78, -0.18],
  'lab-door': [0, -0.5, Math.PI, 0],
  // Khuôn viên trường
  'yard-from-door': [0, 6.2, Math.PI, 0.02],
  'yard-tree': [-1.8, 10.2, Math.PI - 0.75, -0.12],
  'yard-benches': [2.6, 6.6, Math.PI + 0.95, -0.1],
  'yard-playground': [0, 16.2, Math.PI, 0.05],
  'window-garden': [-4.2, 0.5, Math.PI / 2, -0.05],
} as const;

/**
 * Ngưỡng cho lúc đi lại trong phòng. Chốt 20 ở M1.6, nâng lên 24 khi thêm NPC Huy (24/12/2026):
 * Huy 4 draw call (đầu, thân, hai tay, hai chân) và mũi tên chỉ đường 1.
 */
const MAX_DRAW_CALLS = 24;

for (const viewport of VIEWPORTS) {
  const size = `${viewport.width}x${viewport.height}`;
  const touch = viewport.width < 500;

  test.describe(size, () => {
    // Cỡ điện thoại thì giả lập màn cảm ứng: dùng bản nhẹ và hiện cần xoay
    test.use(touch ? { viewport, isMobile: true, hasTouch: true } : { viewport });

    test('chọn ngôn ngữ rồi vào trang 2D', async ({ page }) => {
      const errors = watchErrors(page);

      await page.goto('/?2d');
      await expect(page.getByRole('button', { name: 'Tiếng Việt' })).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `shots/language-gate-${size}.png` });

      await page.getByRole('button', { name: 'Tiếng Việt' }).click();
      await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
      await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
      await page.screenshot({ path: `shots/fallback-vi-${size}.png`, fullPage: true });

      await page.getByRole('button', { name: /English/ }).click();
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await page.screenshot({ path: `shots/fallback-en-${size}.png`, fullPage: true });

      expect(errors).toEqual([]);
    });

    test('phòng 3D: ngoài cửa, các góc nhìn, menu', async ({ page }) => {
      // Nhiều góc chụp, có đợi Huy đi tới bàn: dài hơn mức mặc định
      test.setTimeout(180_000);
      const errors = watchErrors(page);
      await reachDoor(page, touch);
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `shots/outside-${size}.png` });

      const open = page.getByRole('button', { name: 'Mở cửa' });
      await (touch ? open.tap() : open.click());
      await page.waitForFunction(() => (window.__lab?.doorProgress() ?? 0) >= 1, undefined, { timeout: 30_000 });
      await page.evaluate(() => window.__lab?.setPose(0, 10.5, 0, 0.06));
      await waitFrames(page, 3);
      await page.screenshot({ path: `shots/door-open-${size}.png` });
      // Huy chào: khung chat chặn mọi hành động tới khi nhấn qua hết câu
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `shots/greet-${size}.png` });
      await dismissDialogue(page, touch);

      // Huy đi trước tới bàn robotics, mũi tên trên sàn chỉ đường
      await page.evaluate(() => window.__lab?.setPose(-0.2, 4.8, 0.45, -0.25));
      await page.waitForFunction(() => window.__lab?.npc().walking === true, undefined, { timeout: 20_000 });
      await page.waitForTimeout(900);
      await page.screenshot({ path: `shots/npc-lead-${size}.png` });
      // Đi theo tới bàn, đợi Huy tới chỗ đứng cạnh bàn rồi mới chụp các góc phòng
      await page.evaluate(() => window.__lab?.setPose(-1.4, 1.4, 0.3, 0));
      await page.waitForFunction(() => window.__lab?.npc().walking === false && (window.__lab?.npc().z ?? 9) < 0, undefined, { timeout: 15_000 });

      for (const [name, [x, z, yaw, pitch]] of Object.entries(LAB_VIEWS)) {
        await page.evaluate(([px, pz, py, pp]) => window.__lab?.setPose(px, pz, py, pp), [x, z, yaw, pitch] as const);
        await waitFrames(page, 3);
        await page.screenshot({ path: `shots/${name}-${size}.png` });
        await page.waitForTimeout(600); // đợi số đo nửa giây
        const info = await page.evaluate(() => window.__lab?.renderInfo());
        console.log(`${name} ${size}: ${info?.calls ?? '?'} draw call, ${info?.triangles ?? '?'} tam giác`);
        expect(info?.calls ?? 0).toBeLessThanOrEqual(MAX_DRAW_CALLS);
      }

      // Gợi ý tương tác và hai chế độ xem
      for (const [id, pose, label] of [
        ['robot', [-2.6, 1.0, 0, -0.1], 'Bàn robotics'],
        ['screen', [2, 0, 0, 0.05], 'Màn hình dự án'],
      ] as const) {
        await page.evaluate(([x, z, yaw, pitch]) => window.__lab?.setPose(x, z, yaw, pitch), pose);
        await page.waitForFunction((target) => window.__lab?.focus() === target, id);
        await page.screenshot({ path: `shots/prompt-${id}-${size}.png` });
        if (touch) await page.getByRole('button', { name: `Xem: ${label}` }).tap();
        else await page.keyboard.press('KeyE');
        await page.waitForFunction(() => window.__lab?.cameraBlend() === 1, undefined, { timeout: 20_000 });
        await waitFrames(page, 3);
        await page.screenshot({ path: `shots/view-${id}-${size}.png` });
        await dismissDialogue(page, touch);
        if (touch) await page.getByRole('button', { name: 'Quay lại' }).tap();
        else await page.keyboard.press('Escape');
        await page.waitForFunction(() => window.__lab?.cameraBlend() === 0, undefined, { timeout: 20_000 });
      }

      // Chuột đang khóa thì không bấm được nút trên màn hình: người xem bấm Esc
      if (touch) await page.getByRole('button', { name: 'Tạm dừng' }).tap();
      else await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog', { name: 'Tạm dừng' })).toBeVisible();
      await page.screenshot({ path: `shots/menu-pause-${size}.png` });
      const help = page.getByRole('button', { name: 'Cách điều khiển' });
      await (touch ? help.tap() : help.click());
      await page.screenshot({ path: `shots/menu-help-${size}.png` });

      expect(errors).toEqual([]);
    });
  });
}
