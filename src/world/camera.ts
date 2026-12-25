import type { PerspectiveCamera } from 'three';

const BASE_FOV = 55;
const MAX_FOV = 82;
/** Dưới tỉ lệ này (màn dọc) thì mở rộng góc nhìn để không mất hai bên phòng. */
const WIDE_ASPECT = 1.35;

/** Góc nhìn dọc (độ) theo tỉ lệ khung hình. Màn ngang giữ 55°, màn dọc mở rộng tới 82°. */
export function fovForAspect(aspect: number): number {
  const half = (BASE_FOV / 2) * (Math.PI / 180);
  const widened = 2 * Math.atan(Math.tan(half) * Math.max(1, WIDE_ASPECT / aspect)) * (180 / Math.PI);
  return Math.min(MAX_FOV, widened);
}

export function applyFov(camera: PerspectiveCamera, aspect: number): void {
  camera.fov = fovForAspect(aspect);
  camera.updateProjectionMatrix();
}
