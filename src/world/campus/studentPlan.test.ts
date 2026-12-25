import { describe, expect, it } from 'vitest';
import { collidersOpen, PLAYER_START, YARD } from '../layout';
import type { Box } from '../player/collision';
import { STUDENT_HALF } from './studentColliders';
import { routeLength, sampleRoute, type RouteSample } from './studentMotion';
import { ROUTES, STUDENTS } from './studentPlan';

const gap = (x: number, z: number, b: Box) => Math.hypot(x - Math.min(b.maxX, Math.max(b.minX, x)), z - Math.min(b.maxZ, Math.max(b.minZ, z)));
const out: RouteSample = { x: 0, z: 0, dirX: 0, dirZ: 1 };

describe('học sinh trong sân', () => {
  it('đường đi dạo trong sân không xuyên qua rào, ghế, cột đèn, gốc cây', () => {
    for (const [name, route] of Object.entries(ROUTES)) {
      if (!route.inYard) continue;
      const length = routeLength(route.points);
      for (let d = 0; d < length; d += 0.2) {
        sampleRoute(route.points, length, d, out);
        for (const lateral of [-0.32, 0, 0.32]) {
          const x = out.x + out.dirZ * lateral;
          const z = out.z - out.dirX * lateral;
          expect(x, name).toBeGreaterThan(YARD.minX);
          expect(x, name).toBeLessThan(YARD.maxX);
          for (const box of collidersOpen) expect(gap(x, z, box), `${name} ở (${x.toFixed(1)}, ${z.toFixed(1)})`).toBeGreaterThan(STUDENT_HALF);
        }
      }
    }
  });

  it('chỗ ngồi học không đè lên vật nào và không chắn chỗ đứng ban đầu', () => {
    for (const s of STUDENTS) {
      if (s.behavior.kind !== 'study') continue;
      const { x, z } = s.behavior;
      for (const box of collidersOpen) expect(gap(x, z, box), s.id).toBeGreaterThan(STUDENT_HALF);
      expect(Math.hypot(x - PLAYER_START.x, z - PLAYER_START.z)).toBeGreaterThan(2);
    }
  });

  it('không ai đi dạo cắt ngang giữa chỗ đứng ban đầu và cửa', () => {
    for (const route of Object.values(ROUTES)) {
      if (!route.inYard) continue;
      for (const p of route.points) {
        const between = Math.abs(p.x - PLAYER_START.x) < 2 && p.z < PLAYER_START.z;
        expect(between).toBe(false);
      }
    }
  });
});
