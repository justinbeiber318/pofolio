import { describe, expect, it } from 'vitest';
import { fovForAspect } from './camera';
import { blocks, collidersClosed, collidersOpen, DOOR, INSIDE_DOOR, PLAYER_START, ROOM, sceneSignature, SCREEN, TABLE, YARD } from './layout';
import type { Box } from './player/collision';
import { PLAYER, stepPlayer, type Pose } from './player/movement';

const room = {
  minX: -ROOM.width / 2 + ROOM.wall / 2,
  maxX: ROOM.width / 2 - ROOM.wall / 2,
  minZ: -ROOM.depth / 2 + ROOM.wall / 2,
  maxZ: ROOM.depth / 2 - ROOM.wall / 2,
};
/** Phòng cộng sân trường: vùng người xem được phép tới khi cửa mở. */
const allowed = { minX: YARD.minX, maxX: YARD.maxX, minZ: room.minZ, maxZ: YARD.maxZ };

const pose = (x: number, z: number, yaw = 0): Pose => ({ x, z, yaw, pitch: 0, vx: 0, vz: 0 });
const forward = { moveX: 0, moveY: 1, turn: 0, lookX: 0, lookY: 0 };

function walk(p: Pose, seconds: number, fps: number, boxes: readonly Box[], input = forward): Pose {
  for (let f = 0; f < seconds * fps; f++) stepPlayer(p, { ...input }, 1 / fps, boxes);
  return p;
}

function clearOf(x: number, z: number, boxes: readonly Box[]): boolean {
  return boxes.every((b) => {
    const nearX = Math.min(b.maxX, Math.max(b.minX, x));
    const nearZ = Math.min(b.maxZ, Math.max(b.minZ, z));
    return Math.hypot(x - nearX, z - nearZ) >= PLAYER.radius;
  });
}

describe('layout', () => {
  it('id khối không trùng', () => {
    const ids = blocks.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('kích thước theo đúng tỉ lệ đã chốt', () => {
    expect(TABLE.height).toBeCloseTo(0.85);
    expect(DOOR.width).toBeCloseTo(2.3);
    const top = blocks.find((b) => b.id === 'table_top');
    expect(top && top.position[1] + top.size[1] / 2).toBeCloseTo(TABLE.height);
    expect(SCREEN.width / SCREEN.height).toBeCloseTo(16 / 9, 2);
  });

  it('chỗ đứng ngoài sân và điểm sau cửa không đè lên vật nào', () => {
    expect(clearOf(PLAYER_START.x, PLAYER_START.z, collidersClosed)).toBe(true);
    expect(clearOf(INSIDE_DOOR.x, INSIDE_DOOR.z, collidersOpen)).toBe(true);
  });

  it('cửa đóng: đi thẳng từ sân không vào được phòng', () => {
    const p = walk(pose(PLAYER_START.x, PLAYER_START.z), 8, 60, collidersClosed);
    expect(p.z).toBeGreaterThan(DOOR.z);
  });

  it('cửa mở: đi thẳng từ sân vào tới giữa phòng', () => {
    const p = walk(pose(PLAYER_START.x, PLAYER_START.z), 6, 60, collidersOpen);
    expect(p.z).toBeLessThan(1);
  });

  it('cửa đóng: đi mãi theo 32 hướng trong phòng, ở 10 và 144 FPS, không ra ngoài', () => {
    for (const fps of [10, 144]) {
      for (let i = 0; i < 32; i++) {
        const p = walk(pose(INSIDE_DOOR.x, INSIDE_DOOR.z, (i / 32) * Math.PI * 2), 12, fps, collidersClosed, { ...forward, moveX: Math.sin(i) });
        expect(p.x).toBeGreaterThan(room.minX);
        expect(p.x).toBeLessThan(room.maxX);
        expect(p.z).toBeGreaterThan(room.minZ);
        expect(p.z).toBeLessThan(room.maxZ);
      }
    }
  });

  it('cửa mở: đi mãi theo 32 hướng từ sân hay từ phòng vẫn không ra khỏi phòng và sân', () => {
    for (const start of [PLAYER_START, INSIDE_DOOR]) {
      for (let i = 0; i < 32; i++) {
        const p = walk(pose(start.x, start.z, (i / 32) * Math.PI * 2), 15, 30, collidersOpen, { ...forward, moveX: Math.sin(i) });
        expect(p.x).toBeGreaterThan(allowed.minX);
        expect(p.x).toBeLessThan(allowed.maxX);
        expect(p.z).toBeGreaterThan(allowed.minZ);
        expect(p.z).toBeLessThan(allowed.maxZ);
      }
    }
  });

  it('sân không thông ra vườn sau phòng: đi dọc rào trước về phía -z bị chặn', () => {
    for (const side of [-1, 1]) {
      const p = walk(pose(side * 8, 7, 0), 10, 60, collidersOpen);
      expect(p.z).toBeGreaterThan(YARD.minZ);
    }
  });

  it('không đi xuyên qua bàn robotics', () => {
    const p = walk(pose(TABLE.x, TABLE.z + 2), 10, 60, collidersOpen);
    expect(p.z).toBeGreaterThanOrEqual(TABLE.z + TABLE.depth / 2 + PLAYER.radius - 1e-6);
  });
});

describe('fovForAspect', () => {
  it('màn ngang giữ 55°, màn dọc mở rộng nhưng không quá 82°', () => {
    expect(fovForAspect(16 / 9)).toBeCloseTo(55);
    expect(fovForAspect(1)).toBeGreaterThan(55);
    expect(fovForAspect(390 / 844)).toBe(82);
  });
});

describe('phòng Blender', () => {
  it('được dựng từ đúng layout và khuôn viên hiện tại (đổi thì chạy lại npm run room)', async () => {
    const { createHash } = await import('node:crypto');
    const meta = (await import('./room/room-meta.json')).default as { layoutHash?: string };
    const hash = createHash('sha1').update(sceneSignature()).digest('hex');
    expect(meta.layoutHash, 'room.glb cũ hơn layout.ts: chạy npm run room').toBe(hash);
  });
});
