import { expect, test } from '@playwright/test';
import { dismissDialogue, enterLab, getMode, getPose, reachDoor, watchErrors } from './helpers';

// Bấm phím và rê chuột thật trong trình duyệt, kiểm tra người xem đi và xoay đúng hướng.
// Chỉ kiểm tra hướng: Chromium không GPU vẽ chậm nên quãng đường ngắn hơn thật.
// Tốc độ chính xác đã có test ở src/world/player/movement.test.ts.

test.use({ viewport: { width: 1280, height: 720 } });

test('ngoài cửa chưa đi được, mở cửa rồi đi vào phòng được', async ({ page }) => {
  const errors = watchErrors(page);
  await reachDoor(page);
  expect(await getMode(page)).toBe('outside');
  const before = await getPose(page);
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(500);
  await page.keyboard.up('KeyW');
  expect((await getPose(page)).z).toBeCloseTo(before.z, 5);

  await page.getByRole('button', { name: 'Mở cửa' }).click();
  await page.waitForFunction(() => (window.__lab?.doorProgress() ?? 0) >= 1);
  expect(await getMode(page)).toBe('explore');
  // Huy chào: nhấn qua hết câu mới đi được
  await dismissDialogue(page);

  // Đứng sát cửa rồi đi thẳng vào
  await page.evaluate(() => window.__lab?.setPose(0, 6.2, 0, 0));
  await page.keyboard.down('KeyW');
  await page.waitForFunction(() => (window.__lab?.getPose().z ?? 9) < 4.6, undefined, { timeout: 15_000 });
  await page.keyboard.up('KeyW');
  expect(errors).toEqual([]);
});

test('W, D và phím mũi tên; nhả phím thì dừng', async ({ page }) => {
  const errors = watchErrors(page);
  await enterLab(page);
  await page.evaluate(() => window.__lab?.setPose(0, 2, 0, 0));

  await page.keyboard.down('KeyW');
  await page.waitForTimeout(600);
  await page.keyboard.up('KeyW');
  expect((await getPose(page)).z).toBeLessThan(1.8);

  await page.keyboard.down('KeyD');
  await page.waitForTimeout(400);
  await page.keyboard.up('KeyD');
  expect((await getPose(page)).x).toBeGreaterThan(0.1);

  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(400);
  await page.keyboard.up('ArrowLeft');
  expect((await getPose(page)).yaw).toBeGreaterThan(0.1);

  await page.waitForTimeout(1500);
  const stopped = await getPose(page);
  await page.waitForTimeout(400);
  const later = await getPose(page);
  expect(Math.hypot(later.x - stopped.x, later.z - stopped.z)).toBeLessThan(0.01);
  expect(errors).toEqual([]);
});

test('Esc mở tạm dừng, khóa di chuyển; Esc đóng lại', async ({ page }) => {
  await enterLab(page);
  await page.evaluate(() => window.__lab?.setPose(0, 2, 0, 0));
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Tạm dừng' })).toBeVisible();
  expect(await getMode(page)).toBe('menu');

  await page.keyboard.down('KeyW');
  await page.waitForTimeout(500);
  await page.keyboard.up('KeyW');
  expect((await getPose(page)).z).toBeCloseTo(2, 5);

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await getMode(page)).toBe('explore');
});

test('trợ giúp mở từ tạm dừng: Esc quay về tạm dừng; H mở và đóng trợ giúp', async ({ page }) => {
  await enterLab(page);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Cách điều khiển' }).click();
  await expect(page.getByRole('dialog', { name: 'Cách điều khiển' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Tạm dừng' })).toBeVisible();
  await page.keyboard.press('Escape');
  expect(await getMode(page)).toBe('explore');

  await page.keyboard.press('KeyH');
  await expect(page.getByRole('dialog', { name: 'Cách điều khiển' })).toBeVisible();
  await page.keyboard.press('KeyH');
  expect(await getMode(page)).toBe('explore');
});

test('nút Tiếp tục trả lại di chuyển; chuyển tab thì tự tạm dừng', async ({ page }) => {
  await enterLab(page);
  // Chuột đang khóa thì nút trên màn hình không bấm được (con trỏ bị ẩn): mở bằng Esc
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Tiếp tục' }).click();
  expect(await getMode(page)).toBe('explore');

  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  expect(await getMode(page)).toBe('menu');
});

test('mất focus khi đang giữ W thì không bị kẹt phím', async ({ page }) => {
  await enterLab(page);
  await page.evaluate(() => window.__lab?.setPose(0, 2, 0, 0));
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(200);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  // Đợi hết quán tính giảm tốc, rồi đo: nếu phím bị kẹt thì vẫn còn đi tiếp.
  await page.waitForTimeout(1500);
  const a = await getPose(page);
  await page.waitForTimeout(500);
  const b = await getPose(page);
  expect(Math.abs(b.z - a.z)).toBeLessThan(0.005);
  await page.keyboard.up('KeyW');
});

test('nút Tạm dừng trên màn hình bấm được khi chuột không khóa', async ({ page }) => {
  await enterLab(page);
  await page.evaluate(() => document.exitPointerLock());
  // Nhả khóa chuột thì tự tạm dừng; đóng menu rồi bấm nút trên màn hình
  await expect(page.getByRole('dialog', { name: 'Tạm dừng' })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Tạm dừng' }).click();
  await expect(page.getByRole('dialog', { name: 'Tạm dừng' })).toBeVisible();
});

test('kéo chuột để nhìn', async ({ page }) => {
  await enterLab(page);
  await page.evaluate(() => window.__lab?.setPose(0, 2, 0, 0));
  await page.mouse.move(640, 360);
  await page.mouse.down();
  await page.mouse.move(740, 360, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(100);
  // Rê sang phải là xoay sang phải: yaw giảm
  expect((await getPose(page)).yaw).toBeLessThan(-0.05);
});

test('cú nhảy lỗi của chuột (vài trăm pixel một lần) không làm camera quay mất kiểm soát', async ({ page }) => {
  await enterLab(page);
  await page.evaluate(() => window.__lab?.setPose(0, 2, 0, 0));
  await page.mouse.move(640, 360);
  await page.mouse.down(); // giữ chuột để nhìn, dù có khóa được chuột hay không
  const fire = (movementX: number) =>
    page.evaluate((dx) => {
      for (let i = 0; i < 5; i++) document.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', movementX: dx, bubbles: true }));
    }, movementX);
  const before = (await getPose(page)).yaw;
  await fire(900);
  await page.waitForTimeout(150);
  expect(Math.abs((await getPose(page)).yaw - before)).toBeLessThan(1e-6);
  await fire(20);
  await page.waitForTimeout(150);
  const after = (await getPose(page)).yaw;
  expect(after).toBeLessThan(before);
  expect(before - after).toBeLessThan(0.5);
  await page.mouse.up();
});

