import { BENCHES, SCENERY, STUDY_MAT } from '../campusLayout';
import type { Point } from './studentMotion';

/**
 * Học sinh trong khuôn viên: ai ở đâu, đang làm gì. Chỉ là nhân vật nền, không nói, không có chữ.
 * Đồng phục: áo trắng, quần xanh. Màu da, tóc, cặp đổi theo từng em.
 */
export type Look = { skin: string; hair: string; pants: string; bag?: string; book?: string; scale: number };

export type Behavior =
  | { kind: 'study'; x: number; z: number; yaw: number; phase: number }
  | { kind: 'bench'; x: number; z: number; yaw: number; turn: number; gesture: boolean }
  | { kind: 'walk'; route: RouteName; lateral: number; lag: number }
  | { kind: 'swing'; seat: 0 | 1 }
  | { kind: 'seesaw'; end: -1 | 1 }
  | { kind: 'chase'; phase: number }
  | { kind: 'kick'; side: 0 | 1 };

export type Student = { id: string; look: Look; behavior: Behavior };

export type RouteName = 'yardRight' | 'yardLeft' | 'garden';
export const ROUTES: Record<RouteName, { points: readonly Point[]; speed: number; ground: number; inYard: boolean }> = {
  // Vòng sân bên phải, đi qua sau hai ghế đá. Không đi qua giữa chỗ đứng ban đầu và cửa.
  yardRight: {
    points: [
      { x: 3.0, z: 7.0 },
      { x: 3.0, z: 15.6 },
      { x: 7.8, z: 15.6 },
      { x: 7.8, z: 7.0 },
    ],
    speed: 0.9,
    ground: 0,
    inYard: true,
  },
  // Vòng sân bên trái, vòng qua sau gốc cây
  yardLeft: {
    points: [
      { x: -3.0, z: 7.0 },
      { x: -3.0, z: 16.0 },
      { x: -8.5, z: 16.0 },
      { x: -8.5, z: 9.0 },
      { x: -4.5, z: 7.2 },
    ],
    speed: 1.1,
    ground: 0,
    inYard: true,
  },
  // Lối trong vườn, nhìn thấy qua cửa sổ phòng lab
  garden: {
    points: [
      { x: SCENERY.gardenPath.x, z: SCENERY.gardenPath.z0 },
      { x: SCENERY.gardenPath.x, z: SCENERY.gardenPath.z1 },
    ],
    speed: 0.8,
    ground: -0.06,
    inYard: false,
  },
};

/** Mặt đất ở sân chơi và sân bóng (thấp hơn sân trường một chút). */
export const GROUND = { playground: -0.015, field: -0.035 } as const;

const SKIN = ['#f3c9a0', '#e8b48a', '#d9a074'] as const;
const HAIR = ['#2b2024', '#3b2630', '#1d1a1a', '#4a3226'] as const;
const NAVY = '#2b3a67';
const BLUE = '#34495e';

const look = (i: number, extra: Partial<Look> = {}): Look => ({
  skin: SKIN[i % SKIN.length] ?? SKIN[0],
  hair: HAIR[(i * 3) % HAIR.length] ?? HAIR[0],
  pants: i % 3 === 0 ? BLUE : NAVY,
  scale: 0.94 + ((i * 7) % 5) * 0.03,
  ...extra,
});

/** Quay mặt về một điểm. */
const face = (x: number, z: number, tx: number, tz: number) => Math.atan2(tx - x, tz - z);

const mat = STUDY_MAT;
const studySpots: readonly [number, number][] = [
  [mat.x - 0.6, mat.z - 0.45],
  [mat.x + 0.6, mat.z - 0.4],
  [mat.x, mat.z + 0.5],
];
const [benchA, benchB] = BENCHES;
const benchX = (benchA?.x ?? 6.2) - 0.05;

export const STUDENTS: readonly Student[] = [
  // Ba bạn ngồi học dưới gốc cây, quay vào nhau
  ...studySpots.map(([x, z], i): Student => ({
    id: `study_${i}`,
    look: look(i, { book: ['#ff7b54', '#2a9d8f', '#ffc94d'][i] }),
    behavior: { kind: 'study', x, z, yaw: face(x, z, mat.x, mat.z), phase: i * 2.1 },
  })),
  // Một bạn đọc sách trên ghế đá, hai bạn ngồi nói chuyện ở ghế kia
  { id: 'bench_reader', look: look(3, { book: '#1c5f63' }), behavior: { kind: 'bench', x: benchX, z: benchA?.z ?? 9.2, yaw: -Math.PI / 2, turn: 0, gesture: false } },
  { id: 'bench_chat_a', look: look(4), behavior: { kind: 'bench', x: benchX, z: (benchB?.z ?? 14.2) - 0.4, yaw: -Math.PI / 2, turn: -0.6, gesture: true } },
  { id: 'bench_chat_b', look: look(5), behavior: { kind: 'bench', x: benchX, z: (benchB?.z ?? 14.2) + 0.4, yaw: -Math.PI / 2, turn: 0.6, gesture: false } },
  // Đi dạo trong sân
  { id: 'walk_r0', look: look(6), behavior: { kind: 'walk', route: 'yardRight', lateral: -0.32, lag: 0 } },
  { id: 'walk_r1', look: look(7), behavior: { kind: 'walk', route: 'yardRight', lateral: 0.32, lag: 0 } },
  { id: 'walk_l0', look: look(8, { bag: '#ff7b54' }), behavior: { kind: 'walk', route: 'yardLeft', lateral: 0, lag: 0 } },
  // Đi dạo trong vườn
  { id: 'garden_0', look: look(9, { bag: '#2a9d8f' }), behavior: { kind: 'walk', route: 'garden', lateral: -0.3, lag: 0 } },
  { id: 'garden_1', look: look(10), behavior: { kind: 'walk', route: 'garden', lateral: 0.3, lag: 0 } },
  // Sân chơi
  { id: 'swing_0', look: look(11), behavior: { kind: 'swing', seat: 0 } },
  { id: 'swing_1', look: look(12), behavior: { kind: 'swing', seat: 1 } },
  { id: 'seesaw_0', look: look(13), behavior: { kind: 'seesaw', end: -1 } },
  { id: 'seesaw_1', look: look(14), behavior: { kind: 'seesaw', end: 1 } },
  { id: 'chase_0', look: look(15), behavior: { kind: 'chase', phase: 0 } },
  { id: 'chase_1', look: look(16), behavior: { kind: 'chase', phase: 2.1 } },
  { id: 'chase_2', look: look(17), behavior: { kind: 'chase', phase: 4.2 } },
  { id: 'kick_0', look: look(18), behavior: { kind: 'kick', side: 0 } },
  { id: 'kick_1', look: look(19), behavior: { kind: 'kick', side: 1 } },
];

/** Học sinh trong sân đi lại được thì người xem không đi xuyên qua. */
export const isInYard = (s: Student): boolean =>
  s.behavior.kind === 'study' || (s.behavior.kind === 'walk' && ROUTES[s.behavior.route].inYard);

