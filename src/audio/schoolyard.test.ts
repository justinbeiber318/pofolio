import { describe, expect, it } from 'vitest';
import { trimmedLoop } from './schoolyard';

describe('trimmedLoop', () => {
  it('bỏ đoạn lặng ở đầu và cuối khi phát vòng', () => {
    const rate = 1000;
    const samples = new Float32Array(1000);
    for (let i = 50; i < 960; i++) samples[i] = Math.sin(i) * 0.3 + 0.01;
    const { start, end } = trimmedLoop(samples, rate);
    expect(start).toBeCloseTo(0.05, 3);
    expect(end).toBeCloseTo(0.96, 3);
  });

  it('không có đoạn lặng thì phát cả file', () => {
    const samples = new Float32Array(100).fill(0.2);
    expect(trimmedLoop(samples, 100)).toEqual({ start: 0, end: 1 });
  });
});
