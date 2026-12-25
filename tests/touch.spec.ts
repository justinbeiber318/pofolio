import { expect, test } from '@playwright/test';
import { enterLab, getPose, watchErrors } from './helpers';

// Điện thoại: cần xoay để đi, vuốt nửa phải để nhìn, cả hai cùng lúc.
test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

test('vừa đi bằng cần xoay vừa vuốt nhìn, nhả tay thì dừng', async ({ page }) => {
  const errors = watchErrors(page);
  await enterLab(page, true);
  const stick = page.getByTestId('touch-stick');
  await expect(stick).toBeVisible();
  await page.evaluate(() => window.__lab?.setPose(0, 2, 0, 0));

  const box = await stick.boundingBox();
  if (!box) throw new Error('Không thấy cần xoay');
  const sx = box.x + box.width / 2;
  const sy = box.y + box.height / 2;
  const lx = 300;
  const ly = 300;

  const cdp = await page.context().newCDPSession(page);
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', points: { x: number; y: number; id: number }[]) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });

  await touch('touchStart', [{ x: sx, y: sy, id: 1 }]);
  await touch('touchStart', [{ x: sx, y: sy, id: 1 }, { x: lx, y: ly, id: 2 }]);
  // Đẩy cần lên (đi tới) và vuốt sang phải (xoay phải) cùng lúc
  for (let i = 1; i <= 10; i++) {
    await touch('touchMove', [{ x: sx, y: sy - i * 5, id: 1 }, { x: lx + i * 6, y: ly, id: 2 }]);
  }
  await page.waitForTimeout(800);
  await touch('touchEnd', []);

  const moved = await getPose(page);
  expect(moved.yaw).toBeLessThan(-0.1);
  expect(Math.hypot(moved.x, moved.z - 2)).toBeGreaterThan(0.2);

  await page.waitForTimeout(1500);
  const a = await getPose(page);
  await page.waitForTimeout(400);
  const b = await getPose(page);
  expect(Math.hypot(b.x - a.x, b.z - a.z)).toBeLessThan(0.01);
  expect(errors).toEqual([]);
});
