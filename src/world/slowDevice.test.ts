import { describe, expect, it } from 'vitest';
import { createSlowWatch, resetSlowWatch, SLOW_SECONDS, WARMUP_SECONDS, watchSlow } from './slowDevice';

const feed = (w: ReturnType<typeof createSlowWatch>, fps: number, seconds: number) => {
  let slow = false;
  for (let t = 0; t < seconds; t += 0.5) slow = watchSlow(w, fps, 0.5) || slow;
  return slow;
};

describe('slowDevice', () => {
  it('vài giây đầu chậm (đang tải) không tính', () => {
    expect(feed(createSlowWatch(), 10, WARMUP_SECONDS - 0.5)).toBe(false);
  });

  it('chậm liền đủ lâu sau lúc tải thì hạ chất lượng', () => {
    const w = createSlowWatch();
    feed(w, 60, WARMUP_SECONDS);
    expect(feed(w, 22, SLOW_SECONDS - 1)).toBe(false);
    expect(feed(w, 22, 1)).toBe(true);
  });

  it('chậm ngắt quãng (một lúc giật rồi mượt lại) thì không hạ', () => {
    const w = createSlowWatch();
    feed(w, 60, WARMUP_SECONDS);
    for (let i = 0; i < 10; i++) {
      expect(feed(w, 20, 2)).toBe(false);
      feed(w, 55, 0.5);
    }
  });

  it('tab ẩn thì đếm lại từ đầu', () => {
    const w = createSlowWatch();
    feed(w, 60, WARMUP_SECONDS);
    feed(w, 20, SLOW_SECONDS - 1);
    resetSlowWatch(w);
    expect(feed(w, 20, SLOW_SECONDS - 1)).toBe(false);
  });
});
