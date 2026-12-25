import { Vector3 } from 'three';
import type { ViewTarget } from '../../state/experience';
import { SCREEN, TABLE } from '../layout';

/**
 * Vị trí camera trong chế độ xem robot và màn hình lớn.
 * Vật được đặt gọn trong khung, chừa phần dưới cho khung chat và nút.
 */
type ViewSpec = {
  look: readonly [number, number, number]; // tâm vật cần nhìn
  dir: readonly [number, number, number]; // hướng từ vật về phía camera
  width: number; // khoảng cần thấy hết, mét
  height: number;
};

export const VIEWS: Record<ViewTarget, ViewSpec> = {
  screen: { look: [SCREEN.x, SCREEN.y, SCREEN.z + 0.08], dir: [0, 0, 1], width: SCREEN.width + 0.9, height: SCREEN.height + 0.9 },
  // Cả ba bệ robot trên bàn, nhìn hơi chếch từ trên xuống
  robot: { look: [TABLE.x, TABLE.height + 0.25, TABLE.z + 0.05], dir: [0, 0.5, 1], width: 2.9, height: 0.8 },
};

/** Phần trên khung hình dành cho vật; phần dưới để khung chat (khoảng v < -0.5). */
export const SUBJECT_SHARE = 0.72;

/** Khoảng cách để một khung rộng × cao vừa trong góc nhìn (fov dọc, độ) và tỉ lệ khung hình. */
export function fitDistance(width: number, height: number, fovDeg: number, aspect: number): number {
  const tanV = Math.tan((fovDeg * Math.PI) / 360);
  const tanH = tanV * aspect;
  return Math.max(height / 2 / tanV, width / 2 / tanH);
}

const dir = new Vector3();

/** Ghi vị trí camera và điểm nhìn của chế độ xem vào `position`, `target`. Không tạo object mới. */
export function viewPose(id: ViewTarget, fovDeg: number, aspect: number, position: Vector3, target: Vector3): void {
  const spec = VIEWS[id];
  const frameHeight = spec.height / SUBJECT_SHARE;
  const distance = fitDistance(spec.width, frameHeight, fovDeg, aspect);
  // Nhìn thấp xuống một chút để vật nằm ở phần trên khung hình
  target.set(spec.look[0], spec.look[1] - (frameHeight - spec.height) / 2, spec.look[2]);
  dir.set(spec.dir[0], spec.dir[1], spec.dir[2]).normalize();
  position.copy(target).addScaledVector(dir, distance);
}

/**
 * Camera lúc đang rã robot: đứng thấp trước bàn, ngẩng lên khoảng không phía trên bàn,
 * để các mảnh bay lên cao, dễ nhìn (Huy yêu cầu 23/12/2026).
 * Không phụ thuộc tỉ lệ màn hình: vị trí mảnh tính theo camera này nên màn nào cũng vừa.
 */
export const BURST_VIEW = { lookHeight: 1.25, lookBack: 0.6, distance: 2.5, tilt: 0.36 } as const;
const burstDir = new Vector3(0, -BURST_VIEW.tilt, 1).normalize();

export function burstPose(position: Vector3, target: Vector3): void {
  target.set(TABLE.x, TABLE.height + BURST_VIEW.lookHeight, TABLE.z - BURST_VIEW.lookBack);
  position.copy(target).addScaledVector(burstDir, BURST_VIEW.distance);
}
