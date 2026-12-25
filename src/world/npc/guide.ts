/**
 * NPC Huy dẫn đường (SKILL.md mục 5). Hàm thuần, sửa thẳng object trạng thái, không tạo object mỗi khung hình.
 * - Đi theo các điểm định sẵn của chặng hiện tại (GUIDE trong layout.ts).
 * - Người xem tụt lại phía sau quá xa thì dừng, quay lại đợi; tới gần thì đi tiếp.
 *   Người xem đã đi trước (gần chỗ cần tới hơn Huy, hoặc đã tới khu cần tới) thì Huy cứ đi tiếp, không đứng đợi.
 * - Đang nói hoặc chưa mở cửa thì đứng yên, quay về phía người xem.
 * - Không va chạm với người xem để tránh kẹt, nhưng người xem đứng chắn ngay trước mặt thì dừng lại nhường.
 */
export type Point = { readonly x: number; readonly z: number };

export type GuideState = {
  x: number;
  z: number;
  yaw: number;
  /** Đang đi tới điểm thứ mấy trong đường của chặng. */
  leg: number;
  walking: boolean;
  /** Đang dừng đợi người xem tới gần. */
  waiting: boolean;
};

export const GUIDE_SPEED = 1.3; // m/s, chậm hơn người xem (PLAYER) để theo kịp
export const WAIT_FAR = 3.5; // người xem xa hơn thì dừng đợi
export const RESUME_NEAR = 2.6; // người xem tới gần hơn thì đi tiếp
export const PERSONAL_SPACE = 0.8; // người xem đứng chắn gần hơn thì dừng nhường
const TURN_RATE = 6; // rad/s
const REACHED = 0.05;

export function createGuide(start: Point): GuideState {
  return { x: start.x, z: start.z, yaw: 0, leg: 0, walking: false, waiting: false };
}

/** Góc quay (quanh trục y) để nhìn từ a về phía b. Mặt trước của nhân vật là +z. */
export const yawTowards = (ax: number, az: number, bx: number, bz: number): number => Math.atan2(bx - ax, bz - az);

/** Xoay dần về góc đích theo đường ngắn nhất. */
export function turnTowards(yaw: number, goal: number, dt: number): number {
  const diff = Math.atan2(Math.sin(goal - yaw), Math.cos(goal - yaw));
  const step = TURN_RATE * dt;
  return Math.abs(diff) <= step ? goal : yaw + Math.sign(diff) * step;
}

/**
 * Một bước. `blocked`: đang nói hoặc chưa được đi (cửa chưa mở).
 * `playerThere`: người xem đã đứng ở khu cần tới (chỗ đứng xem bàn hoặc màn hình), Huy không đợi nữa.
 */
export function stepGuide(g: GuideState, path: readonly Point[], player: Point, blocked: boolean, dt: number, playerThere = false): void {
  const step = Math.min(Math.max(dt, 0), 0.05);
  const target = path[g.leg];
  const toPlayer = Math.hypot(player.x - g.x, player.z - g.z);
  const end = path[path.length - 1];
  const behind = !playerThere && (!end || Math.hypot(player.x - end.x, player.z - end.z) > Math.hypot(g.x - end.x, g.z - end.z));
  if (toPlayer > WAIT_FAR && behind) g.waiting = true;
  else if (toPlayer < RESUME_NEAR || !behind) g.waiting = false;

  if (blocked || g.waiting || !target) {
    g.walking = false;
    g.yaw = turnTowards(g.yaw, yawTowards(g.x, g.z, player.x, player.z), step);
    return;
  }
  const dx = target.x - g.x;
  const dz = target.z - g.z;
  const distance = Math.hypot(dx, dz);
  // Người xem đứng chắn ngay phía trước: đứng lại, nhìn người xem
  if (toPlayer < PERSONAL_SPACE && (player.x - g.x) * dx + (player.z - g.z) * dz > 0) {
    g.walking = false;
    g.yaw = turnTowards(g.yaw, yawTowards(g.x, g.z, player.x, player.z), step);
    return;
  }
  const move = GUIDE_SPEED * step;
  if (distance <= Math.max(move, REACHED)) {
    g.x = target.x;
    g.z = target.z;
    g.leg += 1;
    g.walking = g.leg < path.length;
    return;
  }
  g.x += (dx / distance) * move;
  g.z += (dz / distance) * move;
  g.walking = true;
  g.yaw = turnTowards(g.yaw, Math.atan2(dx, dz), step);
}

/** Đổi chặng: đi lại từ điểm đầu của đường mới. */
export function restartGuide(g: GuideState): void {
  g.leg = 0;
  g.waiting = false;
}
