/**
 * Nhận ra máy chạy chậm để tự hạ chất lượng khi người xem để "Tự động" (M6.4). Hàm thuần, có test.
 * Bỏ qua vài giây đầu (còn tải, còn biên dịch shader); dưới ngưỡng liền một lúc mới tính là chậm.
 */
export const SLOW_FPS = 30;
export const WARMUP_SECONDS = 5;
export const SLOW_SECONDS = 4;

export type SlowWatch = { elapsed: number; slowFor: number };

export const createSlowWatch = (): SlowWatch => ({ elapsed: 0, slowFor: 0 });

/** Thêm một lần đo (FPS trong `dt` giây vừa qua). Trả về true khi đã đủ chậm để hạ chất lượng. */
export function watchSlow(w: SlowWatch, fps: number, dt: number): boolean {
  w.elapsed += dt;
  if (w.elapsed < WARMUP_SECONDS || fps <= 0) return false;
  w.slowFor = fps < SLOW_FPS ? w.slowFor + dt : 0;
  return w.slowFor >= SLOW_SECONDS;
}

/** Tab bị ẩn thì trình duyệt ngừng vẽ: đo lại từ đầu, không tính là chậm. */
export function resetSlowWatch(w: SlowWatch): void {
  w.slowFor = 0;
}
