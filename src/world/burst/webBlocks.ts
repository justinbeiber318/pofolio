import type { Group } from 'three';
import { AXIS_Z, box, cyl, part } from '../robots/robotKit';
import { palette } from '../theme';

/**
 * Sáu khối biểu tượng chui ra khi rã slide dự án (SKILL.md mục 4): cửa sổ web, mã nguồn, kho dữ liệu,
 * quyển sách, kính lúp, tên lửa. Chỉ là hình biểu tượng; kỹ năng gắn vào mỗi khối nằm ở content/webSkills.ts
 * (id trùng tên khối). Mỗi khối cỡ khoảng 0.3m, gốc ở giữa khối.
 */
export { isWebBlockId, WEB_BLOCK_IDS, type WebBlockId } from './webBlockIds';

const C = { ...palette, glass: '#9fd6dc', white: '#f7f5ef' };

function webWindow() {
  return part('web_window', 'main', [
    box([0.34, 0.24, 0.025], C.cream),
    box([0.34, 0.045, 0.03], C.deep, [0, 0.1, 0]),
    ...[C.coral, C.sun, C.teal].map((c, i) => cyl(0.009, 0.009, 0.01, c, [-0.14 + i * 0.028, 0.1, 0.018], AXIS_Z, 8)),
    box([0.2, 0.022, 0.01], C.teal, [-0.04, 0.035, 0.016]),
    box([0.26, 0.016, 0.01], C.deep, [0, -0.01, 0.016]),
    box([0.22, 0.016, 0.01], C.deep, [-0.02, -0.045, 0.016]),
    box([0.08, 0.05, 0.01], C.coral, [0.1, -0.075, 0.016]),
  ]);
}

function sourceCode() {
  const stroke = (x: number, y: number, rz: number, c: string) => box([0.018, 0.1, 0.012], c, [x, y, 0.018], [0, 0, rz]);
  return part('source_code', 'main', [
    box([0.3, 0.22, 0.025], C.ink),
    stroke(-0.085, 0.025, 0.6, C.sun),
    stroke(-0.085, -0.035, -0.6, C.sun),
    stroke(0.0, 0.0, -0.35, C.coral),
    stroke(0.085, 0.025, -0.6, C.sun),
    stroke(0.085, -0.035, 0.6, C.sun),
  ]);
}

function database() {
  return part('database', 'main', [0, 1, 2].flatMap((i) => [
    cyl(0.11, 0.11, 0.06, i % 2 ? C.deep : C.teal, [0, -0.07 + i * 0.07, 0], [0, 0, 0], 14),
    cyl(0.112, 0.112, 0.008, C.cream, [0, -0.04 + i * 0.07, 0], [0, 0, 0], 14),
  ]));
}

function book() {
  return part('book', 'main', [
    box([0.15, 0.2, 0.012], C.cream, [-0.075, 0, 0.01], [0, 0.25, 0]),
    box([0.15, 0.2, 0.012], C.cream, [0.075, 0, 0.01], [0, -0.25, 0]),
    box([0.33, 0.21, 0.01], C.coral, [0, 0, -0.012]),
    ...[0.05, 0.0, -0.05].map((y) => box([0.1, 0.01, 0.004], C.deep, [-0.075, y, 0.03], [0, 0.25, 0])),
    ...[0.05, 0.0, -0.05].map((y) => box([0.1, 0.01, 0.004], C.deep, [0.075, y, 0.03], [0, -0.25, 0])),
  ]);
}

function magnifier() {
  const ring = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2;
    return box([0.045, 0.022, 0.03], C.ink, [Math.cos(a) * 0.075 + 0.02, Math.sin(a) * 0.075 + 0.03, 0], [0, 0, a + Math.PI / 2]);
  });
  return part('magnifier', 'main', [
    cyl(0.068, 0.068, 0.012, C.glass, [0.02, 0.03, 0], AXIS_Z, 14),
    ...ring,
    box([0.032, 0.13, 0.03], C.coral, [-0.075, -0.075, 0], [0, 0, 0.78]),
  ]);
}

function rocket() {
  return part('rocket', 'main', [
    cyl(0.055, 0.06, 0.2, C.white, [0, 0, 0], [0, 0, 0], 10),
    cyl(0.0, 0.055, 0.09, C.coral, [0, 0.145, 0], [0, 0, 0], 10),
    cyl(0.026, 0.026, 0.012, C.glass, [0, 0.03, 0.055], AXIS_Z, 10),
    ...[-1, 1].map((s) => box([0.05, 0.08, 0.012], C.teal, [s * 0.065, -0.08, 0], [0, 0, -s * 0.35])),
    cyl(0.04, 0.025, 0.05, C.sun, [0, -0.125, 0], [0, 0, 0], 8),
  ], [0, 0, 0], [0, 0, -0.5]);
}

/** Dựng sáu khối theo đúng thứ tự WEB_BLOCK_IDS. */
export function buildWebBlocks(): Group[] {
  return [webWindow(), sourceCode(), database(), book(), magnifier(), rocket()];
}
