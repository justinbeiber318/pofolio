import { PLAYER_START } from '../layout';
import type { Pose } from './movement';

/**
 * Vị trí người xem, sửa thẳng mỗi khung hình (không qua React).
 * Khi khóa di chuyển, pose vẫn giữ nguyên để trả camera về đúng chỗ.
 */
export const playerPose: Pose = { ...PLAYER_START, vx: 0, vz: 0 };

export function setPlayerPose(x: number, z: number, yaw: number, pitch: number): void {
  Object.assign(playerPose, { x, z, yaw, pitch, vx: 0, vz: 0 });
}
