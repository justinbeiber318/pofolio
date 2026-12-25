import { describe, expect, it } from 'vitest';
import { easeInOut, stepBlend, VIEW_TRANSITION } from './cameraState';

describe('cameraState', () => {
  it('bay vào hết trong khoảng VIEW_TRANSITION giây', () => {
    let b = 0;
    for (let i = 0; i < Math.ceil(VIEW_TRANSITION * 60) + 2; i++) b = stepBlend(b, true, 1 / 60, false);
    expect(b).toBe(1);
  });

  it('hủy giữa chừng thì quay ngược từ chỗ đang dừng, về đúng 0', () => {
    let b = 0;
    for (let i = 0; i < 20; i++) b = stepBlend(b, true, 1 / 60, false);
    const mid = b;
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(1);
    b = stepBlend(b, false, 1 / 60, false);
    expect(b).toBeLessThan(mid);
    for (let i = 0; i < 120; i++) b = stepBlend(b, false, 1 / 60, false);
    expect(b).toBe(0);
  });

  it('giảm chuyển động thì chuyển ngay; khung hình dài không làm nhảy', () => {
    expect(stepBlend(0, true, 1 / 60, true)).toBe(1);
    expect(stepBlend(0, true, 5, false)).toBeLessThan(0.1);
  });

  it('đường cong đi từ 0 tới 1, đối xứng', () => {
    expect(easeInOut(0)).toBe(0);
    expect(easeInOut(1)).toBe(1);
    expect(easeInOut(0.5)).toBeCloseTo(0.5);
  });
});
