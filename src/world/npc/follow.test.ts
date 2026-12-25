import { describe, expect, it } from 'vitest';
import { GUIDE } from '../layout';
import { createFollowWatch, followChange, FOLLOW_NEAR } from './follow';

describe('followChange', () => {
  it('người xem tới gần màn hình thì đi theo', () => {
    expect(followChange(createFollowWatch(), false, { x: GUIDE.screen.look.x - 0.5, z: GUIDE.screen.look.z + 0.5 })).toBe('follow');
  });

  it('đứng cạnh Huy ở bàn robotics không tính là sang màn hình', () => {
    const stop = GUIDE.robot.path[GUIDE.robot.path.length - 1];
    expect(stop).toBeDefined();
    if (!stop) return;
    expect(Math.hypot(stop.x - GUIDE.screen.look.x, stop.z - GUIDE.screen.look.z)).toBeGreaterThan(FOLLOW_NEAR + 0.3);
    expect(followChange(createFollowWatch(), false, stop)).toBeNull();
    expect(followChange(createFollowWatch(), false, GUIDE.start)).toBeNull();
  });

  it('đang đi theo mà quay về bàn robotics thì thôi; còn ở màn hình thì vẫn đi theo', () => {
    expect(followChange(createFollowWatch(), true, GUIDE.robot.look)).toBe('stop');
    expect(followChange(createFollowWatch(), true, GUIDE.screen.look)).toBeNull();
  });

  it('thôi đi theo khi người xem còn ở màn hình: phải rời khu màn hình rồi quay lại mới đi theo lần nữa', () => {
    const watch = createFollowWatch();
    const atScreen = { x: GUIDE.screen.look.x, z: GUIDE.screen.look.z };
    expect(followChange(watch, false, atScreen)).toBe('follow');
    // Rời màn hình, Huy thôi đi theo, người xem vẫn đứng đó
    expect(followChange(watch, false, atScreen)).toBeNull();
    expect(followChange(watch, false, { x: GUIDE.screen.look.x - 3.5, z: GUIDE.screen.look.z + 1 })).toBeNull();
    expect(followChange(watch, false, atScreen)).toBe('follow');
  });
});
