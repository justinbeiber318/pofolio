import { describe, expect, it } from 'vitest';
import { GUIDE } from '../layout';
import { createGuide, restartGuide, stepGuide, turnTowards, WAIT_FAR, yawTowards } from './guide';

const run = (seconds: number, fn: () => void) => {
  for (let t = 0; t < seconds; t += 1 / 60) fn();
};

describe('guide', () => {
  it('đi tới chỗ đứng cạnh bàn robotics khi người xem đi theo sát', () => {
    const g = createGuide(GUIDE.start);
    run(8, () => stepGuide(g, GUIDE.robot.path, { x: g.x, z: g.z + 1.5 }, false, 1 / 60));
    const stop = GUIDE.robot.path[0];
    expect(g.x).toBeCloseTo(stop.x, 5);
    expect(g.z).toBeCloseTo(stop.z, 5);
    expect(g.walking).toBe(false);
  });

  it('người xem tụt lại quá xa thì dừng đợi, quay mặt về người xem', () => {
    const g = createGuide(GUIDE.start);
    const player = { x: 0, z: 10.5 };
    run(2, () => stepGuide(g, GUIDE.robot.path, player, false, 1 / 60));
    expect(Math.hypot(g.x - GUIDE.start.x, g.z - GUIDE.start.z)).toBeLessThan(1e-9);
    expect(g.waiting).toBe(true);
    expect(g.yaw).toBeCloseTo(yawTowards(g.x, g.z, player.x, player.z), 5);
  });

  it('người xem đã đi trước tới bàn thì Huy đi tiếp, không đứng đợi', () => {
    const g = createGuide(GUIDE.start);
    const player = { x: GUIDE.robot.look.x, z: GUIDE.robot.look.z };
    run(8, () => stepGuide(g, GUIDE.robot.path, player, false, 1 / 60));
    expect(g.x).toBeCloseTo(GUIDE.robot.path[0].x, 5);
    expect(g.z).toBeCloseTo(GUIDE.robot.path[0].z, 5);
  });

  it('người xem đã tới khu cần tới (dù xa chỗ Huy đứng) thì Huy không đợi', () => {
    // Đi theo sang màn hình: người xem đứng trước màn hình, xa chỗ đứng của Huy cạnh màn hình
    const g = createGuide(GUIDE.start);
    const player = { x: GUIDE.screen.look.x, z: GUIDE.screen.look.z };
    run(12, () => stepGuide(g, GUIDE.screen.path, player, false, 1 / 60, true));
    const end = GUIDE.screen.path[GUIDE.screen.path.length - 1];
    expect(g.waiting).toBe(false);
    expect(Math.hypot(g.x - (end?.x ?? 0), g.z - (end?.z ?? 0))).toBeLessThan(1e-6);
  });

  it('người xem đứng chắn ngay trước mặt thì dừng nhường, không đi xuyên qua', () => {
    const g = createGuide(GUIDE.start);
    const stop = GUIDE.robot.path[0];
    const len = Math.hypot(stop.x - g.x, stop.z - g.z);
    // Đứng trên đường đi, cách Huy 0.6m
    const player = { x: g.x + ((stop.x - g.x) / len) * 0.6, z: g.z + ((stop.z - g.z) / len) * 0.6 };
    run(2, () => stepGuide(g, GUIDE.robot.path, player, false, 1 / 60));
    expect(Math.hypot(g.x - GUIDE.start.x, g.z - GUIDE.start.z)).toBeLessThan(1e-9);
    expect(g.walking).toBe(false);
  });

  it('đang nói thì đứng yên', () => {
    const g = createGuide(GUIDE.start);
    run(1, () => stepGuide(g, GUIDE.robot.path, { x: g.x, z: g.z + 1 }, true, 1 / 60));
    expect(g.x).toBe(GUIDE.start.x);
    expect(g.z).toBe(GUIDE.start.z);
  });

  it('đổi chặng thì đi hết đường sang màn hình', () => {
    const g = createGuide(GUIDE.robot.path[0]);
    restartGuide(g);
    run(10, () => stepGuide(g, GUIDE.screen.path, { x: g.x + 1, z: g.z }, false, 1 / 60));
    const last = GUIDE.screen.path[GUIDE.screen.path.length - 1];
    expect(g.x).toBeCloseTo(last?.x ?? NaN, 5);
    expect(g.z).toBeCloseTo(last?.z ?? NaN, 5);
  });

  it('khung hình dài (tab vừa quay lại) không làm nhảy quá đà', () => {
    const g = createGuide(GUIDE.start);
    stepGuide(g, GUIDE.robot.path, { x: g.x, z: g.z + 1 }, false, 3);
    expect(Math.hypot(g.x - GUIDE.start.x, g.z - GUIDE.start.z)).toBeLessThan(0.1);
  });

  it('xoay theo đường ngắn nhất qua mốc ±π', () => {
    expect(turnTowards(3, -3, 0.01)).toBeGreaterThan(3);
    expect(WAIT_FAR).toBeGreaterThan(2);
  });
});
