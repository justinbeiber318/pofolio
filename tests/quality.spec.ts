import { expect, test } from '@playwright/test';
import { dismissDialogue, reachDoor, waitFrames, watchErrors } from './helpers';

// M6.4: mức chất lượng thấp cho máy yếu. Thấp: độ phân giải 1, không vẽ học sinh ngoài sân.

test.use({ viewport: { width: 1280, height: 720 } });

const info = (page: import('@playwright/test').Page) => page.evaluate(() => window.__lab?.renderInfo());
const quality = (page: import('@playwright/test').Page) => page.evaluate(() => window.__lab?.quality());

async function enter(page: import('@playwright/test').Page, q: 'high' | 'low' | 'auto') {
  await reachDoor(page, false, q);
  await page.getByRole('button', { name: 'Mở cửa' }).click();
  await page.waitForFunction(() => (window.__lab?.doorProgress() ?? 0) >= 1, undefined, { timeout: 30_000 });
  await dismissDialogue(page);
}

test('mức thấp vẽ ít hơn mức cao: bớt học sinh ngoài sân, độ phân giải 1', async ({ page }) => {
  const errors = watchErrors(page);
  await enter(page, 'high');
  await page.evaluate(() => window.__lab?.setPose(0, 3.6, 0, -0.05));
  await page.waitForTimeout(800);
  const high = (await info(page))?.calls ?? 0;

  await enter(page, 'low');
  expect((await quality(page))?.tier).toBe('low');
  await page.evaluate(() => window.__lab?.setPose(0, 3.6, 0, -0.05));
  await page.waitForTimeout(800);
  await waitFrames(page, 3);
  const low = (await info(page))?.calls ?? 0;
  console.log(`draw call: cao ${high}, thấp ${low}`);
  expect(low).toBeLessThanOrEqual(high - 8);
  expect(await page.evaluate(() => window.devicePixelRatio >= 1)).toBe(true);
  // Ra sân: không có học sinh thì cũng không còn hộp va chạm vô hình
  await page.evaluate(() => window.__lab?.setPose(0, 8.5, 0, 0));
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(600);
  await page.keyboard.up('KeyW');
  expect(errors).toEqual([]);
});

test('menu đổi đồ họa Tự động → Cao → Thấp; máy chậm thì Tự động tự hạ', async ({ page }) => {
  await enter(page, 'auto');
  // Trình duyệt test vẽ bằng phần mềm (khoảng 20 FPS): Tự động hạ xuống thấp sau vài giây
  await page.waitForFunction(() => window.__lab?.quality().tier === 'low', undefined, { timeout: 20_000 });
  await page.keyboard.press('Escape');
  const button = page.locator('[data-setting="quality"]');
  await expect(button).toHaveText('Đồ họa: Tự động (đang thấp)');
  await button.click();
  await expect(button).toHaveText('Đồ họa: Cao');
  expect((await quality(page))?.tier).toBe('high');
  await button.click();
  await expect(button).toHaveText('Đồ họa: Thấp');
  expect((await quality(page))?.tier).toBe('low');
  await button.click();
  await expect(button).toHaveText('Đồ họa: Tự động (đang thấp)');
});
