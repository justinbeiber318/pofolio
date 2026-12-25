import {
  BoxGeometry,
  BufferAttribute,
  Color,
  CylinderGeometry,
  DoubleSide,
  Euler,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type BufferGeometry,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { palette } from '../theme';

/**
 * Hình NPC Huy (PROJECT_OVERVIEW mục 5, Huy chọn 24/12/2026): low-poly dạng người, đầu to thân nhỏ,
 * áo blouse trắng phòng lab, kính bảo hộ đẩy lên tóc, tóc đen, quần tối. Dựa trên nhân vật "An"
 * trong reference/prototype/npc.js. Cao khoảng 1.6m, mặt trước là +z, gốc ở giữa hai bàn chân.
 *
 * Màu nằm trong đỉnh nên cả người dùng chung một vật liệu. Gộp theo khớp xoay để ít lần vẽ:
 * đầu, thân, hai tay (một InstancedMesh), hai chân (một InstancedMesh) = 4 draw call.
 * Gốc mỗi phần đặt ở khớp: hông, vai, cổ.
 *
 * Mặt cử động bằng morph target trên chính mesh đầu (không tốn thêm lần vẽ):
 * HUY_MORPH.talk mở miệng (miệng cười thu lại, miệng tròn mở ra), HUY_MORPH.blink nhắm mắt.
 */
type V3 = readonly [number, number, number];

export const HUY_COLORS = {
  skin: '#f6c39a',
  hair: '#1f1a1c',
  coat: '#f7f5ef',
  cheek: '#ff9d84',
  mouth: '#8d3a33',
  lens: '#9be3ea',
  mouthOpen: '#a8423a',
} as const;

/** Thứ tự morph target trên mesh đầu (head.morphTargetInfluences). */
export const HUY_MORPH = { talk: 0, blink: 1 } as const;

/** Chỗ các khớp (mét, tính từ gốc). */
export const HUY_JOINTS = {
  hipY: 0.44,
  hipX: 0.12,
  bodyY: 0.42,
  shoulderX: 0.23,
  shoulderY: 0.8,
  neckY: 1.15,
} as const;

export const huyMaterial = new MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0, side: DoubleSide });

const matrix = new Matrix4();
const quat = new Quaternion();
const euler = new Euler();
const pos = new Vector3();
const scl = new Vector3();
const tint = new Color();

/** Một mảnh tô một màu, đặt theo vị trí, góc xoay, tỉ lệ. Bỏ uv để gộp được với mọi mảnh khác. */
function bit(geometry: BufferGeometry, hex: string, at: V3, rot: V3 = [0, 0, 0], scale: V3 = [1, 1, 1]): BufferGeometry {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  g.deleteAttribute('uv');
  tint.set(hex);
  const count = g.getAttribute('position').count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) colors.set([tint.r, tint.g, tint.b], i * 3);
  g.setAttribute('color', new BufferAttribute(colors, 3));
  quat.setFromEuler(euler.set(rot[0], rot[1], rot[2]));
  matrix.compose(pos.set(at[0], at[1], at[2]), quat, scl.set(scale[0], scale[1], scale[2]));
  return g.applyMatrix4(matrix);
}

/** Khối cầu: chi tiết nhỏ (mắt, má, tai) ít mặt; mặt và khối to truyền số mặt riêng. */
const ball = (r: number, hex: string, at: V3, scale: V3 = [1, 1, 1], segments: readonly [number, number] = [10, 7]) =>
  bit(new SphereGeometry(r, segments[0], segments[1]), hex, at, [0, 0, 0], scale);
const tube = (rt: number, rb: number, h: number, hex: string, at: V3, rot: V3 = [0, 0, 0]) => bit(new CylinderGeometry(rt, rb, h, 10), hex, at, rot);
const cube = (w: number, h: number, d: number, hex: string, at: V3, rot: V3 = [0, 0, 0]) => bit(new BoxGeometry(w, h, d), hex, at, rot);
const ring = (r: number, t: number, hex: string, at: V3, rot: V3, arc = Math.PI * 2) => bit(new TorusGeometry(r, t, 5, 18, arc), hex, at, rot);

/** Cách một mảnh của đầu biến đổi: trả về độ dời của đỉnh `p` cho morph talk và blink (ghi vào `out`). */
type Shift = (p: Vector3, out: Vector3) => void;
const still: Shift = (_, out) => {
  out.set(0, 0, 0);
};
const vertex = new Vector3();
const shift = new Vector3();

/** Gắn hai morph target (talk, blink) cho một mảnh của đầu. Mảnh nào không cử động thì độ dời bằng 0. */
function face(g: BufferGeometry, talk: Shift = still, blink: Shift = still): BufferGeometry {
  const position = g.getAttribute('position');
  const targets = [talk, blink].map((fn) => {
    const deltas = new Float32Array(position.count * 3);
    for (let i = 0; i < position.count; i++) {
      fn(vertex.fromBufferAttribute(position, i), shift);
      deltas.set([shift.x, shift.y, shift.z], i * 3);
    }
    return new BufferAttribute(deltas, 3);
  });
  g.morphAttributes.position = targets;
  g.morphTargetsRelative = true;
  return g;
}

/** Thu cả mảnh về một điểm (độ dời = tâm − đỉnh), đẩy lùi vào trong đầu một chút cho khỏi lộ. */
const collapseTo =
  (cx: number, cy: number, cz: number): Shift =>
  (p, out) => {
    out.set(cx - p.x, cy - p.y, cz - 0.02 - p.z);
  };

/** Ép dẹt theo chiều dọc về đường giữa (mắt nhắm còn một vạch). */
const squashTo =
  (cy: number, keep: number): Shift =>
  (p, out) => {
    out.set(0, (cy - p.y) * (1 - keep), 0);
  };

/**
 * Miệng tròn lúc nói: lúc thường thu về một điểm nằm trong đầu (không thấy), morph talk mở ra đủ cỡ.
 * Đỉnh gốc đặt ở tâm, độ dời = vị trí đủ cỡ − tâm.
 */
function hiddenMouth(): BufferGeometry {
  const at: V3 = [0, -0.15, 0.292];
  const g = ball(0.045, HUY_COLORS.mouthOpen, at, [1, 0.62, 0.4]);
  const position = g.getAttribute('position');
  const deltas = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    vertex.fromBufferAttribute(position, i);
    deltas.set([vertex.x - at[0], vertex.y - at[1], vertex.z - (at[2] - 0.02)], i * 3);
    position.setXYZ(i, at[0], at[1], at[2] - 0.02);
  }
  g.morphAttributes.position = [new BufferAttribute(deltas, 3), new BufferAttribute(new Float32Array(position.count * 3), 3)];
  g.morphTargetsRelative = true;
  return g;
}

function merged(name: string, parts: BufferGeometry[]): BufferGeometry {
  const geometry = mergeGeometries(parts);
  if (!geometry) throw new Error(`Không gộp được phần ${name} của NPC Huy`);
  geometry.computeBoundingSphere();
  return geometry;
}

/** Một chân, gốc ở hông: ống quần và giày. */
function legGeometry(): BufferGeometry {
  return merged('leg', [tube(0.09, 0.08, 0.36, palette.ink, [0, -0.18, 0]), ball(0.12, palette.coral, [0, -0.36, 0.04], [0.9, 0.62, 1.35], [12, 8])]);
}

/** Thân, gốc ở eo: áo trong màu teal, blouse trắng mở vạt trước, cổ áo, thẻ tên, bút. */
function bodyGeometry(): BufferGeometry {
  const coat = new CylinderGeometry(0.225, 0.34, 0.56, 18, 1, true, 0.42, Math.PI * 2 - 0.84);
  return merged('body', [
    tube(0.2, 0.24, 0.44, palette.teal, [0, 0.22, 0]),
    bit(coat, HUY_COLORS.coat, [0, 0.17, 0]),
    ...[-1, 1].map((q) => cube(0.1, 0.2, 0.04, HUY_COLORS.coat, [q * 0.1, 0.37, 0.2], [0, 0, q * 0.4])),
    cube(0.1, 0.07, 0.02, palette.sun, [0.23, 0.14, 0.25], [0, 0.55, 0]),
    ...[-1, 1].map((q) => tube(0.014, 0.014, 0.16, palette.cream, [q * 0.05, 0.33, 0.215])),
    // Cổ
    tube(0.07, 0.08, 0.12, HUY_COLORS.skin, [0, 0.5, 0]),
  ]);
}

/** Một tay, gốc ở vai: tay áo blouse và bàn tay. */
function armGeometry(): BufferGeometry {
  return merged('arm', [tube(0.075, 0.09, 0.32, HUY_COLORS.coat, [0, -0.15, 0]), ball(0.075, HUY_COLORS.skin, [0, -0.35, 0])]);
}

/** Đầu, gốc ở cổ: mặt, tóc đen, tai, mắt, lông mày hơi cong lên, má, miệng cười, kính bảo hộ trên tóc. */
function headGeometry(): BufferGeometry {
  const hair = HUY_COLORS.hair;
  const cap = new SphereGeometry(0.375, 18, 9, 0, Math.PI * 2, 0, Math.PI * 0.52);
  const eyeY = -0.02;
  const fixed = [
    ball(0.34, HUY_COLORS.skin, [0, 0, 0], [1, 0.95, 0.94], [18, 14]),
    bit(cap, hair, [0, 0.03, -0.045], [-0.32, 0, 0]),
    ball(0.33, hair, [0, -0.03, -0.1], [1.06, 1, 0.9], [14, 10]),
    ...(
      [
        [-0.2, 0.21, 0.24, 0.13],
        [-0.05, 0.245, 0.27, 0.13],
        [0.11, 0.235, 0.265, 0.14],
        [0.24, 0.18, 0.2, 0.11],
      ] as const
    ).map(([x, y, z, r]) => bit(new SphereGeometry(r, 9, 6), hair, [x, y, z], [0, 0, -x * 1.6], [1.15, 0.72, 0.6])),
    ...[-1, 1].map((q) => ball(0.07, HUY_COLORS.skin, [q * 0.34, -0.04, 0])),
    // Lông mày xếch ra ngoài, hơi cong lên để mặt trông vui (SKILL.md mục 5)
    ...[-0.125, 0.125].map((x) => cube(0.09, 0.018, 0.02, hair, [x, 0.09, 0.315], [0, 0, x * 1.1])),
    ...[-0.2, 0.2].map((x) => ball(0.045, HUY_COLORS.cheek, [x, -0.11, 0.262], [1, 0.55, 0.3])),
    // Kính bảo hộ: quai đen vòng quanh đầu, hai gọng cam nhô hẳn ra trước tóc
    bit(new TorusGeometry(0.365, 0.026, 5, 28), palette.ink, [0, 0.17, -0.02], [1.35, 0, 0]),
    ...[-0.13, 0.13].map((x) => ring(0.095, 0.03, palette.coral, [x * 1.05, 0.275, 0.335], [-0.5, 0, 0])),
    ...[-0.13, 0.13].map((x) => bit(new SphereGeometry(0.088, 10, 6), HUY_COLORS.lens, [x * 1.05, 0.275, 0.33], [-0.45, 0, 0], [1, 1, 0.35])),
  ].map((g) => face(g));
  return merged('head', [
    ...fixed,
    // Mắt: chớp thì dẹt lại còn một vạch; đốm sáng trong mắt thu vào trong
    ...[-0.125, 0.125].map((x) => face(ball(0.052, palette.ink, [x, eyeY, 0.3], [0.9, 1.35, 0.5]), still, squashTo(eyeY, 0.12))),
    ...[-0.125, 0.125].map((x) => face(ball(0.017, '#ffffff', [x + 0.017, 0.012, 0.33]), still, collapseTo(x + 0.017, eyeY, 0.31))),
    // Miệng cười (nửa vòng, úp xuống): lúc nói thu lại, nhường chỗ cho miệng tròn mở ra
    face(ring(0.06, 0.009, HUY_COLORS.mouth, [0, -0.125, 0.312], [0, 0, Math.PI], Math.PI), collapseTo(0, -0.13, 0.31)),
    hiddenMouth(),
  ]);
}

export type HuyParts = { head: Mesh; body: Mesh; legGeometry: BufferGeometry; armGeometry: BufferGeometry };

/** Dựng một lần. Thân và đầu là Mesh thường; tay và chân trả về hình để dựng InstancedMesh hai bản. */
export function buildHuy(): HuyParts {
  const head = new Mesh(headGeometry(), huyMaterial);
  head.name = 'huy_head';
  const body = new Mesh(bodyGeometry(), huyMaterial);
  body.name = 'huy_body';
  return { head, body, legGeometry: legGeometry(), armGeometry: armGeometry() };
}
