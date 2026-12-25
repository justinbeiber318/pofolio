import { GUIDE } from '../layout';
import type { Point } from './guide';

/**
 * Người xem tự đi sang màn hình trước khi xem robot (SKILL.md mục 5: `follow`). Hàm thuần, để test.
 * Store (followToScreen, stopFollow) tự kiểm tra Huy còn đang dẫn tới bàn robotics hay không.
 */
/** Người xem tới gần chỗ đứng xem màn hình hơn khoảng này thì Huy đi theo. Nhỏ hơn khoảng từ chỗ Huy đứng cạnh bàn tới đó. */
export const FOLLOW_NEAR = 2.0;
/** Đang đi theo mà người xem quay về gần bàn robotics hơn khoảng này thì Huy lại dẫn tới bàn. */
export const BACK_NEAR = 1.8;
/** Thôi đi theo khi người xem còn đứng ở màn hình: phải đi xa thêm chừng này mới đi theo lại, khỏi bật tắt liên tục. */
export const REARM = 0.8;

/** Có được đi theo lần nữa không (người xem đã rời khu màn hình kể từ lần đi theo trước). */
export type FollowWatch = { armed: boolean };
export const createFollowWatch = (): FollowWatch => ({ armed: true });

export type FollowChange = 'follow' | 'stop' | null;

const near = (a: Point, b: Point, radius: number): boolean => Math.hypot(a.x - b.x, a.z - b.z) < radius;

export function followChange(watch: FollowWatch, following: boolean, player: Point): FollowChange {
  if (!near(player, GUIDE.screen.look, FOLLOW_NEAR + REARM)) watch.armed = true;
  if (!following && watch.armed && near(player, GUIDE.screen.look, FOLLOW_NEAR)) {
    watch.armed = false;
    return 'follow';
  }
  if (following && near(player, GUIDE.robot.look, BACK_NEAR)) return 'stop';
  return null;
}
