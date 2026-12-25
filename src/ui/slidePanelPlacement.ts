import type { ScreenRect } from '../state/screenRect';

/** Mặt màn hình cao từ mức này thì nội dung đè đúng lên mặt màn hình. */
const ROOMY_HEIGHT = 260;
/** Chừa phía dưới cho thanh nút slide (trên điện thoại dọc xuống hai dòng) và khung chat. */
const BOTTOM_RESERVE = 270;
/** Đỉnh thanh nút slide tính từ đáy (thanh đặt cách đáy 150px, cao khoảng 44px). */
const BAR_TOP_FROM_BOTTOM = 200;
/** Dưới màn hình còn ít hơn mức này thì không đặt bảng ở dưới (điện thoại xoay ngang). */
const MIN_BELOW = 80;
/** Ở dưới thì bảng cao ít nhất chừng này (đủ tiêu đề và một dòng tóm tắt), phần dài thì cuộn. */
const MIN_PANEL = 120;

export type SlidePanelPlacement =
  | { kind: 'cover'; left: number; top: number; width: number; height: number }
  | { kind: 'below'; left: number; right: number; top: number; maxHeight: number };

/**
 * Chỗ đặt bảng nội dung slide:
 * - màn hình máy đủ cao: đè đúng lên mặt màn hình 3D;
 * - điện thoại dọc: ngay dưới màn hình, cuộn nếu dài;
 * - điện thoại ngang (dưới không còn chỗ): đè lên mặt màn hình nhưng dừng trên thanh nút.
 */
export function slidePanelPlacement(rect: ScreenRect, viewportH: number): SlidePanelPlacement {
  const cover = { kind: 'cover', left: rect.left, top: rect.top, width: rect.width } as const;
  if (rect.height >= ROOMY_HEIGHT) return { ...cover, height: rect.height };

  const below = rect.top + rect.height + 8;
  const room = viewportH - below - BOTTOM_RESERVE;
  if (room >= MIN_BELOW) return { kind: 'below', left: 8, right: 8, top: below, maxHeight: Math.max(MIN_PANEL, room) };

  const barTop = viewportH - BAR_TOP_FROM_BOTTOM;
  return { ...cover, height: Math.max(80, Math.min(rect.height, barTop - 8 - rect.top)) };
}
