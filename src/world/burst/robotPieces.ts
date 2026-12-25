import { Box3, Group, Matrix4, Mesh, Quaternion, Vector3, type Object3D } from 'three';
import { PLATE, ROBOT_SPOTS, TABLE, type RobotId } from '../layout';
import { bakeRobot, type PieceKind } from '../robots/robotKit';
import { ROBOT_BUILDERS } from '../robots/robotModels';
import { seeded, SLOTS_WIDE, type Piece } from './burst';

/** Một robot sẵn sàng để rã: mesh gộp (lúc đứng yên) và các mảnh rời (lúc rã). */
export type RobotRig = {
  id: RobotId;
  baked: Mesh;
  pieces: Piece[];
  /** Group không có biến đổi riêng, chứa mọi mảnh (theo SKILL.md). */
  container: Group;
  /** Tên linh kiện của mảnh chính, theo thứ tự slot. */
  mainNames: string[];
};

const box = new Box3();
const center = new Vector3();
const size = new Vector3();
const decomposePos = new Vector3();
const decomposeQuat = new Quaternion();
const decomposeScale = new Vector3();

function makePiece(object: Object3D, radius: number, random: () => number, slot?: { u: number; v: number }): Piece {
  object.matrixWorld.decompose(decomposePos, decomposeQuat, decomposeScale);
  return {
    object,
    home: { position: decomposePos.clone(), quaternion: decomposeQuat.clone(), scale: decomposeScale.clone() },
    target: { position: decomposePos.clone(), quaternion: decomposeQuat.clone(), scale: 1 },
    spinAxis: new Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize(),
    delay: random() * 0.16,
    radius,
    slot,
  };
}

/**
 * Tách robot thành mảnh: mỗi linh kiện chính gộp thành một mesh (một draw call), đặt gốc ở giữa mảnh
 * để khi xoay không văng lệch; linh kiện phụ thì từng khối nhỏ (ốc, chốt, vỏ) bay riêng.
 */
export function buildRobotRig(id: RobotId): RobotRig {
  const spot = ROBOT_SPOTS.find((s) => s.id === id);
  if (!spot) throw new Error(`Không có chỗ cho robot ${id}`);
  const model = ROBOT_BUILDERS[id]();
  const baked = bakeRobot(model);
  baked.position.set(spot.x, TABLE.height + PLATE.height, spot.z);
  baked.rotation.set(0, spot.yaw, 0);

  model.position.copy(baked.position);
  model.rotation.copy(baked.rotation);
  model.updateMatrixWorld(true);

  const container = new Group();
  container.name = `${id}_pieces`;
  container.visible = false;
  const random = seeded(id.length * 31 + 5);
  const pieces: Piece[] = [];
  const mainNames: string[] = [];
  let slotIndex = 0;

  for (const child of [...model.children]) {
    if (!(child instanceof Group)) continue;
    const kind = child.userData.piece as PieceKind;
    if (kind === 'main') {
      const mesh = bakeRobot(child);
      mesh.name = child.name;
      // Dời gốc về giữa mảnh
      mesh.geometry.computeBoundingBox();
      box.copy(mesh.geometry.boundingBox ?? box.makeEmpty());
      box.getCenter(center);
      box.getSize(size);
      mesh.geometry.translate(-center.x, -center.y, -center.z);
      const world = new Matrix4().copy(child.matrixWorld).multiply(new Matrix4().makeTranslation(center.x, center.y, center.z));
      world.decompose(mesh.position, mesh.quaternion, mesh.scale);
      mesh.updateMatrixWorld(true);
      const [u = 0, v = 0] = SLOTS_WIDE[slotIndex % SLOTS_WIDE.length] ?? [];
      pieces.push(makePiece(mesh, size.length() / 2, random, { u, v }));
      mainNames.push(child.name);
      slotIndex += 1;
      container.add(mesh);
    } else {
      for (const sub of [...child.children]) {
        if (!(sub instanceof Mesh)) continue;
        sub.updateMatrixWorld(true);
        sub.geometry.computeBoundingSphere();
        const radius = sub.geometry.boundingSphere?.radius ?? 0.02;
        const piece = makePiece(sub, radius, random);
        sub.position.copy(piece.home.position);
        sub.quaternion.copy(piece.home.quaternion);
        sub.scale.copy(piece.home.scale);
        container.add(sub);
        pieces.push(piece);
      }
    }
  }
  return { id, baked, pieces, container, mainNames };
}

/** Đổi chỗ đứng của sáu mảnh chính theo hướng màn hình (ngang hay dọc). */
export function assignSlots(rig: RobotRig, slots: readonly (readonly [number, number])[]): void {
  let i = 0;
  for (const piece of rig.pieces) {
    if (!piece.slot) continue;
    const [u = 0, v = 0] = slots[i % slots.length] ?? [];
    piece.slot.u = u;
    piece.slot.v = v;
    i += 1;
  }
}
