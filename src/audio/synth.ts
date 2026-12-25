import { audioDebug, ready, tone, whoosh } from './audioCore';

/**
 * Tiếng khi người xem làm gì đó (M6.3): bấm nút, chữ của Huy chạy, rã, ráp. Tiếng ngắn kiểu game low-poly.
 * Bộ âm thanh chưa chạy (chưa nhấn lần nào hoặc đã tắt) thì không phát gì.
 */
export function playClick(): void {
  if (!ready()) return;
  audioDebug.cues.click += 1;
  tone('sine', 1100, 700, 0.06, 0.2);
}

/** Tiếng lách tách khi chữ của Huy chạy. Cao độ lệch nhẹ mỗi lần cho đỡ đều. */
export function playBlip(): void {
  if (!ready()) return;
  audioDebug.cues.blip += 1;
  const pitch = 520 + Math.random() * 120;
  tone('triangle', pitch, pitch * 0.9, 0.045, 0.1);
}

export function playBurst(): void {
  if (!ready()) return;
  audioDebug.cues.burst += 1;
  whoosh(3200, 500, 0.55, 0.55);
  tone('sine', 140, 60, 0.25, 0.4);
}

export function playAssemble(): void {
  if (!ready()) return;
  audioDebug.cues.assemble += 1;
  whoosh(500, 2600, 0.45, 0.4);
  tone('square', 900, 900, 0.04, 0.08, 0.42);
  tone('square', 1350, 1350, 0.05, 0.08, 0.48);
}
