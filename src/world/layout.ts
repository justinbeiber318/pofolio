import { BENCH, BENCHES, campusBlocks, facadeBlocks, SCENERY, STUDY_MAT, TREE, YARD } from './campusLayout';
import { DOOR, ROOM, type Block } from './dimensions';
import type { Box } from './player/collision';

/**
 * Vị trí mọi khối trong phòng, đơn vị mét. Hình vẽ và hộp va chạm cùng đọc từ đây
 * nên luôn khớp nhau. Gốc toạ độ ở giữa sàn, -z là tường màn hình, +z là cửa.
 * Sân trường và cảnh xa nằm ở campusLayout.ts.
 */
export type { Block };
export { DOOR, ROOM, YARD };

const W = ROOM.width / 2; // 6
const D = ROOM.depth / 2; // 5
const H = ROOM.height;
const T = ROOM.wall;

export const TABLE = { x: -2.6, z: -1.2, width: 3.1, depth: 1.35, height: 0.85 } as const;
/** Ba bệ trưng bày robot trên bàn robotics. Robot đứng trên mặt bệ, quay mặt về phía người xem (+z). */
export const PLATE = { radius: 0.34, height: 0.045 } as const;
export const ROBOT_SPOTS = [
  { id: 'sensor_car', x: TABLE.x - 1.0, z: TABLE.z + 0.08, yaw: 0.45 },
  { id: 'brick_rover', x: TABLE.x, z: TABLE.z + 0.05, yaw: 0 },
  { id: 'leg_bot', x: TABLE.x + 1.0, z: TABLE.z + 0.08, yaw: -0.45 },
] as const;
export type RobotId = (typeof ROBOT_SPOTS)[number]['id'];

export const SCREEN = { x: 2, y: 2.05, z: -D + T / 2 + 0.06, width: 4.4, height: 2.475 } as const;

/**
 * Thảm tròn giữa phòng, dịch về phía cửa: trên điện thoại dọc camera xem màn hình lùi tới z≈1.8,
 * thảm ở xa hơn thì mép thảm lọt vào góc dưới khung hình (Huy báo 24/12/2026).
 */
export const RUG = { x: 0.3, z: 2.3, radius: 1.6, inner: 1.3 } as const;

/** Chỗ đứng lúc bắt đầu: ngoài sân, nhìn vào cửa. */
export const PLAYER_START = { x: 0, z: 10.5, yaw: 0, pitch: 0.06 } as const;
/** Một điểm ngay sau cửa, trong phòng. */
export const INSIDE_DOOR = { x: 0, z: 3.6 } as const;

/**
 * Đường NPC Huy đi (SKILL.md mục 5: đi theo điểm định sẵn, chưa cần tìm đường).
 * Chỗ đứng cạnh bàn robotics và cạnh màn hình nằm ngoài khung hình lúc xem để không che vật.
 * `look` là chỗ người xem nên tới (mũi tên trên sàn chỉ về đó).
 */
export const GUIDE = {
  start: { x: 0.9, z: 3.3 },
  robot: { path: [{ x: -0.35, z: -0.7 }], look: { x: TABLE.x, z: TABLE.z + TABLE.depth / 2 + 0.8 } },
  screen: {
    // Đứng bên phải màn hình (bên trái lọt vào khung xem màn hình trên điện thoại xoay ngang).
    // Đi vòng phía sau chỗ camera đứng xem màn hình để không băng ngang trước màn hình, tránh chồng thùng ở góc phải.
    path: [
      { x: 1.0, z: 0.2 },
      { x: 4.0, z: 0.2 },
      { x: 5.0, z: -2.0 },
    ],
    look: { x: SCREEN.x, z: -1.6 },
  },
} as const;

const frontWallWidth = W + T / 2 - DOOR.width / 2;

const structure: Block[] = [
  { id: 'floor', size: [ROOM.width + T * 2, 0.2, ROOM.depth + T * 2], position: [0, -0.1, 0], color: 'greyDark', collide: false },
  { id: 'ceiling', size: [ROOM.width + T * 2, 0.12, ROOM.depth + T * 2], position: [0, H + 0.06, 0], color: 'greyLight', collide: false, castShadow: false },
  { id: 'wall_back', size: [ROOM.width + T * 2, H, T], position: [0, H / 2, -D], color: 'greyLight', collide: true },
  { id: 'wall_right', size: [T, H, ROOM.depth + T * 2], position: [W, H / 2, 0], color: 'greyLight', collide: true },
  // Tường trái có cửa sổ: phần dưới, dải trên và các trụ giữa cửa sổ
  { id: 'wall_left_low', size: [T, 1.1, ROOM.depth + T * 2], position: [-W, 0.55, 0], color: 'greyLight', collide: true },
  { id: 'wall_left_top', size: [T, 0.6, ROOM.depth + T * 2], position: [-W, H - 0.3, 0], color: 'greyLight', collide: false },
  ...[-D, -1.7, 1.7, D].map((z, i): Block => ({
    id: `window_pillar_${i}`,
    size: [T, H - 1.7, 0.5],
    position: [-W, 1.1 + (H - 1.7) / 2, z],
    color: 'greyLight',
    collide: false,
  })),
  // Tường trước, chừa lỗ cửa ở giữa
  ...[-1, 1].map((side): Block => ({
    id: `wall_front_${side < 0 ? 'left' : 'right'}`,
    size: [frontWallWidth, H, T],
    position: [side * (DOOR.width / 2 + frontWallWidth / 2), H / 2, D],
    color: 'greyLight',
    collide: true,
  })),
  { id: 'door_lintel', size: [DOOR.width, H - DOOR.height, T], position: [0, DOOR.height + (H - DOOR.height) / 2, D], color: 'greyLight', collide: false },
  // Hai cánh cửa lúc đóng. Mở thì xoay vào trong quanh bản lề ở hai mép.
  ...[-1, 1].map((side): Block => ({
    id: `door_${side < 0 ? 'left' : 'right'}`,
    size: [DOOR.width / 2, DOOR.height, 0.1],
    position: [side * (DOOR.width / 4), DOOR.height / 2, D],
    color: 'grey',
    collide: true,
    door: true,
  })),
];

const legX = TABLE.width / 2 - 0.2;
const legZ = TABLE.depth / 2 - 0.17;
const roboticsTable: Block[] = [
  { id: 'table_top', size: [TABLE.width, 0.12, TABLE.depth], position: [TABLE.x, TABLE.height - 0.06, TABLE.z], color: 'grey', collide: true },
  { id: 'table_apron', size: [TABLE.width - 0.2, 0.12, TABLE.depth - 0.2], position: [TABLE.x, TABLE.height - 0.18, TABLE.z], color: 'greyDark', collide: false },
  ...[
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ].map(([sx = 0, sz = 0], i): Block => ({
    id: `table_leg_${i}`,
    size: [0.13, TABLE.height - 0.12, 0.13],
    position: [TABLE.x + sx * legX, (TABLE.height - 0.12) / 2, TABLE.z + sz * legZ],
    color: 'greyDark',
    collide: false,
  })),
];

const bigScreen: Block[] = [
  { id: 'screen_frame', size: [SCREEN.width + 0.3, SCREEN.height + 0.3, 0.12], position: [SCREEN.x, SCREEN.y, -D + T / 2 + 0.06], color: 'greyDark', collide: false },
  { id: 'screen_surface', size: [SCREEN.width, SCREEN.height, 0.02], position: [SCREEN.x, SCREEN.y, SCREEN.z + 0.07], color: 'ink', collide: false, castShadow: false },
  { id: 'screen_console', size: [SCREEN.width + 0.5, 0.16, 0.4], position: [SCREEN.x, 0.7, -D + T / 2 + 0.2], color: 'grey', collide: true },
  ...[-1, 1].map((side): Block => ({
    id: `screen_console_leg_${side < 0 ? 'left' : 'right'}`,
    size: [0.16, 0.62, 0.3],
    position: [SCREEN.x + side * 1.9, 0.31, -D + T / 2 + 0.2],
    color: 'greyDark',
    collide: false,
  })),
];

const props: Block[] = [
  { id: 'pegboard', size: [3.2, 1.5, 0.08], position: [-3, 2.15, -D + T / 2 + 0.04], color: 'grey', collide: false },
  { id: 'wall_shelf', size: [3.2, 0.08, 0.45], position: [-3, 1.15, -D + T / 2 + 0.225], color: 'greyDark', collide: true },
  { id: 'box_stack', size: [0.8, 1.8, 0.6], position: [W - T / 2 - 0.5, 0.9, -0.9], color: 'grey', collide: true },
  { id: 'plant', size: [0.64, 1.3, 0.64], position: [-W + T / 2 + 0.7, 0.65, -D + T / 2 + 0.7], color: 'grey', collide: true },
  // M6.1: đồ đạc chung chung của phòng lab, không gắn với kỹ năng, dự án hay thành tích nào.
  // Tủ thấp dưới hai tranh tường phải, mặt tủ quay vào phòng (-x)
  { id: 'cabinet_right', size: [0.55, 0.9, 2.8], position: [W - T / 2 - 0.275, 0.45, 2.45], color: 'grey', collide: true },
  // Kệ sách sát tường trước, bên trái cửa (cánh cửa mở vào chiếm |x| < 1.25)
  { id: 'bookcase_front', size: [1.8, 1.9, 0.42], position: [-3.4, 0.95, D - T / 2 - 0.21], color: 'grey', collide: true },
  // Móc treo áo blouse bên phải cửa
  { id: 'coat_rack', size: [1.1, 1.7, 0.3], position: [2.4, 0.85, D - T / 2 - 0.15], color: 'grey', collide: true },
  // Hai ghế đẩu phía sau bàn robotics, khuất sau mặt bàn khi xem robot
  ...[-3.5, -1.8].map((x, i): Block => ({ id: `stool_${i}`, size: [0.42, 0.62, 0.42], position: [x, 0.31, -2.8], color: 'grey', collide: true })),
];

export const blocks: readonly Block[] = [...structure, ...roboticsTable, ...bigScreen, ...props, ...facadeBlocks, ...campusBlocks];

export function collidersFrom(list: readonly Block[]): Box[] {
  return list
    .filter((block) => block.collide)
    .map(({ size: [w, , d], position: [x, , z] }) => ({
      minX: x - w / 2,
      maxX: x + w / 2,
      minZ: z - d / 2,
      maxZ: z + d / 2,
    }));
}

/** Cửa đóng: cả hai cánh chặn lối vào. */
export const collidersClosed: readonly Box[] = collidersFrom(blocks);

/** Cửa mở: hai cánh nằm dọc theo mép cửa, quay vào trong phòng. */
const openDoorPanels: Box[] = [-1, 1].map((side) => ({
  minX: side * (DOOR.width / 2) - 0.05,
  maxX: side * (DOOR.width / 2) + 0.05,
  minZ: D - DOOR.width / 2,
  maxZ: D,
}));
export const collidersOpen: readonly Box[] = [...collidersFrom(blocks.filter((b) => !b.door)), ...openDoorPanels];

/**
 * Dấu của mọi thứ phòng Blender dựng theo (khối và mốc khuôn viên).
 * npm run room ghi dấu này vào room-meta.json; test so lại để biết mô hình có cũ không.
 */
export function sceneSignature(): string {
  return JSON.stringify({ blocks, yard: YARD, tree: TREE, mat: STUDY_MAT, benches: BENCHES, bench: BENCH, scenery: SCENERY, robots: ROBOT_SPOTS, plate: PLATE, rug: RUG });
}
