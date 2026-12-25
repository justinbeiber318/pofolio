import { describe, expect, it } from 'vitest';
import { ballFlight, isBlocked, kickPhase, routeLength, sampleRoute, type RouteSample } from './studentMotion';

const square = [
  { x: 0, z: 0 },
  { x: 2, z: 0 },
  { x: 2, z: 2 },
  { x: 0, z: 2 },
];
const out: RouteSample = { x: 0, z: 0, dirX: 0, dirZ: 0 };

describe('studentMotion', () => {
  it('chiều dài vòng khép kín', () => {
    expect(routeLength(square)).toBeCloseTo(8);
  });

  it('lấy vị trí và hướng trên vòng, đi quá một vòng thì quay lại đầu', () => {
    sampleRoute(square, 8, 3, out);
    expect(out.x).toBeCloseTo(2);
    expect(out.z).toBeCloseTo(1);
    expect(out.dirZ).toBeCloseTo(1);
    sampleRoute(square, 8, 9, out);
    expect(out.x).toBeCloseTo(1);
    expect(out.z).toBeCloseTo(0);
  });

  it('tuyến hai điểm thì đi tới rồi quay lại', () => {
    const line = [
      { x: 0, z: 0 },
      { x: 0, z: 4 },
    ];
    sampleRoute(line, routeLength(line), 6, out);
    expect(out.z).toBeCloseTo(2);
    expect(out.dirZ).toBeCloseTo(-1);
  });

  it('dừng khi người xem đứng gần phía trước, không dừng khi người xem ở sau lưng', () => {
    expect(isBlocked(0, 0, 0, 1, 0, 0.8)).toBe(true);
    expect(isBlocked(0, 0, 0, 1, 0, -0.8)).toBe(false);
    expect(isBlocked(0, 0, 0, 1, 0, 3)).toBe(false);
  });

  it('bóng bay từ người này sang người kia, chạm đất ở hai đầu', () => {
    const a = { x: -3, z: 0 };
    const b = { x: 3, z: 0 };
    const pos = { x: 0, z: 0 };
    expect(ballFlight(0, a, b, 2, 1, pos)).toBeCloseTo(0);
    expect(pos.x).toBeCloseTo(-3);
    expect(ballFlight(1, a, b, 2, 1, pos)).toBeCloseTo(1);
    expect(pos.x).toBeCloseTo(0);
    ballFlight(3, a, b, 2, 1, pos);
    expect(pos.x).toBeCloseTo(0);
  });

  it('chân người đá vung lên đúng lượt của mình', () => {
    expect(kickPhase(0.1, 2, 0)).toBeGreaterThan(0);
    expect(kickPhase(0.1, 2, 1)).toBe(0);
    expect(kickPhase(2.1, 2, 1)).toBeGreaterThan(0);
  });
});
