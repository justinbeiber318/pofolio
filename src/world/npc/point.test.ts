import { describe, expect, it } from 'vitest';
import { aimPoint, createAim, pointingInCycle, POINT_SIDE } from './point';

describe('aimPoint', () => {
  it('chỗ cần tới ngay trước mặt: không xoay người, tay chỉ thẳng ra trước', () => {
    const aim = aimPoint(createAim(), 0, 0, 0.8, 0, 0, 0.8, 3);
    expect(aim.twist).toBe(0);
    expect(aim.z).toBeCloseTo(Math.cos(0.3), 5);
    expect(aim.x).toBeCloseTo(0, 5);
  });

  it('chỗ cần tới bên +x: dùng tay bên +x, bên -x: dùng tay bên -x', () => {
    expect(aimPoint(createAim(), 0, 0, 0.8, 0, 2, 0.8, 1).side).toBe(1);
    expect(aimPoint(createAim(), 0, 0, 0.8, 0, -2, 0.8, 1).side).toBe(-1);
  });

  it('chỗ cần tới sau lưng: xoay người phần vượt quá ngang vai, tay chỉ ngang', () => {
    // Nhìn về +z, chỗ cần tới chéo sau bên -x (góc -135°)
    const aim = aimPoint(createAim(), 0, 0, 0.8, 0, -2, 0.8, -2);
    expect(aim.twist).toBeCloseTo(-(Math.PI * 0.75 - POINT_SIDE), 5);
    expect(aim.x).toBeCloseTo(-Math.cos(0.3), 5);
    expect(aim.side).toBe(-1);
  });

  it('xoay người có giới hạn, tay vẫn là vectơ đơn vị', () => {
    const aim = aimPoint(createAim(), 0, 0, 0.8, 0, 0.01, 2, -3);
    expect(Math.abs(aim.twist)).toBeLessThanOrEqual(1);
    expect(Math.hypot(aim.x, aim.y, aim.z)).toBeCloseTo(1, 5);
  });

  it('luôn giơ tay cao hơn vai một chút, kể cả chỉ xuống thấp', () => {
    const low = aimPoint(createAim(), 0, 0, 0.8, 0, 0, 0, 2);
    expect(low.y).toBeCloseTo(Math.sin(0.3), 5);
  });

  it('chỉ lên màn hình cao hơn vai nhưng không dốc quá', () => {
    const up = aimPoint(createAim(), 0, 0, 0.8, 0, 0, 2.05, 3);
    expect(up.y).toBeGreaterThan(0.3);
    const steep = aimPoint(createAim(), 0, 0, 0.8, 0, 0, 5, 0.5);
    expect(steep.y).toBeLessThanOrEqual(Math.sin(0.6) + 1e-9);
  });
});

describe('pointingInCycle', () => {
  it('chỉ 3.5 giây rồi nghỉ 2.5 giây', () => {
    expect(pointingInCycle(0)).toBe(true);
    expect(pointingInCycle(3.4)).toBe(true);
    expect(pointingInCycle(4)).toBe(false);
    expect(pointingInCycle(6.1)).toBe(true);
  });
});
