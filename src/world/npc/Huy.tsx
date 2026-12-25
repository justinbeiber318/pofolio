import { useFrame } from '@react-three/fiber';
import { BoxGeometry, Euler, Group, InstancedMesh, Matrix4, MeshBasicMaterial, Quaternion, Vector3, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { isTalking, useDialogue } from '../../state/dialogue';
import { useExperience, type GuideStop } from '../../state/experience';
import { cameraState } from '../interaction/cameraState';
import { DOOR, GUIDE, SCREEN, TABLE } from '../layout';
import { playerPose } from '../player/pose';
import { prefersReducedMotion } from '../room/door';
import { palette } from '../theme';
import { restartGuide, stepGuide } from './guide';
import { buildHuy, HUY_JOINTS, HUY_MORPH, huyMaterial } from './huyModel';
import { guideArrows, huyFace, huyGuide, huyPoint } from './huyState';
import { aimPoint, createAim, pointingInCycle } from './point';

/**
 * NPC Huy dẫn đường (SKILL.md mục 5, Huy yêu cầu 24/12/2026): đi trước tới bàn robotics, rã đủ ba robot
 * thì đi sang màn hình dự án. Người xem vẫn tự đi theo; mũi tên trên sàn chỉ chỗ cần tới.
 * Huy chỉ tay về chỗ cần tới khi nói câu dẫn đường và khi đã tới nơi đứng đợi người xem.
 * Không có chữ trên đầu nhân vật: lời thoại nằm trong khung chat ở đáy màn hình.
 * Hình, vật liệu, trạng thái ở cấp module; useFrame không tạo object, không setState.
 */
const REDUCED = prefersReducedMotion();
const parts = buildHuy();
const root = new Group();
root.name = 'npc_huy';
parts.body.position.y = HUY_JOINTS.bodyY;
parts.head.position.y = HUY_JOINTS.neckY;
const arms = new InstancedMesh(parts.armGeometry, huyMaterial, 2);
const legs = new InstancedMesh(parts.legGeometry, huyMaterial, 2);
arms.name = 'huy_arms';
legs.name = 'huy_legs';
// Khối bao của InstancedMesh không tự cập nhật khi tay chân đung đưa
arms.frustumCulled = false;
legs.frustumCulled = false;
root.add(parts.body, parts.head, arms, legs);

// Mũi tên chữ V nằm trên sàn, mũi chỉ về +z
function chevron(): BufferGeometry {
  const sides = [-1, 1].map((q) => {
    const g = new BoxGeometry(0.07, 0.01, 0.3);
    g.translate(0, 0, -0.15);
    g.rotateY(q * 0.75);
    return g;
  });
  const merged = mergeGeometries(sides);
  if (!merged) throw new Error('Không dựng được mũi tên chỉ đường');
  return merged;
}
const ARROWS = 4;
const ARROW_GAP = 0.7;
const arrowMaterial = new MeshBasicMaterial({ color: palette.sun, transparent: true, opacity: 0.85, depthWrite: false });
const arrows = new InstancedMesh(chevron(), arrowMaterial, ARROWS);
arrows.name = 'guide_arrows';
arrows.frustumCulled = false;
arrows.count = 0;

const m = new Matrix4();
const q = new Quaternion();
const e = new Euler();
const p = new Vector3();
const one = new Vector3(1, 1, 1);
const down = new Vector3(0, -1, 0);
const dir = new Vector3();
const qRest = new Quaternion();
const qAim = new Quaternion();
const aim = createAim();
const player = { x: 0, z: 0 };
let stop: GuideStop = 'robot';
let time = 0;
let stride = 0;
let pointClock = 0;

// Chỗ Huy chỉ tay tới ở từng chặng: mặt bàn robotics, giữa màn hình dự án
const POINT_AT = {
  robot: { x: TABLE.x, y: TABLE.height + 0.15, z: TABLE.z },
  screen: { x: SCREEN.x, y: SCREEN.y, z: SCREEN.z },
} as const;
const LEAD_LINES: readonly string[] = ['lead_robot', 'lead_robot_back', 'lead_screen'];

// Chớp mắt: mỗi lần cách nhau 2.5 đến 5 giây (ngẫu nhiên nhưng cố định), nhắm mở trong 0.16 giây
const BLINK_SECONDS = 0.16;
let blinkSeed = 7;
const nextRandom = () => {
  blinkSeed = (blinkSeed * 16807) % 2147483647;
  return blinkSeed / 2147483647;
};
let nextBlink = 2 + nextRandom() * 2;

/** Độ nhắm mắt lúc này (0 mở, 1 nhắm): lên rồi xuống như hình tam giác. */
function blinkAmount(): number {
  if (time >= nextBlink + BLINK_SECONDS) nextBlink = time + 2.5 + nextRandom() * 2.5;
  const k = (time - nextBlink) / BLINK_SECONDS;
  return k < 0 || k > 1 ? 0 : 1 - Math.abs(k * 2 - 1);
}

/** Miệng: chữ đang chạy thì mấp máy, chạy xong thì khép dần về miệng cười. */
function talkAmount(speaking: boolean, dt: number): number {
  const goal = speaking ? 0.15 + Math.abs(Math.sin(time * 11)) * 0.85 : 0;
  return speaking ? goal : Math.max(0, huyFace.talk - dt * 6);
}

/**
 * Tay thứ `index` (0 bên -x, 1 bên +x): dáng thường theo góc rx, rz, trộn sang dáng chỉ tay theo huyPoint.amount.
 * Tay chỉ hướng theo `aim`; tay còn lại buông xuôi.
 */
function setArm(index: 0 | 1, rx: number, rz: number, tap: number): void {
  qRest.setFromEuler(e.set(rx, 0, rz));
  const amount = huyPoint.amount;
  if (amount > 0) {
    if ((index === 1) === (huyPoint.side === 1)) qAim.setFromUnitVectors(down, dir.set(aim.x, aim.y + tap, aim.z).normalize());
    else qAim.setFromEuler(e.set(0, 0, index === 1 ? 0.28 : -0.28));
    qRest.slerp(qAim, amount);
  }
  m.compose(p.set(index === 1 ? HUY_JOINTS.shoulderX : -HUY_JOINTS.shoulderX, HUY_JOINTS.shoulderY, 0), qRest, one);
  arms.setMatrixAt(index, m);
}

function setLimb(mesh: InstancedMesh, index: number, x: number, y: number, rx: number, rz: number): void {
  m.compose(p.set(x, y, 0), q.setFromEuler(e.set(rx, 0, rz)), one);
  mesh.setMatrixAt(index, m);
}

/** Mũi tên từ chân người xem về chỗ cần tới, trôi dần về phía trước. */
function placeArrows(show: boolean, tx: number, tz: number): void {
  const dx = tx - player.x;
  const dz = tz - player.z;
  const distance = Math.hypot(dx, dz);
  let shown = 0;
  if (show) {
    const yaw = Math.atan2(dx, dz);
    const drift = REDUCED ? 0 : (time * 0.6) % ARROW_GAP;
    for (let i = 0; i < ARROWS; i++) {
      const along = 1.0 + i * ARROW_GAP + drift;
      if (along > distance - 0.6) break;
      m.compose(p.set(player.x + (dx / distance) * along, 0.02, player.z + (dz / distance) * along), q.setFromEuler(e.set(0, yaw, 0)), one);
      arrows.setMatrixAt(shown, m);
      shown += 1;
    }
  }
  arrows.count = shown;
  arrows.instanceMatrix.needsUpdate = true;
  guideArrows.shown = shown;
}

export function Huy() {
  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    time += dt;
    const { mode, doorOpen, guideTo, visited } = useExperience.getState();
    const dialogueNow = useDialogue.getState();
    const talking = isTalking(dialogueNow);
    player.x = playerPose.x;
    player.z = playerPose.z;

    if (guideTo !== stop) {
      stop = guideTo;
      restartGuide(huyGuide);
    }
    const leg = GUIDE[stop];
    const reached = Math.hypot(leg.look.x - player.x, leg.look.z - player.z) < 1.8;
    stepGuide(huyGuide, leg.path, player, talking || !doorOpen, dt, reached);
    const g = huyGuide;
    const inside = player.z < DOOR.z;

    // Chỉ tay về chỗ cần tới: lúc nói câu dẫn đường, và lúc đã tới nơi đứng đợi người xem (chỉ rồi nghỉ, lặp lại)
    const arrived = !g.walking && g.leg >= leg.path.length;
    const waitingThere = !talking && arrived && doorOpen && mode === 'explore' && !visited[stop] && !reached;
    pointClock = waitingThere ? pointClock + dt : 0;
    const leadLine = talking && LEAD_LINES.includes(dialogueNow.lines[0] ?? '');
    const at = POINT_AT[stop];
    aimPoint(aim, g.yaw, g.x, HUY_JOINTS.shoulderY, g.z, at.x, at.y, at.z);
    // Chỗ cần tới chuyển hẳn sang bên kia (Huy vừa quay người): buông tay rồi mới đổi tay, khỏi giật
    const otherSide = aim.x * huyPoint.side < -0.3;
    if (otherSide && huyPoint.amount < 0.05) huyPoint.side = aim.side;
    const wantPoint = (leadLine || (waitingThere && pointingInCycle(pointClock))) && !otherSide ? 1 : 0;
    huyPoint.amount = REDUCED ? wantPoint : huyPoint.amount + (wantPoint - huyPoint.amount) * Math.min(1, dt * 6);
    if (huyPoint.amount < 0.001) huyPoint.amount = 0;

    // Dáng: đi thì nhún và đánh tay chân, đứng thì thở nhẹ, nói thì giơ tay và gật gù
    stride = g.walking ? stride + dt * 8 : 0;
    const swing = g.walking && !REDUCED ? Math.sin(stride) * 0.5 : 0;
    const bob = g.walking && !REDUCED ? Math.abs(Math.sin(stride)) * 0.03 : 0;
    const breathe = REDUCED ? 0 : Math.sin(time * 2);
    root.position.set(g.x, bob, g.z);
    // Camera sát quá (Huy không va chạm với người xem) thì ẩn, khỏi thấy bên trong đầu nhân vật
    root.visible = Math.hypot(player.x - g.x, player.z - g.z) > 0.5 || cameraState.blend > 0;
    root.rotation.y = g.yaw + aim.twist * huyPoint.amount;
    parts.body.scale.y = 1 + breathe * 0.012;
    parts.head.position.y = HUY_JOINTS.neckY + breathe * 0.008;
    const nod = talking && !REDUCED;
    if (!huyFace.frozen) {
      huyFace.talk = talkAmount(dialogueNow.speaking, dt);
      huyFace.blink = blinkAmount();
    }
    const morph = parts.head.morphTargetInfluences;
    if (morph) {
      morph[HUY_MORPH.talk] = huyFace.talk;
      morph[HUY_MORPH.blink] = huyFace.blink;
    }
    // Xoay người để chỉ thì đầu ngoái lại phần lớn, vẫn nhìn người xem
    const lookBack = -aim.twist * huyPoint.amount * 0.8;
    parts.head.rotation.set(nod ? Math.sin(time * 3.1) * 0.03 : 0, lookBack, nod ? Math.sin(time * 2.4) * 0.05 : 0);

    const tap = REDUCED ? 0 : Math.sin(time * 4) * 0.05;
    setArm(0, talking ? -0.5 + (nod ? Math.sin(time * 2.6) * 0.12 : 0) : -swing * 0.8, -0.28, tap);
    setArm(1, talking ? -0.35 : swing * 0.8, talking ? 2.1 + (nod ? Math.sin(time * 5) * 0.25 : 0) : 0.28, tap);
    arms.instanceMatrix.needsUpdate = true;
    setLimb(legs, 0, -HUY_JOINTS.hipX, HUY_JOINTS.hipY, swing, 0);
    setLimb(legs, 1, HUY_JOINTS.hipX, HUY_JOINTS.hipY, -swing, 0);
    legs.instanceMatrix.needsUpdate = true;

    // Mũi tên: chỉ khi đang đi trong phòng, chưa tới khu của chặng này, không có câu thoại
    const show = mode === 'explore' && doorOpen && inside && !talking && cameraState.blend === 0 && !visited[stop] && !reached;
    placeArrows(show, leg.look.x, leg.look.z);
  });

  return (
    <group name="npc_root">
      <primitive object={root} />
      <primitive object={arrows} />
    </group>
  );
}
