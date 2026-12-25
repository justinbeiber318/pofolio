import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { watchErrors } from './helpers';

// Chụp từng robot ở góc gần với ảnh thật, rồi ghép cạnh ảnh thật để Huy duyệt hình dáng.
// Ảnh thật nằm trong reference/ (không đưa lên web): nhúng thẳng vào trang chụp.

const ROBOTS = [
  { id: 'brick_rover', photo: 'reference/robot-photos/brick-rover/front-group.png', yaw: -0.18, pitch: 0.3, distance: 2.0, label: 'Robot lắp gạch bánh xích' },
  { id: 'sensor_car', photo: 'reference/robot-photos/sensor-car/three-quarter.png', yaw: -0.75, pitch: 0.42, distance: 1.4, label: 'Xe cảm biến bốn bánh' },
  { id: 'leg_bot', photo: 'reference/robot-photos/leg-bot/three-quarter.png', yaw: -0.6, pitch: 0.32, distance: 1.45, label: 'Robot khung nhôm có càng' },
] as const;

test.use({ viewport: { width: 800, height: 800 } });

for (const r of ROBOTS) {
  test(`so sánh ${r.id} với ảnh thật`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto(`/?robot=${r.id}&yaw=${r.yaw}&pitch=${r.pitch}&distance=${r.distance}`);
    await expect(page.locator('canvas')).toBeVisible({ timeout: 45_000 });
    await page.waitForTimeout(800);
    const render = await page.screenshot({ path: `shots/robot-${r.id}.png` });
    // Thêm một góc nhìn từ phía sau chéo để thấy phần đã đoán
    await page.goto(`/?robot=${r.id}&yaw=${r.yaw + 2.6}&pitch=${r.pitch}&distance=${r.distance}`);
    await page.waitForTimeout(800);
    const back = await page.screenshot({ path: `shots/robot-${r.id}-back.png` });

    const photo = readFileSync(r.photo).toString('base64');
    await page.setViewportSize({ width: 1800, height: 680 });
    await page.setContent(`<!doctype html><html><body style="margin:0;background:#18303a;font:600 22px system-ui;color:#fff1d6">
      <div style="display:flex;gap:16px;padding:16px">
        <figure style="margin:0;width:580px"><img style="width:580px;height:580px;object-fit:contain;background:#fff" src="data:image/png;base64,${photo}"><figcaption>Ảnh Huy gửi</figcaption></figure>
        <figure style="margin:0;width:580px"><img style="width:580px;height:580px" src="data:image/png;base64,${render.toString('base64')}"><figcaption>Bản dựng 3D: ${r.label}</figcaption></figure>
        <figure style="margin:0;width:580px"><img style="width:580px;height:580px" src="data:image/png;base64,${back.toString('base64')}"><figcaption>Phía sau (phần đoán)</figcaption></figure>
      </div></body></html>`);
    await page.screenshot({ path: `shots/compare-${r.id}.png` });
    expect(errors).toEqual([]);
  });
}
