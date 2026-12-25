import { useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, MeshBasicMaterial, MeshStandardMaterial, type Group, type InstancedMesh, type Mesh } from 'three';
import { SCENERY } from '../campusLayout';
import { playerPose } from '../player/pose';
import { huyGuide } from '../npc/huyState';
import { prefersReducedMotion } from '../room/door';
import { advanceRoutes, BALL_PERIOD, newCampusState, poseStudent } from './studentBehaviors';
import { placeCollider, studentColliders } from './studentColliders';
import { buildPartGeometries } from './studentGeometry';
import { ballFlight } from './studentMotion';
import { GROUND, isInYard, STUDENTS } from './studentPlan';
import { composeBody, newTargets } from './studentRig';

const REDUCED = prefersReducedMotion();
const N = STUDENTS.length;
const bagOwners = STUDENTS.filter((s) => s.look.bag);
const bookOwners = STUDENTS.filter((s) => s.look.book);
const yardCount = STUDENTS.filter(isInYard).length;
const SHIRT = '#f7f5ef';
/** Bóng của Huy to hơn bóng học sinh một chút (áo blouse rộng). */
const HUY_SHADOW = 1.2;

type InstancedPart = 'head' | 'hair' | 'torso' | 'arm' | 'leg' | 'bag' | 'book' | 'seat' | 'shadow';
type Meshes = Record<InstancedPart, InstancedMesh | null> & { plank: Mesh | null; ball: Mesh | null };

// Hình, vật liệu và trạng thái chạy mỗi khung hình: tạo một lần khi nạp gói 3D, sửa thẳng (không qua React),
// giống playerPose và doorState. Cả trường chỉ có một bộ học sinh.
const parts = buildPartGeometries();
const bodyMaterial = new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85 });
const shadowMaterial = new MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.2, depthWrite: false });
const state = newCampusState();
const targets = newTargets();
const ball = { x: 0, z: 0 };
const meshes: Meshes = { head: null, hair: null, torso: null, arm: null, leg: null, bag: null, book: null, seat: null, shadow: null, plank: null, ball: null };
const PART_NAMES = Object.keys(meshes) as (keyof Meshes)[];

/** Callback ref của nhóm: khi nhóm vào cảnh thì tìm các mesh con theo tên. */
function collect(group: Group | null): void {
  for (const name of PART_NAMES) {
    (meshes as Record<keyof Meshes, Mesh | null>)[name] = (group?.getObjectByName(name) as Mesh | undefined) ?? null;
  }
}

/**
 * Học sinh vui chơi, đi dạo, ngồi học trong khuôn viên.
 * Mỗi bộ phận là một InstancedMesh dùng chung cho cả trường: khoảng 11 draw call cho 20 em.
 */
export function Students() {
  // Màu riêng từng em; hộp va chạm cho học sinh trong sân
  useLayoutEffect(() => {
    const m = meshes;
    const color = new Color();
    const tint = (mesh: InstancedMesh | null, i: number, hex: string) => mesh?.setColorAt(i, color.set(hex));
    STUDENTS.forEach((s, i) => {
      tint(m.head, i, s.look.skin);
      tint(m.hair, i, s.look.hair);
      tint(m.torso, i, SHIRT);
      tint(m.arm, i * 2, SHIRT);
      tint(m.arm, i * 2 + 1, SHIRT);
      tint(m.leg, i * 2, s.look.pants);
      tint(m.leg, i * 2 + 1, s.look.pants);
    });
    bagOwners.forEach((s, i) => tint(m.bag, i, s.look.bag ?? '#ffffff'));
    bookOwners.forEach((s, i) => tint(m.book, i, s.look.book ?? '#ffffff'));
    for (const mesh of [m.head, m.hair, m.torso, m.arm, m.leg, m.bag, m.book]) {
      if (mesh?.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    studentColliders.length = 0;
    for (let i = 0; i < yardCount; i++) studentColliders.push({ minX: 0, maxX: 0, minZ: 0, maxZ: 0 });
    return () => {
      studentColliders.length = 0;
    };
  }, []);

  useFrame((_, rawDelta) => {
    const m = meshes;
    const dt = REDUCED ? 0 : Math.min(rawDelta, 0.05);
    state.time += dt;
    advanceRoutes(state, dt, playerPose.x, playerPose.z);

    let bag = 0;
    let book = 0;
    let yard = 0;
    for (let i = 0; i < N; i++) {
      const s = STUDENTS[i];
      if (!s) continue;
      poseStudent(s, i, state);
      composeBody(state.root, state.pose, targets);
      m.torso?.setMatrixAt(i, targets.torso);
      m.head?.setMatrixAt(i, targets.head);
      m.hair?.setMatrixAt(i, targets.head);
      m.arm?.setMatrixAt(i * 2, targets.armL);
      m.arm?.setMatrixAt(i * 2 + 1, targets.armR);
      m.leg?.setMatrixAt(i * 2, targets.legL);
      m.leg?.setMatrixAt(i * 2 + 1, targets.legR);
      if (s.look.bag) m.bag?.setMatrixAt(bag++, targets.bag);
      if (s.look.book) m.book?.setMatrixAt(book++, targets.book);
      const g = state.ground;
      m.shadow?.setMatrixAt(i, state.tmp.makeTranslation(g.x, g.y + 0.012, g.z));
      if (isInYard(s)) {
        const box = studentColliders[yard++];
        if (box) placeCollider(box, g.x, g.z);
      }
    }

    // Bóng tròn dưới chân NPC Huy nằm chung bộ bóng này: thêm một instance, không thêm lần vẽ
    m.shadow?.setMatrixAt(N, state.tmp.makeScale(HUY_SHADOW, 1, HUY_SHADOW).setPosition(huyGuide.x, 0.012, huyGuide.z));

    m.seat?.setMatrixAt(0, state.seats[0]);
    m.seat?.setMatrixAt(1, state.seats[1]);
    if (m.plank) {
      m.plank.matrix.copy(state.plank);
      m.plank.matrixWorldNeedsUpdate = true;
    }

    // Quả bóng chuyền qua lại giữa hai bạn
    const f = SCENERY.field;
    const height = ballFlight(state.time, { x: (f.kickers[0] ?? 0) + 0.35, z: f.z }, { x: (f.kickers[1] ?? 0) - 0.35, z: f.z }, BALL_PERIOD, 1.1, ball);
    m.ball?.position.set(ball.x, GROUND.field + 0.11 + height, ball.z);

    for (const mesh of [m.head, m.hair, m.torso, m.arm, m.leg, m.bag, m.book, m.seat, m.shadow]) {
      if (mesh) mesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group name="students" ref={collect}>
      <instancedMesh name="head" args={[parts.head, bodyMaterial, N]} frustumCulled={false} />
      <instancedMesh name="hair" args={[parts.hair, bodyMaterial, N]} frustumCulled={false} />
      <instancedMesh name="torso" args={[parts.torso, bodyMaterial, N]} frustumCulled={false} />
      <instancedMesh name="arm" args={[parts.arm, bodyMaterial, N * 2]} frustumCulled={false} />
      <instancedMesh name="leg" args={[parts.leg, bodyMaterial, N * 2]} frustumCulled={false} />
      <instancedMesh name="bag" args={[parts.bag, bodyMaterial, Math.max(1, bagOwners.length)]} frustumCulled={false} />
      <instancedMesh name="book" args={[parts.book, bodyMaterial, Math.max(1, bookOwners.length)]} frustumCulled={false} />
      <instancedMesh name="seat" args={[parts.seat, bodyMaterial, 2]} frustumCulled={false} />
      <mesh name="plank" geometry={parts.plank} material={bodyMaterial} matrixAutoUpdate={false} />
      <mesh name="ball" geometry={parts.ball} material={bodyMaterial} />
      <instancedMesh name="shadow" args={[parts.shadow, shadowMaterial, N + 1]} frustumCulled={false} />
    </group>
  );
}
