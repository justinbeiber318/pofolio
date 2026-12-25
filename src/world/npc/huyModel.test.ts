import { describe, expect, it } from 'vitest';
import type { BufferGeometry } from 'three';
import { buildHuy, HUY_MORPH } from './huyModel';

const triangles = (g: BufferGeometry) => g.getAttribute('position').count / 3;

describe('huyModel', () => {
  it('NPC Huy nhẹ: dưới 6000 tam giác cho cả người (hai tay, hai chân tính hai lần)', () => {
    const { head, body, armGeometry, legGeometry } = buildHuy();
    const total = triangles(head.geometry) + triangles(body.geometry) + 2 * triangles(armGeometry) + 2 * triangles(legGeometry);
    console.log(`NPC Huy: ${total} tam giác`);
    expect(total).toBeLessThan(6000);
  });
});

describe('mặt Huy', () => {
  it('đầu có hai morph target (mở miệng, nhắm mắt), không tốn thêm mesh', () => {
    const { head } = buildHuy();
    const targets = head.geometry.morphAttributes.position ?? [];
    expect(targets).toHaveLength(2);
    expect(head.morphTargetInfluences).toHaveLength(2);
    const moved = (i: number) => Array.from((targets[i]?.array ?? []) as ArrayLike<number>).some((v) => Math.abs(v) > 1e-4);
    expect(moved(HUY_MORPH.talk)).toBe(true);
    expect(moved(HUY_MORPH.blink)).toBe(true);
  });
});
