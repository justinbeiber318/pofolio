import type { ViewTarget } from '../../state/experience';

/** Thời gian camera bay vào hoặc ra chế độ xem, giây. */
export const VIEW_TRANSITION = 0.9;

/**
 * Camera đang ở đâu giữa mắt người xem (blend 0) và chế độ xem (blend 1).
 * Sửa thẳng mỗi khung hình. Người xem chỉ đi lại được khi blend về 0.
 */
export const cameraState = {
  blend: 0,
  target: null as ViewTarget | null,
  /** Thêm một lớp: 0 là chỗ xem bàn robotics, 1 là camera ngẩng lên lúc đang rã. */
  burstBlend: 0,
  /** Thêm một lớp khi xem màn hình: 1 là đang zoom vào một khối kỹ năng web (zoomPose). */
  zoomBlend: 0,
  /** Góc nhìn và tỉ lệ khung hình hiện tại (CameraRig ghi mỗi khung hình), để tính chỗ trên màn hình ngoài useFrame. */
  fov: 55,
  aspect: 16 / 9,
};

/** Một bước tiến về đích, hủy giữa chừng thì quay ngược từ chỗ đang dừng. */
export function stepBlend(blend: number, wantView: boolean, delta: number, reduced: boolean): number {
  const goal = wantView ? 1 : 0;
  if (reduced) return goal;
  const step = Math.min(Math.max(delta, 0), 0.05) / VIEW_TRANSITION;
  return wantView ? Math.min(1, blend + step) : Math.max(0, blend - step);
}

/** Đường cong mượt hai đầu. */
export const easeInOut = (x: number): number => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
