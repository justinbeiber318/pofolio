import { BoxGeometry, BufferAttribute, Color, CylinderGeometry, Group, Matrix4, Mesh, MeshStandardMaterial, type BufferGeometry, type Object3D } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Bộ dựng robot low-poly bằng code. Đơn vị mét, gốc ở giữa đáy robot, y hướng lên, mặt trước là +z.
 * Màu nằm trong từng đỉnh (vertex color) nên cả robot dùng chung một vật liệu
 * và gộp được thành một mesh khi chưa rã (một draw call).
 */
export type Vec3 = readonly [number, number, number];

export const robotMaterial = new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.65, metalness: 0.05 });

const tmpColor = new Color();

function colorize(geometry: BufferGeometry, hex: string): BufferGeometry {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  g.deleteAttribute('uv');
  tmpColor.set(hex);
  const count = g.getAttribute('position').count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) colors.set([tmpColor.r, tmpColor.g, tmpColor.b], i * 3);
  g.setAttribute('color', new BufferAttribute(colors, 3));
  return g;
}

function place(mesh: Mesh, pos: Vec3, rot: Vec3): Mesh {
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.rotation.set(rot[0], rot[1], rot[2]);
  return mesh;
}

/** Hộp theo kích thước và tâm. */
export function box(size: Vec3, hex: string, pos: Vec3 = [0, 0, 0], rot: Vec3 = [0, 0, 0]): Mesh {
  return place(new Mesh(colorize(new BoxGeometry(size[0], size[1], size[2]), hex), robotMaterial), pos, rot);
}

/** Trụ dựng đứng theo trục y. Muốn nằm ngang theo trục x thì rot [0, 0, π/2], theo trục z thì [π/2, 0, 0]. */
export function cyl(radiusTop: number, radiusBottom: number, height: number, hex: string, pos: Vec3 = [0, 0, 0], rot: Vec3 = [0, 0, 0], segments = 12): Mesh {
  return place(new Mesh(colorize(new CylinderGeometry(radiusTop, radiusBottom, height, segments), hex), robotMaterial), pos, rot);
}

export const AXIS_X: Vec3 = [0, 0, Math.PI / 2];
export const AXIS_Z: Vec3 = [Math.PI / 2, 0, 0];

/** Loại mảnh khi rã: mảnh chính có bảng kỹ năng, mảnh phụ (vỏ, ốc, chốt) chỉ bay ra cho vui. */
export type PieceKind = 'main' | 'minor';

/** Một linh kiện: group có tên rõ ràng (ví dụ `wheel_left`), tách ra được khi rã. */
export function part(name: string, kind: PieceKind, children: Object3D[], pos: Vec3 = [0, 0, 0], rot: Vec3 = [0, 0, 0]): Group {
  const g = new Group();
  g.name = name;
  g.userData.piece = kind;
  g.position.set(pos[0], pos[1], pos[2]);
  g.rotation.set(rot[0], rot[1], rot[2]);
  for (const child of children) g.add(child);
  return g;
}

/** Dãy ốc vít hoặc chốt giống nhau. */
export function studs(points: readonly Vec3[], radius: number, height: number, hex: string, rot: Vec3 = [0, 0, 0]): Mesh[] {
  return points.map((p) => cyl(radius, radius, height, hex, p, rot, 6));
}

/**
 * Thanh dẹt có lỗ nối hai điểm cùng toạ độ x (nằm trong mặt phẳng y-z), như thanh nhôm của robot lắp ráp.
 * Mặt có lỗ quay ra ngoài theo `outward` (-1 hoặc 1 trên trục x).
 */
export function beam(a: Vec3, b: Vec3, hex: string, holeHex: string, outward: -1 | 1, width = 0.026, thickness = 0.012): Mesh[] {
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const length = Math.hypot(dy, dz);
  const angle = Math.atan2(dz, dy);
  const mid: Vec3 = [a[0], (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const bar = box([thickness, length, width], hex, mid, [angle, 0, 0]);
  const holes: Mesh[] = [];
  const count = Math.max(2, Math.floor(length / 0.035));
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    holes.push(cyl(0.006, 0.006, 0.004, holeHex, [a[0] + outward * (thickness / 2), a[1] + dy * t, a[2] + dz * t], AXIS_X, 6));
  }
  return [bar, ...holes];
}

/** Robot dựng xong: các linh kiện là con trực tiếp của group gốc. */
export function robot(name: string, parts: Group[]): Group {
  const root = new Group();
  root.name = name;
  for (const p of parts) root.add(p);
  return root;
}

const relative = new Matrix4();

/** Gộp cả robot thành một mesh (một draw call) để đặt trên bàn khi chưa rã. */
export function bakeRobot(root: Group): Mesh {
  root.updateMatrixWorld(true);
  const inverse = new Matrix4().copy(root.matrixWorld).invert();
  const geometries: BufferGeometry[] = [];
  root.traverse((object) => {
    const mesh = object as Mesh;
    if (!mesh.isMesh) return;
    relative.multiplyMatrices(inverse, mesh.matrixWorld);
    geometries.push(mesh.geometry.clone().applyMatrix4(relative));
  });
  const merged = mergeGeometries(geometries);
  if (!merged) throw new Error(`Không gộp được robot ${root.name}`);
  merged.computeVertexNormals();
  const mesh = new Mesh(merged, robotMaterial);
  mesh.name = `${root.name}_baked`;
  return mesh;
}

/** Danh sách linh kiện theo loại, để kiểm tra và để rã sau này. */
export function piecesOf(root: Group, kind: PieceKind): Group[] {
  return root.children.filter((c): c is Group => c instanceof Group && c.userData.piece === kind);
}
