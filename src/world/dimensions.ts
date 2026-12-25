import type { ColorName } from './theme';

/**
 * Một khối trong cảnh, đơn vị mét, toạ độ three.js. Gốc ở giữa sàn phòng,
 * -z là tường màn hình, +z là cửa và sân trường.
 * Hình vẽ (Blender và phòng khối xám) và hộp va chạm cùng đọc từ các khối này.
 */
export type Block = {
  id: string;
  size: readonly [number, number, number];
  position: readonly [number, number, number];
  color: ColorName;
  collide: boolean;
  castShadow?: boolean; // mặc định true
  /** Cánh cửa: chặn đường khi đóng, xoay mở ở M1.5. */
  door?: boolean;
};

export const ROOM = { width: 12, depth: 10, height: 3.8, wall: 0.2 } as const;
export const DOOR = { width: 2.3, height: 2.7, z: ROOM.depth / 2 } as const;
