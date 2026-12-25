import { BoxGeometry, BufferAttribute, CircleGeometry, Color, IcosahedronGeometry, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BODY } from './studentRig';

/**
 * Hình khối các bộ phận học sinh, low-poly. Mỗi bộ phận có gốc ở khớp xoay (vai, hông, cổ).
 * Màu trắng trong hình sẽ được tô bằng màu riêng từng em (instanceColor); màu tối giữ nguyên.
 */
const WHITE = '#ffffff';
const DARK = '#1d2328';
const HAND = '#f0c39c';

function paint(geometry: BufferGeometry, hex: string, x = 0, y = 0, z = 0): BufferGeometry {
  const g = (geometry.index ? geometry.toNonIndexed() : geometry).translate(x, y, z);
  g.deleteAttribute('uv');
  const c = new Color(hex);
  const count = g.getAttribute('position').count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) colors.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new BufferAttribute(colors, 3));
  return g;
}

function merge(parts: BufferGeometry[]): BufferGeometry {
  const merged = mergeGeometries(parts);
  if (!merged) throw new Error('Không ghép được hình học sinh');
  merged.computeVertexNormals();
  return merged;
}

export type PartGeometries = Record<'head' | 'hair' | 'torso' | 'arm' | 'leg' | 'bag' | 'book' | 'seat' | 'plank' | 'ball' | 'shadow', BufferGeometry>;

export function buildPartGeometries(): PartGeometries {
  const r = BODY.headRadius;
  return {
    head: merge([
      paint(new IcosahedronGeometry(r, 1), WHITE),
      paint(new BoxGeometry(0.035, 0.055, 0.02), DARK, -0.07, -0.01, r - 0.01),
      paint(new BoxGeometry(0.035, 0.055, 0.02), DARK, 0.07, -0.01, r - 0.01),
    ]),
    hair: merge([paint(new IcosahedronGeometry(r * 1.07, 1).scale(1, 0.85, 1), WHITE, 0, 0.07, -0.045)]),
    torso: merge([paint(new BoxGeometry(0.34, BODY.torso, 0.22), WHITE, 0, BODY.torso / 2, 0)]),
    arm: merge([
      paint(new BoxGeometry(0.095, BODY.arm - 0.08, 0.095), WHITE, 0, -(BODY.arm - 0.08) / 2, 0),
      paint(new BoxGeometry(0.08, 0.09, 0.08), HAND, 0, -BODY.arm + 0.045, 0),
    ]),
    leg: merge([
      paint(new BoxGeometry(0.13, BODY.leg - 0.06, 0.13), WHITE, 0, -(BODY.leg - 0.06) / 2, 0),
      paint(new BoxGeometry(0.14, 0.07, 0.2), DARK, 0, -BODY.leg + 0.035, 0.03),
    ]),
    bag: merge([paint(new BoxGeometry(0.27, 0.3, 0.12), WHITE)]),
    book: merge([paint(new BoxGeometry(0.22, 0.03, 0.16), WHITE)]),
    // Ghế xích đu: hai dây treo từ thanh ngang xuống, gốc ở thanh ngang
    seat: merge([
      paint(new BoxGeometry(0.03, 1.7, 0.03), DARK, -0.22, -0.85, 0),
      paint(new BoxGeometry(0.03, 1.7, 0.03), DARK, 0.22, -0.85, 0),
      paint(new BoxGeometry(0.5, 0.05, 0.26), '#ff7b54', 0, -1.7, 0),
    ]),
    // Ván bập bênh dọc trục x, gốc ở trục quay
    plank: merge([
      paint(new BoxGeometry(3.2, 0.07, 0.3), '#ffc94d', 0, 0.035, 0),
      paint(new BoxGeometry(0.05, 0.25, 0.3), DARK, -1.1, 0.16, 0),
      paint(new BoxGeometry(0.05, 0.25, 0.3), DARK, 1.1, 0.16, 0),
    ]),
    ball: merge([paint(new IcosahedronGeometry(0.11, 1), WHITE)]),
    shadow: new CircleGeometry(0.28, 12).rotateX(-Math.PI / 2),
  };
}
