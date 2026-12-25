import { DOOR, ROOM, type Block } from './dimensions';

/**
 * Khuôn viên trường quanh phòng lab. Sân trước cửa đi lại được, có hàng rào cây bao quanh.
 * Sân chơi, dãy nhà, vườn bên trái phòng chỉ để nhìn (Blender dựng ở blender/lab_scenery.py).
 * Trường chung chung, không phải trường thật nào.
 */
const W = ROOM.width / 2;
const D = ROOM.depth / 2;
const T = ROOM.wall;

/** Vùng sân đi lại được (bên trong hàng rào). */
export const YARD = { minX: -10, maxX: 10, minZ: D + T / 2, maxZ: 17 } as const;
const HEDGE = { width: 0.5, height: 0.7 } as const;

export const TREE = { x: -5.5, z: 12.5 } as const;
export const STUDY_MAT = { x: -4.2, z: 13.8, width: 2.2, depth: 1.6 } as const;
/** Ghế đá đặt dọc theo trục z, người ngồi quay mặt về lối đi (-x). */
export const BENCHES = [
  { x: 6.2, z: 9.2 },
  { x: 6.2, z: 14.2 },
] as const;
export const BENCH = { width: 0.5, height: 0.45, length: 1.6 } as const;

/** Mốc của cảnh xa, dùng chung cho Blender (đồ chơi tĩnh) và học sinh (chuyển động). */
export const SCENERY = {
  swings: { x: -7, z: 22, pivotY: 2.3, rope: 1.7, seats: [-7.55, -6.45] },
  slide: { x: -2, z: 23.5 },
  seesaw: { x: 3.5, z: 21.5, pivotY: 0.45, half: 1.5 },
  chase: { x: 0, z: 26.5, radius: 2.3 },
  field: { z: 33, kickers: [-3.5, 3.5], goals: [-10, 10] },
  hoop: { x: 9.5, z: 25 },
  gardenPath: { x: -11, z0: -4, z1: 3.5 },
} as const;

const yardWidth = YARD.maxX - YARD.minX;
const yardDepth = YARD.maxZ - YARD.minZ;
const frontHedge = YARD.maxX - (W + T / 2);

export const campusBlocks: readonly Block[] = [
  {
    id: 'yard_ground',
    size: [yardWidth + HEDGE.width * 2, 0.2, yardDepth + HEDGE.width],
    position: [0, -0.1, YARD.minZ + (yardDepth + HEDGE.width) / 2],
    color: 'grey',
    collide: false,
  },
  {
    id: 'hedge_back',
    size: [yardWidth + HEDGE.width * 2, HEDGE.height, HEDGE.width],
    position: [0, HEDGE.height / 2, YARD.maxZ + HEDGE.width / 2],
    color: 'greyDark',
    collide: true,
  },
  ...[-1, 1].map((side): Block => ({
    id: `hedge_${side < 0 ? 'left' : 'right'}`,
    size: [HEDGE.width, HEDGE.height, yardDepth + HEDGE.width],
    position: [side * (YARD.maxX + HEDGE.width / 2), HEDGE.height / 2, YARD.minZ + (yardDepth + HEDGE.width) / 2],
    color: 'greyDark',
    collide: true,
  })),
  // Hai đoạn rào nối góc phòng với rào bên, chặn lối ra vườn sau phòng
  ...[-1, 1].map((side): Block => ({
    id: `hedge_front_${side < 0 ? 'left' : 'right'}`,
    size: [frontHedge, HEDGE.height, HEDGE.width],
    position: [side * (W + T / 2 + frontHedge / 2), HEDGE.height / 2, YARD.minZ + HEDGE.width / 2],
    color: 'greyDark',
    collide: true,
  })),
  { id: 'tree_big', size: [0.6, 3.2, 0.6], position: [TREE.x, 1.6, TREE.z], color: 'greyDark', collide: true },
  { id: 'tree_small_a', size: [0.35, 2.2, 0.35], position: [9.0, 1.1, 16.2], color: 'greyDark', collide: true },
  { id: 'tree_small_b', size: [0.35, 2.2, 0.35], position: [-8.8, 1.1, 7.0], color: 'greyDark', collide: true },
  ...BENCHES.map(
    (bench, i): Block => ({
      id: `bench_${i}`,
      size: [BENCH.width, BENCH.height, BENCH.length],
      position: [bench.x, BENCH.height / 2, bench.z],
      color: 'grey',
      collide: true,
    }),
  ),
  { id: 'study_mat', size: [STUDY_MAT.width, 0.02, STUDY_MAT.depth], position: [STUDY_MAT.x, 0.01, STUDY_MAT.z], color: 'grey', collide: false },
  { id: 'lamp_post_a', size: [0.14, 3.2, 0.14], position: [2.2, 1.6, 12.6], color: 'greyDark', collide: true },
  { id: 'lamp_post_b', size: [0.14, 3.2, 0.14], position: [-2.0, 1.6, 14.6], color: 'greyDark', collide: true },
  ...[-1, 1].map((side): Block => ({
    id: `patio_plant_${side < 0 ? 'left' : 'right'}`,
    size: [0.64, 1.3, 0.64],
    position: [side * 2.6, 0.65, D + 1],
    color: 'grey',
    collide: true,
  })),
];

/** Khối gắn trên mặt tiền phòng (khung cửa, biển hiệu). */
export const facadeBlocks: readonly Block[] = [
  { id: 'door_frame_top', size: [DOOR.width + 0.28, 0.14, 0.34], position: [0, DOOR.height + 0.07, D], color: 'grey', collide: false },
  ...[-1, 1].map((side): Block => ({
    id: `door_frame_${side < 0 ? 'left' : 'right'}`,
    size: [0.14, DOOR.height + 0.14, 0.34],
    position: [side * (DOOR.width / 2 + 0.07), (DOOR.height + 0.14) / 2, D],
    color: 'grey',
    collide: false,
  })),
  { id: 'sign_board', size: [2.9, 0.72, 0.1], position: [0, 3.33, D + T / 2 + 0.06], color: 'greyDark', collide: false },
];
