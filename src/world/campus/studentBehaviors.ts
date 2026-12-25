import { Matrix4, Vector3 } from 'three';
import { SCENERY } from '../campusLayout';
import { isBlocked, kickPhase, routeLength, sampleRoute, swingAngle, type RouteSample } from './studentMotion';
import { GROUND, ROUTES, type RouteName, type Student } from './studentPlan';
import { newPose, resetPose, sitPose, walkPose, type Pose } from './studentRig';

export const BALL_PERIOD = 1.6;
const SWING_AMP = [0.55, 0.42] as const;
const SWING_SPEED = [2.2, 2.0] as const;
const routeNames = Object.keys(ROUTES) as RouteName[];
const routeLengths = Object.fromEntries(routeNames.map((r) => [r, routeLength(ROUTES[r].points)])) as Record<RouteName, number>;

/** Trạng thái chạy mỗi khung hình của cả trường. Tạo một lần, chỉ sửa số. */
export type CampusState = {
  time: number;
  routes: Record<RouteName, { distance: number; blocked: boolean }>;
  pose: Pose;
  root: Matrix4;
  /** Chỗ đứng trên mặt đất (để đặt bóng đổ và hộp va chạm). */
  ground: Vector3;
  seats: [Matrix4, Matrix4];
  plank: Matrix4;
  sample: RouteSample;
  scale: Vector3;
  tmp: Matrix4;
};

export function newCampusState(): CampusState {
  return {
    time: 0,
    routes: Object.fromEntries(routeNames.map((r) => [r, { distance: r === 'yardLeft' ? 9 : 0, blocked: false }])) as CampusState['routes'],
    pose: newPose(),
    root: new Matrix4(),
    ground: new Vector3(),
    seats: [new Matrix4(), new Matrix4()],
    plank: new Matrix4(),
    sample: { x: 0, z: 0, dirX: 0, dirZ: 1 },
    scale: new Vector3(1, 1, 1),
    tmp: new Matrix4(),
  };
}

/** Cho các nhóm đi dạo tiến lên, trừ khi người xem đứng chắn trước mặt. */
export function advanceRoutes(st: CampusState, dt: number, playerX: number, playerZ: number): void {
  for (const name of routeNames) {
    const route = ROUTES[name];
    const rs = st.routes[name];
    sampleRoute(route.points, routeLengths[name], rs.distance, st.sample);
    rs.blocked = route.inYard && isBlocked(st.sample.x, st.sample.z, st.sample.dirX, st.sample.dirZ, playerX, playerZ);
    if (!rs.blocked) rs.distance += route.speed * dt;
  }
}

/**
 * Tính gốc (st.root), chỗ đứng (st.ground) và dáng (st.pose) của một học sinh.
 * Ghế xích đu và ván bập bênh ghi vào st.seats, st.plank.
 */
export function poseStudent(s: Student, index: number, st: CampusState): void {
  const t = st.time;
  const p = resetPose(st.pose);
  const { root, ground, tmp } = st;
  const b = s.behavior;

  switch (b.kind) {
    case 'walk': {
      const route = ROUTES[b.route];
      const rs = st.routes[b.route];
      sampleRoute(route.points, routeLengths[b.route], rs.distance - b.lag, st.sample);
      const { x, z, dirX, dirZ } = st.sample;
      ground.set(x + dirZ * b.lateral, route.ground, z - dirX * b.lateral);
      root.makeRotationY(Math.atan2(dirX, dirZ)).setPosition(ground);
      if (!rs.blocked) walkPose(p, t, index, false);
      break;
    }
    case 'study': {
      ground.set(b.x, 0, b.z);
      root.makeRotationY(b.yaw).setPosition(ground);
      sitPose(p, 0.1, -1.45);
      p.armL = p.armR = -1.0;
      p.lean = 0.3;
      // Phần lớn cúi đọc, thỉnh thoảng ngẩng lên; tay phải thỉnh thoảng lật trang
      p.nod = 0.4 - 0.4 * Math.max(0, Math.sin(t * 0.5 + b.phase)) ** 8;
      p.armR -= 0.45 * Math.max(0, Math.sin(t * 0.8 + b.phase)) ** 12;
      break;
    }
    case 'bench': {
      ground.set(b.x, 0, b.z);
      root.makeRotationY(b.yaw).setPosition(ground);
      sitPose(p, 0.47, -1.2);
      p.armL = p.armR = s.look.book ? -1.0 : -0.15;
      if (b.gesture) p.armR = -0.3 - 0.6 * Math.max(0, Math.sin(t * 2.2)) ** 2;
      p.turn = b.turn + 0.1 * Math.sin(t * 1.3 + index);
      p.nod = s.look.book ? 0.35 : 0;
      break;
    }
    case 'swing': {
      const sw = SCENERY.swings;
      const angle = swingAngle(t, SWING_AMP[b.seat], SWING_SPEED[b.seat], b.seat * 1.7);
      const seatX = sw.seats[b.seat] ?? sw.x;
      const seat = st.seats[b.seat];
      seat.makeRotationX(angle).setPosition(seatX, sw.pivotY, sw.z);
      root.makeTranslation(0, -sw.rope + 0.03, 0).premultiply(seat).multiply(tmp.makeRotationY(Math.PI));
      ground.set(seatX, GROUND.playground, sw.z - Math.sin(angle) * sw.rope);
      sitPose(p, 0.04, -1.3 + 0.4 * Math.sin(t * SWING_SPEED[b.seat] + b.seat * 1.7));
      p.armL = p.armR = -2.85;
      break;
    }
    case 'seesaw': {
      const ss = SCENERY.seesaw;
      st.plank.makeRotationZ(0.26 * Math.sin(t * 1.8)).setPosition(ss.x, ss.pivotY, ss.z);
      root
        .makeTranslation(b.end * 1.3, 0.07, 0)
        .premultiply(st.plank)
        .multiply(tmp.makeRotationY(b.end < 0 ? Math.PI / 2 : -Math.PI / 2));
      ground.set(ss.x + b.end * 1.3, GROUND.playground, ss.z);
      sitPose(p, 0.04, -1.3);
      p.armL = p.armR = -1.4;
      break;
    }
    case 'chase': {
      const c = SCENERY.chase;
      const a = b.phase + t * 0.9;
      ground.set(c.x + Math.cos(a) * c.radius, GROUND.playground, c.z + Math.sin(a) * c.radius);
      root.makeRotationY(Math.atan2(-Math.sin(a), Math.cos(a))).setPosition(ground);
      walkPose(p, t, b.phase, true);
      break;
    }
    case 'kick': {
      const f = SCENERY.field;
      ground.set(f.kickers[b.side] ?? 0, GROUND.field, f.z);
      root.makeRotationY(b.side === 0 ? Math.PI / 2 : -Math.PI / 2).setPosition(ground);
      const kick = kickPhase(t, BALL_PERIOD, b.side);
      p.legR = -1.1 * kick;
      p.armL = 0.4 * kick;
      p.armR = -0.3 * kick;
      p.bob = 0.02 * Math.abs(Math.sin(t * 3 + b.side));
      break;
    }
  }
  root.scale(st.scale.setScalar(s.look.scale));
}
