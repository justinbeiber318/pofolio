import { describe, expect, it } from 'vitest';
import type { Box } from './collision';
import { PLAYER, stepPlayer, type MoveInput, type Pose } from './movement';

const pose = (yaw = 0): Pose => ({ x: 0, z: 0, yaw, pitch: 0, vx: 0, vz: 0 });
const held = (moveX: number, moveY: number, turn = 0): MoveInput => ({ moveX, moveY, turn, lookX: 0, lookY: 0 });

/** Chạy `seconds` giây ở `fps` khung hình mỗi giây. */
function simulate(p: Pose, input: MoveInput, seconds: number, fps: number, boxes: readonly Box[] = []): Pose {
  const frames = Math.round(seconds * fps);
  for (let i = 0; i < frames; i++) stepPlayer(p, input, 1 / fps, boxes);
  return p;
}

describe('stepPlayer', () => {
  it('W đi về phía trước (-z khi yaw = 0)', () => {
    const p = simulate(pose(), held(0, 1), 1, 60);
    expect(p.z).toBeLessThan(-2);
    expect(Math.abs(p.x)).toBeLessThan(1e-9);
  });

  it('D đi sang phải (+x khi yaw = 0)', () => {
    const p = simulate(pose(), held(1, 0), 1, 60);
    expect(p.x).toBeGreaterThan(2);
  });

  it('đi chéo không nhanh hơn đi thẳng', () => {
    const straight = simulate(pose(), held(0, 1), 2, 60);
    const diagonal = simulate(pose(), held(1, 1), 2, 60);
    expect(Math.hypot(diagonal.x, diagonal.z)).toBeCloseTo(Math.hypot(straight.x, straight.z), 6);
  });

  it('tốc độ gần như nhau ở 30, 60 và 144 FPS', () => {
    const distances = [30, 60, 144].map((fps) => -simulate(pose(), held(0, 1), 3, fps).z);
    const [base = 0] = distances;
    for (const d of distances) expect(Math.abs(d - base) / base).toBeLessThan(0.02);
    // Tốc độ đều ~2.6 m/s sau khi tăng tốc
    expect(base).toBeGreaterThan(PLAYER.speed * 3 * 0.9);
  });

  it('khung hình quá dài (đổi tab) bị cắt, không nhảy xa', () => {
    const p = pose();
    stepPlayer(p, held(0, 1), 5, []);
    expect(Math.hypot(p.x, p.z)).toBeLessThan(PLAYER.speed * PLAYER.maxDelta + 1e-9);
  });

  it('chuột: cộng vào yaw, pitch bị kẹp, input nhìn được dùng hết', () => {
    const p = pose();
    const input = { ...held(0, 0), lookX: 0.3, lookY: 5 };
    stepPlayer(p, input, 1 / 60, []);
    expect(p.yaw).toBeCloseTo(-0.3);
    expect(p.pitch).toBe(-PLAYER.maxPitch);
    expect(input.lookX).toBe(0);
    expect(input.lookY).toBe(0);
  });

  it('phím mũi tên xoay người theo thời gian', () => {
    const p = simulate(pose(), held(0, 0, 1), 1, 60);
    expect(p.yaw).toBeCloseTo(-PLAYER.turnSpeed, 5);
  });

  it('không xuyên tường mỏng 0.2m kể cả khi FPS tụt còn 10', () => {
    const wall: Box = { minX: -5, maxX: 5, minZ: -2.2, maxZ: -2 };
    const p = simulate(pose(), held(0, 1), 10, 10, [wall]);
    expect(p.z).toBeGreaterThanOrEqual(-2 + PLAYER.radius - 1e-6);
  });
});
