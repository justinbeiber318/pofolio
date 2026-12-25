/**
 * Huy chỉ tay về chỗ cần tới (bàn robotics, màn hình dự án). Hàm thuần, ghi vào object có sẵn.
 * Tay chỉ ra tối đa ngang vai (vuông góc với hướng mặt); chỗ cần tới nằm sau lưng hơn thế thì xoay người
 * thêm một chút, vẫn gần như nhìn về người xem. Mặt trước của nhân vật là +z, tay buông theo -y.
 */
export type PointAim = {
  /** Xoay thêm thân người (rad, cộng vào yaw). */
  twist: number;
  /** Tay nào chỉ: 1 là tay bên +x của nhân vật, -1 là tay bên -x. */
  side: 1 | -1;
  /** Hướng tay trong hệ của thân đã xoay, vectơ đơn vị. */
  x: number;
  y: number;
  z: number;
};

export const POINT_SIDE = Math.PI / 2; // tay chỉ ngang sang bên
const MAX_TWIST = 1.0;
const MIN_TILT = 0.3; // giơ tay cao hơn vai một chút cho dễ thấy, kể cả khi chỉ xuống mặt bàn
const MAX_TILT = 0.6; // không chỉ quá dốc lên

export const createAim = (): PointAim => ({ twist: 0, side: 1, x: 0, y: -1, z: 0 });

/** Hướng chỉ từ vai (fromX, fromY, fromZ) của nhân vật đang quay `yaw` tới điểm (toX, toY, toZ). */
export function aimPoint(out: PointAim, yaw: number, fromX: number, fromY: number, fromZ: number, toX: number, toY: number, toZ: number): PointAim {
  const dx = toX - fromX;
  const dz = toZ - fromZ;
  const goal = Math.atan2(dx, dz);
  const rel = Math.atan2(Math.sin(goal - yaw), Math.cos(goal - yaw));
  const excess = Math.max(0, Math.abs(rel) - POINT_SIDE);
  out.twist = Math.sign(rel) * Math.min(excess, MAX_TWIST);
  const arm = rel - out.twist;
  out.side = arm >= 0 ? 1 : -1;
  const tilt = Math.max(MIN_TILT, Math.min(MAX_TILT, Math.atan2(toY - fromY, Math.hypot(dx, dz))));
  out.x = Math.sin(arm) * Math.cos(tilt);
  out.y = Math.sin(tilt);
  out.z = Math.cos(arm) * Math.cos(tilt);
  return out;
}

/** Đứng đợi mà chỉ tay mãi thì cứng: chỉ 3.5 giây, nghỉ 2.5 giây, lặp lại. */
export const POINT_CYCLE = 6;
export const POINT_HOLD = 3.5;
export const pointingInCycle = (seconds: number): boolean => seconds % POINT_CYCLE < POINT_HOLD;
