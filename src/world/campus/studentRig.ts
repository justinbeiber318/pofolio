import { Euler, Matrix4 } from 'three';

/** Tỉ lệ học sinh kiểu chibi: đầu to, cao khoảng 1.3m. */
export const BODY = { leg: 0.45, torso: 0.4, arm: 0.36, headRadius: 0.21, shoulderX: 0.22, hipX: 0.085 } as const;

/** Dáng người tại một thời điểm. Góc tính bằng radian, xoay quanh khớp. */
export type Pose = {
  hip: number; // độ cao hông so với gốc
  legL: number;
  legR: number;
  armL: number;
  armR: number;
  spread: number; // dang tay ra hai bên
  lean: number; // cúi người về trước
  nod: number; // cúi đầu
  turn: number; // quay đầu sang bên
  bob: number; // nhún lên xuống khi đi
};

export const newPose = (): Pose => ({ hip: BODY.leg, legL: 0, legR: 0, armL: 0, armR: 0, spread: 0.06, lean: 0, nod: 0, turn: 0, bob: 0 });

export function resetPose(p: Pose): Pose {
  p.hip = BODY.leg;
  p.legL = p.legR = p.armL = p.armR = p.lean = p.nod = p.turn = p.bob = 0;
  p.spread = 0.06;
  return p;
}

/** Dáng đi bộ (hoặc chạy nếu `run`). */
export function walkPose(p: Pose, time: number, offset: number, run: boolean): void {
  const s = Math.sin(time * (run ? 11 : 7.5) + offset);
  const leg = run ? 0.9 : 0.55;
  const arm = run ? 0.8 : 0.45;
  p.legL = leg * s;
  p.legR = -leg * s;
  p.armL = -arm * s;
  p.armR = arm * s;
  p.bob = Math.abs(s) * (run ? 0.06 : 0.035);
  p.lean = run ? 0.25 : 0.05;
}

/** Dáng ngồi. `seat`: độ cao mặt ngồi so với gốc. */
export function sitPose(p: Pose, seat: number, legs: number): void {
  p.hip = seat;
  p.legL = p.legR = legs;
}

/** Các bộ phận cần đặt cho một học sinh. */
export type BodyTargets = {
  torso: Matrix4;
  head: Matrix4;
  armL: Matrix4;
  armR: Matrix4;
  legL: Matrix4;
  legR: Matrix4;
  bag: Matrix4;
  book: Matrix4;
};

export const newTargets = (): BodyTargets => ({
  torso: new Matrix4(),
  head: new Matrix4(),
  armL: new Matrix4(),
  armR: new Matrix4(),
  legL: new Matrix4(),
  legR: new Matrix4(),
  bag: new Matrix4(),
  book: new Matrix4(),
});

const local = new Matrix4();
const euler = new Euler(0, 0, 0, 'YXZ');

function place(root: Matrix4, x: number, y: number, z: number, rx: number, ry: number, rz: number, target: Matrix4): void {
  euler.set(rx, ry, rz);
  local.makeRotationFromEuler(euler).setPosition(x, y, z);
  target.multiplyMatrices(root, local);
}

/** Tính ma trận từng bộ phận từ gốc (vị trí, hướng, tỉ lệ) và dáng. Không tạo object mới. */
export function composeBody(root: Matrix4, p: Pose, out: BodyTargets): void {
  const hip = p.hip + p.bob;
  place(root, 0, hip, 0, p.lean, 0, 0, out.torso);
  const neck = hip + BODY.torso + BODY.headRadius * 0.9;
  place(root, 0, neck, Math.sin(p.lean) * 0.18, p.nod, p.turn, 0, out.head);
  const shoulder = hip + BODY.torso - 0.04;
  const forward = Math.sin(p.lean) * 0.15;
  place(root, -BODY.shoulderX, shoulder, forward, p.armL, 0, -p.spread, out.armL);
  place(root, BODY.shoulderX, shoulder, forward, p.armR, 0, p.spread, out.armR);
  place(root, -BODY.hipX, hip, 0, p.legL, 0, 0, out.legL);
  place(root, BODY.hipX, hip, 0, p.legR, 0, 0, out.legR);
  place(root, 0, hip + 0.22, -0.17, p.lean, 0, 0, out.bag);
  place(root, 0, hip + 0.1, 0.3, -0.35, 0, 0, out.book);
}
