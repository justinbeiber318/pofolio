import { expect, type Page } from '@playwright/test';

export const VIEWPORTS = [
  { width: 1280, height: 720 },
  { width: 700, height: 600 },
  { width: 390, height: 844 },
] as const;

/** Lỗi JS hoặc lỗi console đều tính là hỏng. */
export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

/** Chọn tiếng Việt, đợi phòng 3D tải xong. Dừng ở ngoài cửa. */
export async function reachDoor(page: Page, touch = false, quality: 'high' | 'low' | 'auto' = 'high'): Promise<void> {
  // Trình duyệt test vẽ bằng phần mềm (khoảng 20 FPS) nên "Tự động" sẽ hạ xuống mức thấp:
  // chọn sẵn mức cao cho kết quả ổn định. Mức thấp và tự hạ có test riêng (quality.spec.ts).
  await page.goto(`/?quality=${quality}`);
  const vi = page.getByRole('button', { name: 'Tiếng Việt' });
  await (touch ? vi.tap() : vi.click());
  // Lần đầu Vite còn gom three nên chậm.
  await expect(page.locator('canvas')).toBeVisible({ timeout: 45_000 });
  await page.waitForFunction(() => window.__lab !== undefined);
  await page.waitForLoadState('networkidle');
  await waitFrames(page, 5);
}

/**
 * Như reachDoor, rồi bấm "Mở cửa" và đợi cửa mở hẳn. Huy chào trong khung chat và khóa hành động
 * tới khi người xem nhấn qua hết câu: mặc định nhấn qua luôn, `keepDialogue` để giữ lại mà kiểm tra.
 */
export async function enterLab(page: Page, touch = false, keepDialogue = false): Promise<void> {
  await reachDoor(page, touch);
  const open = page.getByRole('button', { name: 'Mở cửa' });
  await (touch ? open.tap() : open.click());
  await page.waitForFunction(() => (window.__lab?.doorProgress() ?? 0) >= 1, undefined, { timeout: 30_000 });
  await waitFrames(page, 3);
  if (!keepDialogue) await dismissDialogue(page, touch);
}

/** Nhấn (hoặc chạm) qua hết các câu thoại đang chờ, như người xem thật. */
export async function dismissDialogue(page: Page, touch = false): Promise<void> {
  for (let i = 0; i < 30; i++) {
    const left = await page.evaluate(() => window.__lab?.dialogue().length ?? 0);
    if (left === 0) return;
    const catcher = page.locator('[data-dialogue]');
    if ((await catcher.count()) > 0) {
      const at = { position: { x: 20, y: 200 } };
      await (touch ? catcher.tap(at) : catcher.click(at));
    }
    await page.waitForTimeout(80);
  }
  throw new Error('Khung chat không đóng sau 30 lần nhấn');
}

/** Đợi trình duyệt vẽ thêm vài khung hình. */
export async function waitFrames(page: Page, count: number): Promise<void> {
  await page.evaluate(
    (n) =>
      new Promise<void>((resolve) => {
        let left = n;
        const tick = () => (--left <= 0 ? resolve() : requestAnimationFrame(tick));
        requestAnimationFrame(tick);
      }),
    count,
  );
}

export async function getPose(page: Page) {
  const p = await page.evaluate(() => window.__lab?.getPose());
  if (!p) throw new Error('Chưa có window.__lab');
  return p;
}

export const getMode = (page: Page) => page.evaluate(() => window.__lab?.mode());
