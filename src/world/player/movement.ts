import { resolveCollisions, type Box } from './collision';

export type Pose = { x: number; z: number; yaw: number; pitch: number; vx: number; vz: number };
export type MoveInput = { moveX: number; moveY: number; turn: number; lookX: number; lookY: number };

export const PLAYER = {
  speed: 2.6, // m/s
  turnSpeed: 1.9, // rad/s, phím mũi tên
  eye: 1.6,
  radius: 0.35,
  maxPitch: 1.2,
  maxDelta: 0.05, // giới hạn bước thời gian, để quay lại tab không nhảy hình
  acceleration: 12,
} as const;

/** Tiến dần tới đích, không phụ thuộc FPS. */
const damp = (from: number, to: number, lambda: number, dt: number) =>
  from + (to - from) * (1 - Math.exp(-lambda * dt));

/**
 * Một bước di chuyển. Sửa trực tiếp `pose` và tiêu hết lookX, lookY trong `input`.
 * Hộp tĩnh xử lý sau cùng nên vật di chuyển không đẩy được người xem xuyên tường.
 * Hướng nhìn: yaw 0 là nhìn về -z, yaw tăng là xoay sang trái.
 */
export function stepPlayer(pose: Pose, input: MoveInput, rawDelta: number, boxes: readonly Box[], movers: readonly Box[] = []): void {
  const dt = Math.min(Math.max(rawDelta, 0), PLAYER.maxDelta);

  pose.yaw -= input.lookX + input.turn * PLAYER.turnSpeed * dt;
  pose.pitch = Math.min(PLAYER.maxPitch, Math.max(-PLAYER.maxPitch, pose.pitch - input.lookY));
  input.lookX = input.lookY = 0;

  // Đi chéo không nhanh hơn đi thẳng
  const length = Math.max(1, Math.hypot(input.moveX, input.moveY));
  const mx = input.moveX / length;
  const my = input.moveY / length;
  const sin = Math.sin(pose.yaw);
  const cos = Math.cos(pose.yaw);
  pose.vx = damp(pose.vx, (mx * cos - my * sin) * PLAYER.speed, PLAYER.acceleration, dt);
  pose.vz = damp(pose.vz, (-mx * sin - my * cos) * PLAYER.speed, PLAYER.acceleration, dt);
  pose.x += pose.vx * dt;
  pose.z += pose.vz * dt;

  // Hai lượt để góc hẹp giữa hai hộp không bị rung. `movers`: vật di chuyển (học sinh).
  for (let pass = 0; pass < 2; pass++) {
    resolveCollisions(pose, PLAYER.radius, movers);
    resolveCollisions(pose, PLAYER.radius, boxes);
  }
}
