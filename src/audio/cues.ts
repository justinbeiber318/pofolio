/**
 * Khi nào phát tiếng rã, tiếng ráp (M6.3). Hàm thuần, có test: so trạng thái trước và sau trong store.
 */
type BurstState = { mode: string; burstRobot: string | null };

export type BurstCue = 'burst' | 'assemble' | null;

export function burstCue(before: BurstState, now: BurstState): BurstCue {
  // Robot: rã con đầu hoặc rã con tiếp (con cũ tự ráp, tiếng rã át đi), ráp lại
  if (now.burstRobot !== before.burstRobot) return now.burstRobot ? 'burst' : 'assemble';
  // Slide dự án vỡ ra, ráp lại khi quay về màn hình hoặc ra ngoài. Đóng mở menu giữa chừng thì im
  if (now.mode === 'webBurst' && before.mode !== 'webBurst' && before.mode !== 'menu') return 'burst';
  if (before.mode === 'webBurst' && now.mode !== 'webBurst' && now.mode !== 'menu') return 'assemble';
  return null;
}

/** Tiếng nền: ngoài sân nghe rõ, trong phòng nghe nhỏ qua cửa sổ. */
export const ambienceLevel = (outside: boolean): number => (outside ? 1 : 0.45);
