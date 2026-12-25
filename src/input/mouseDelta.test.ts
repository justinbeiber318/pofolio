import { describe, expect, it } from 'vitest';
import { lookDelta, MAX_STEP_PX, MOUSE_SENSITIVITY, SPIKE_PX } from './mouseDelta';

describe('lookDelta', () => {
  it('di chuột bình thường thì xoay tỉ lệ với số pixel', () => {
    expect(lookDelta(10)).toBeCloseTo(10 * MOUSE_SENSITIVITY);
    expect(lookDelta(-40)).toBeCloseTo(-40 * MOUSE_SENSITIVITY);
  });

  it('cú nhảy lỗi của trình duyệt (vài trăm pixel một lần) bị bỏ qua', () => {
    expect(lookDelta(SPIKE_PX + 1)).toBe(0);
    expect(lookDelta(-900)).toBe(0);
    expect(lookDelta(Number.NaN)).toBe(0);
  });

  it('quay nhanh vẫn bị giới hạn mỗi lần, không văng cả vòng', () => {
    expect(lookDelta(200)).toBeCloseTo(MAX_STEP_PX * MOUSE_SENSITIVITY);
    // 1000 sự kiện lỗi liên tiếp cũng không làm quay
    let total = 0;
    for (let i = 0; i < 1000; i++) total += lookDelta(800);
    expect(total).toBe(0);
  });
});
