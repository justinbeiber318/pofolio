import { expect, test } from '@playwright/test';
import { dismissDialogue, enterLab, watchErrors } from './helpers';

// M6.3: âm thanh tạo bằng code, bật sẵn (Huy quyết định 24/12/2026). Trình duyệt chỉ cho phát sau cú nhấn đầu tiên
// nên tiếng bắt đầu từ lúc chọn ngôn ngữ. Người xem tắt được trong menu.

test.use({ viewport: { width: 1280, height: 720 } });

const sound = (page: import('@playwright/test').Page) => page.evaluate(() => window.__lab?.sound());

test('bật sẵn: vào phòng là có tiếng; tiếng chữ chạy, rã, ráp; tắt và bật lại được trong menu', async ({ page }) => {
  const errors = watchErrors(page);
  await enterLab(page, false, true);
  await expect.poll(async () => (await sound(page))?.state).toBe('running');
  expect((await sound(page))?.enabled).toBe(true);
  // Huy chào: chữ chạy có tiếng lách tách
  await expect.poll(async () => (await sound(page))?.cues.blip ?? 0).toBeGreaterThan(0);
  await dismissDialogue(page);
  // Tiếng nền: bản ghi âm thật học sinh vui chơi ngoài sân (Huy chọn 24/12/2026)
  await expect.poll(async () => (await sound(page))?.schoolyard, { timeout: 15_000 }).toBe('playing');

  // Rã rồi ráp ở bàn robotics
  await page.evaluate(() => window.__lab?.setPose(-2.6, 0.6, 0, 0.05));
  await page.waitForFunction(() => window.__lab?.focus() === 'robot');
  await page.keyboard.press('KeyE');
  await page.waitForFunction(() => window.__lab?.cameraBlend() === 1, undefined, { timeout: 20_000 });
  await dismissDialogue(page);
  const before = (await sound(page))?.cues ?? { burst: 0, assemble: 0, click: 0 };
  await page.getByRole('button', { name: /^Rã/ }).first().click();
  await expect.poll(async () => (await sound(page))?.cues.burst).toBe((before.burst ?? 0) + 1);
  await page.getByRole('button', { name: 'Ráp lại' }).click();
  await expect.poll(async () => (await sound(page))?.cues.assemble).toBe((before.assemble ?? 0) + 1);
  expect((await sound(page))?.cues.click ?? 0).toBeGreaterThan(before.click ?? 0);

  // Tắt trong menu: bộ âm thanh dừng, bấm nút không còn tiếng; bật lại thì chạy tiếp
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => window.__lab?.mode() === 'explore');
  await page.keyboard.press('Escape');
  const toggle = page.locator('[data-setting="sound"]');
  await expect(toggle).toHaveText('Âm thanh: Bật');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await toggle.click();
  await expect(toggle).toHaveText('Âm thanh: Tắt');
  await expect.poll(async () => (await sound(page))?.state).toBe('suspended');
  const clicks = (await sound(page))?.cues.click ?? 0;
  await page.getByRole('button', { name: 'Cách điều khiển' }).click();
  expect((await sound(page))?.cues.click).toBe(clicks);
  // Ghi nguồn bản ghi âm (giấy phép CC BY-SA yêu cầu)
  await expect(page.getByText('Tiếng sân trường: “Niños argentinos en una plaza”, Ariel Buttini')).toBeVisible();
  await expect(page.getByRole('link', { name: 'CC BY-SA 4.0' })).toHaveAttribute('href', 'https://creativecommons.org/licenses/by-sa/4.0/');
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await page.locator('[data-setting="sound"]').click();
  await expect.poll(async () => (await sound(page))?.state).toBe('running');
  expect(errors).toEqual([]);
});
