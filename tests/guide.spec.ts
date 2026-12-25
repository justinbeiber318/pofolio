import { expect, test } from '@playwright/test';
import { dismissDialogue, enterLab, getMode, watchErrors } from './helpers';

// NPC Huy dẫn đường (Huy yêu cầu 24/12/2026): đi trước tới bàn robotics, rã đủ ba robot rồi ra ngoài
// thì Huy dẫn sang màn hình dự án. Người xem tự đi theo, mũi tên trên sàn chỉ chỗ cần tới.

test.use({ viewport: { width: 1280, height: 720 } });

const setPose = (page: import('@playwright/test').Page, x: number, z: number, yaw: number, pitch = 0) =>
  page.evaluate(([px, pz, py, pp]) => window.__lab?.setPose(px, pz, py, pp), [x, z, yaw, pitch] as const);
const npc = (page: import('@playwright/test').Page) => page.evaluate(() => window.__lab?.npc());

test('Huy dẫn tới bàn robotics, rã đủ ba con thì dẫn sang màn hình dự án', async ({ page }) => {
  const errors = watchErrors(page);
  await enterLab(page);
  expect(await page.evaluate(() => window.__lab?.guideTo())).toBe('robot');

  // Người xem đi theo sau Huy: Huy đi tới chỗ đứng cạnh bàn, mũi tên chỉ đường hiện trên sàn
  await setPose(page, 0.4, 4.4, 0.3);
  await page.waitForFunction(() => window.__lab?.npc().walking === true, undefined, { timeout: 10_000 });
  expect((await npc(page))?.arrows ?? 0).toBeGreaterThan(0);
  // Đứng lệch khỏi đường Huy đi (đứng chắn thì Huy dừng nhường)
  await setPose(page, -1.4, 1.4, 0.3);
  await page.waitForFunction(() => {
    const n = window.__lab?.npc();
    return !!n && Math.hypot(n.x + 0.35, n.z + 0.7) < 0.01;
  }, undefined, { timeout: 15_000 });

  // Vào bàn robotics, rã đủ ba robot: Huy nhắc bấm Quay lại
  await setPose(page, -2.6, 0.6, 0, 0.05);
  await page.waitForFunction(() => window.__lab?.focus() === 'robot');
  await page.keyboard.press('KeyE');
  await page.waitForFunction(() => window.__lab?.cameraBlend() === 1, undefined, { timeout: 20_000 });
  await dismissDialogue(page);
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: /^Rã/ }).first().click();
    if (i < 2) await page.waitForTimeout(300);
  }
  await expect.poll(() => page.evaluate(() => window.__lab?.dialogue())).toEqual(['robots_done']);
  await dismissDialogue(page);

  // Ra ngoài: Huy dẫn sang màn hình
  await page.getByRole('button', { name: 'Quay lại' }).click();
  expect(await getMode(page)).toBe('explore');
  expect(await page.evaluate(() => window.__lab?.guideTo())).toBe('screen');
  await expect.poll(() => page.evaluate(() => window.__lab?.dialogue())).toEqual(['lead_screen']);
  // Nói câu dẫn đường thì chỉ tay về phía màn hình
  await page.waitForFunction(() => (window.__lab?.npc().pointing ?? 0) > 0.9, undefined, { timeout: 5_000 });
  // Đang nói thì Huy đứng yên
  const before = await npc(page);
  await page.waitForTimeout(600);
  expect((await npc(page))?.z).toBeCloseTo(before?.z ?? 0, 5);
  await dismissDialogue(page);

  // Người xem đi theo: Huy tới cạnh màn hình
  await setPose(page, 0.6, -1.2, 2.6);
  await page.waitForFunction(() => {
    const n = window.__lab?.npc();
    return !!n && Math.hypot(n.x - 5, n.z + 2) < 0.01;
  }, undefined, { timeout: 15_000 });
  expect(errors).toEqual([]);
});

test('người xem đi thẳng tới bàn trước thì Huy vẫn đi tới, không đứng đợi ở cửa', async ({ page }) => {
  await enterLab(page);
  await setPose(page, -2.6, 0.6, 0);
  await page.waitForFunction(() => {
    const n = window.__lab?.npc();
    return !!n && Math.hypot(n.x + 0.35, n.z + 0.7) < 0.01;
  }, undefined, { timeout: 15_000 });
  // Đã tới khu cần tới: không còn mũi tên
  expect((await npc(page))?.arrows).toBe(0);
});

test('Huy chỉ tay về chỗ cần tới: lúc nói câu dẫn đường và lúc đứng đợi, tới nơi thì thôi', async ({ page }) => {
  const errors = watchErrors(page);
  await enterLab(page, false, true);
  // Nhấn qua câu chào tới câu rủ tới bàn robotics
  const catcher = page.locator('[data-dialogue]');
  for (let i = 0; i < 10; i++) {
    if ((await page.evaluate(() => window.__lab?.dialogue()[0])) === 'lead_robot') break;
    await catcher.click({ position: { x: 20, y: 200 } });
    await page.waitForTimeout(120);
  }
  expect(await page.evaluate(() => window.__lab?.dialogue())).toEqual(['lead_robot']);
  await page.waitForFunction(() => (window.__lab?.npc().pointing ?? 0) > 0.9, undefined, { timeout: 5_000 });
  await dismissDialogue(page);

  // Huy tới cạnh bàn, người xem còn ở xa: chỉ tay rồi nghỉ, lặp lại
  await setPose(page, 1.4, 0.9, 0.55);
  await page.waitForFunction(() => {
    const n = window.__lab?.npc();
    return !!n && Math.hypot(n.x + 0.35, n.z + 0.7) < 0.01 && n.pointing > 0.9;
  }, undefined, { timeout: 20_000 });
  await page.waitForFunction(() => (window.__lab?.npc().pointing ?? 1) < 0.05, undefined, { timeout: 6_000 });
  await page.waitForFunction(() => (window.__lab?.npc().pointing ?? 0) > 0.9, undefined, { timeout: 6_000 });

  // Người xem tới trước bàn: thôi chỉ
  await setPose(page, -2.6, 0.9, 0);
  await page.waitForFunction(() => (window.__lab?.npc().pointing ?? 1) === 0, undefined, { timeout: 3_000 });
  await page.waitForTimeout(4_000);
  expect((await npc(page))?.pointing).toBe(0);
  expect(errors).toEqual([]);
});

test('người xem tự sang màn hình trước: Huy đi theo, đổi câu, xem xong thì rủ quay lại bàn robotics', async ({ page }) => {
  const errors = watchErrors(page);
  await enterLab(page);
  // Đi thẳng tới trước màn hình, không qua bàn robotics
  await setPose(page, 1.8, -0.9, 0, 0.05);
  await expect.poll(() => page.evaluate(() => window.__lab?.guideFollow())).toBe(true);
  expect(await page.evaluate(() => window.__lab?.guideTo())).toBe('screen');
  // Huy đi theo tới cạnh màn hình
  await page.waitForFunction(() => {
    const n = window.__lab?.npc();
    return !!n && Math.hypot(n.x - 5, n.z + 2) < 0.01;
  }, undefined, { timeout: 20_000 });

  // Vào xem màn hình: câu giới thiệu đổi theo
  await setPose(page, 2, 0, 0, 0.05);
  await page.waitForFunction(() => window.__lab?.focus() === 'screen');
  await page.keyboard.press('KeyE');
  await expect.poll(() => page.evaluate(() => window.__lab?.dialogue())).toEqual(['follow_screen']);
  await dismissDialogue(page);

  // Ra ngoài: Huy rủ quay lại bàn robotics, chỉ tay về phía bàn
  await page.getByRole('button', { name: 'Quay lại' }).click();
  await expect.poll(() => page.evaluate(() => window.__lab?.dialogue())).toEqual(['lead_robot_back']);
  expect(await page.evaluate(() => [window.__lab?.guideFollow(), window.__lab?.guideTo()])).toEqual([false, 'robot']);
  await page.waitForFunction(() => (window.__lab?.npc().pointing ?? 0) > 0.9, undefined, { timeout: 5_000 });
  await dismissDialogue(page);
  // Vẫn đứng trước màn hình: Huy không quay lại đi theo, đi về phía bàn robotics
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => [window.__lab?.guideFollow(), window.__lab?.guideTo()])).toEqual([false, 'robot']);
  // Người xem sang bàn robotics: Huy về chỗ đứng cạnh bàn
  await setPose(page, -2.6, 0.6, 0);
  await page.waitForFunction(() => {
    const n = window.__lab?.npc();
    return !!n && Math.hypot(n.x + 0.35, n.z + 0.7) < 0.01;
  }, undefined, { timeout: 20_000 });
  expect(errors).toEqual([]);
});
