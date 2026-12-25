import { describe, expect, it } from 'vitest';
import { ambienceLevel, burstCue } from './cues';

const s = (mode: string, burstRobot: string | null = null) => ({ mode, burstRobot });

describe('burstCue', () => {
  it('rã robot, rã con tiếp, ráp lại', () => {
    expect(burstCue(s('robotView'), s('robotView', 'brick_rover'))).toBe('burst');
    expect(burstCue(s('robotView', 'brick_rover'), s('robotView', 'leg_bot'))).toBe('burst');
    expect(burstCue(s('robotView', 'leg_bot'), s('robotView'))).toBe('assemble');
    // Ra khỏi chế độ xem khi đang rã: robot ráp lại
    expect(burstCue(s('robotView', 'leg_bot'), s('explore'))).toBe('assemble');
  });

  it('rã slide dự án và ráp lại', () => {
    expect(burstCue(s('screenView'), s('webBurst'))).toBe('burst');
    expect(burstCue(s('webBurst'), s('screenView'))).toBe('assemble');
    expect(burstCue(s('webBurst'), s('explore'))).toBe('assemble');
  });

  it('mở menu giữa lúc rã không phát tiếng ráp; đổi chỗ khác không phát gì', () => {
    expect(burstCue(s('webBurst'), s('menu'))).toBeNull();
    expect(burstCue(s('menu'), s('webBurst'))).toBeNull();
    expect(burstCue(s('explore'), s('screenView'))).toBeNull();
  });

  it('tiếng nền trong phòng nhỏ hơn ngoài sân', () => {
    expect(ambienceLevel(false)).toBeLessThan(ambienceLevel(true));
  });
});
