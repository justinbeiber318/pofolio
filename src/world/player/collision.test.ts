import { describe, expect, it } from 'vitest';
import { resolveCollisions, type Box } from './collision';

const box: Box = { minX: 0, maxX: 2, minZ: 0, maxZ: 2 };
const R = 0.35;

describe('resolveCollisions', () => {
  it('không đụng thì giữ nguyên', () => {
    const p = { x: -1, z: 1 };
    resolveCollisions(p, R, [box]);
    expect(p).toEqual({ x: -1, z: 1 });
  });

  it('chạm cạnh thì đẩy ra đúng bán kính', () => {
    const p = { x: -0.2, z: 1 };
    resolveCollisions(p, R, [box]);
    expect(p.x).toBeCloseTo(-R);
    expect(p.z).toBeCloseTo(1);
  });

  it('chạm góc thì đẩy ra theo đường chéo', () => {
    const p = { x: -0.1, z: -0.1 };
    resolveCollisions(p, R, [box]);
    expect(Math.hypot(p.x, p.z)).toBeCloseTo(R);
    expect(p.x).toBeCloseTo(p.z);
  });

  it('tâm lọt vào trong hộp thì thoát ra cạnh gần nhất', () => {
    const p = { x: 1.9, z: 1 };
    resolveCollisions(p, R, [box]);
    expect(p.x).toBeCloseTo(2 + R);
    expect(p.z).toBeCloseTo(1);
  });

  it('kẹt giữa hai hộp sát nhau thì không lọt vào hộp nào', () => {
    const boxes: Box[] = [box, { minX: 2, maxX: 4, minZ: 0, maxZ: 2 }];
    const p = { x: 2, z: 2.1 };
    resolveCollisions(p, R, boxes);
    resolveCollisions(p, R, boxes);
    expect(p.z).toBeGreaterThanOrEqual(2 + R - 1e-9);
  });
});
