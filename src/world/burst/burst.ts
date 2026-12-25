import { Euler, MathUtils, Quaternion, Vector3, type Object3D, type PerspectiveCamera } from 'three';

/**
 * Hiệu ứng nổ tung dùng chung (robot, sau này slide web). Theo SKILL.md mục 4.
 * Mỗi mảnh có vị trí nhà và đích trước camera. Mọi thứ tính từ một số `progress` 0..1,
 * nên hủy lúc nào cũng quay về đúng chỗ.
 */
export type Piece = {
  object: Object3D;
  home: { position: Vector3; quaternion: Quaternion; scale: Vector3 };
  target: { position: Vector3; quaternion: Quaternion; scale: number };
  spinAxis: Vector3;
  delay: number; // 0 tới 0.16
  /** Bán kính bao của mảnh (mét), để tính cỡ khi bay tới trước camera. */
  radius: number;
  /** Mảnh chính: chỗ đứng trên màn hình, -1 tới 1. Mảnh phụ không có. */
  slot?: { u: number; v: number };
  /** Ẩn khi ở nhà, chỉ hiện khi nổ (khối biểu tượng web chui ra từ slide). */
  hiddenAtHome?: boolean;
  /** Mảnh phụ to (ô slide vỡ) thì thu nhỏ khi bay tới, để không che mảnh chính. Mặc định 1. */
  minorScale?: number;
};

/**
 * Chỗ đứng sáu mảnh chính: trải đều hai hàng, chừa khoảng trống quanh mỗi mảnh để bảng kỹ năng
 * đặt ngay cạnh, so le trên dưới, có đường kẻ trắng nối tới mảnh (Huy yêu cầu 24/12/2026).
 * Phần dưới v = -0.5 để cho nút Rã và khung chat.
 */
export const SLOTS_WIDE = [[-0.5, 0.36], [0.0, 0.46], [0.5, 0.32], [-0.42, -0.14], [0.04, -0.04], [0.44, -0.16]] as const;
// Màn dọc: một cột giữa, lệch nhẹ trái phải xen kẽ; bảng kỹ năng đặt luân phiên hai bên
export const SLOTS_TALL = [[-0.06, 0.6], [0.06, 0.42], [-0.06, 0.24], [0.06, 0.06], [-0.06, -0.12], [0.06, -0.3]] as const;

/** Mảnh chính chiếm khoảng chừng này chiều cao khung hình khi bay tới (mặc định, màn ngang). */
export const MAIN_SHARE = 0.22;

const spin = new Quaternion();
const facing = new Quaternion();
const tilt = new Euler();
const easeOut = (x: number) => 1 - (1 - x) ** 4;
const smooth = (x: number) => x * x * (3 - 2 * x);

/** Số ngẫu nhiên có hạt giống, để lần nào rã cũng ra bố cục đã kiểm tra. */
export function seeded(seed: number): () => number {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Tính đích của từng mảnh theo camera xem. Gọi lúc bắt đầu rã và khi đổi cỡ màn hình. */
export function layoutBurst(pieces: Piece[], camera: PerspectiveCamera, keyDepth: number, farDepth: number, seed = 7, mainShare = MAIN_SHARE): void {
  camera.updateMatrixWorld();
  const random = seeded(seed);
  const tanV = Math.tan(MathUtils.degToRad(camera.fov / 2));
  const tanH = tanV * camera.aspect;
  camera.getWorldQuaternion(facing);
  for (const piece of pieces) {
    const key = piece.slot;
    const depth = key ? keyDepth : farDepth * (0.82 + random() * 0.16);
    const u = key ? key.u : random() * 2 - 1;
    const v = key ? key.v : random() * 1.65 - 0.72;
    piece.target.position.set(u * depth * tanH, v * depth * tanV, -depth).applyMatrix4(camera.matrixWorld);
    const range = key ? 0.9 : Math.PI * 2; // mảnh chính nghiêng nhẹ, mảnh phụ xoay tự do
    tilt.set((random() - 0.5) * range, (random() - 0.5) * range, (random() - 0.5) * range);
    piece.target.quaternion.setFromEuler(tilt).premultiply(facing);
    if (key) {
      // Cỡ mảnh chính theo khoảng cách camera, để không quá to che mất các mảnh khác
      const want = 2 * depth * tanV * mainShare;
      piece.target.scale = MathUtils.clamp(want / Math.max(0.02, piece.radius * 2), 0.6, 3);
    } else {
      piece.target.scale = (piece.minorScale ?? 1) * (1 + random() * 0.4);
    }
  }
}

/** Đặt mọi mảnh theo progress. `reduced` bỏ rung và xoay. Không tạo object mới. */
export function poseBurst(pieces: Piece[], progress: number, time: number, reduced: boolean): void {
  const lift = smooth(MathUtils.clamp(progress / 0.3, 0, 1));
  const shake = !reduced && progress > 0.05 && progress < 0.32 ? Math.sin(time * 70) * 0.012 : 0;
  for (const { object, home, target, spinAxis, delay, hiddenAtHome } of pieces) {
    const e = easeOut(MathUtils.clamp((progress - 0.28 - delay) / 0.56, 0, 1));
    object.position.lerpVectors(home.position, target.position, e);
    object.position.x += shake * (1 - e);
    object.position.y += lift * 0.32 * (1 - e) + Math.sin(e * Math.PI) * 0.12;
    object.quaternion.copy(home.quaternion).slerp(target.quaternion, e);
    if (!reduced) object.quaternion.multiply(spin.setFromAxisAngle(spinAxis, (1 - e) * e * 14));
    const shown = hiddenAtHome ? e : 1;
    object.visible = shown > 0.001;
    object.scale.copy(home.scale).multiplyScalar(Math.max(0.001, shown * MathUtils.lerp(1, target.scale, e)));
  }
}

/** Mảnh xa nhà nhất bao nhiêu mét (để test: ráp lại xong phải bằng 0). */
export function maxHomeDistance(pieces: readonly Piece[]): number {
  let worst = 0;
  for (const p of pieces) worst = Math.max(worst, p.object.position.distanceTo(p.home.position));
  return worst;
}
