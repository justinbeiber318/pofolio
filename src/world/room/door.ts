import type { Object3D } from 'three';

/** Thời gian mở cửa, giây. */
export const DOOR_DURATION = 1.1;
/** Mở quá mức này thì coi là đã mở để đi qua. */
export const DOOR_PASSABLE = 0.85;

/** Tiến độ mở cửa 0..1, sửa thẳng mỗi khung hình (không qua React). */
export const doorState = { progress: 0 };

const smooth = (x: number) => x * x * (3 - 2 * x);

/** Một bước của cửa. `reduced`: người xem muốn giảm chuyển động thì mở ngay. */
export function stepDoor(progress: number, open: boolean, delta: number, reduced: boolean): number {
  const target = open ? 1 : 0;
  if (reduced) return target;
  const step = Math.min(Math.max(delta, 0), 0.05) / DOOR_DURATION;
  return open ? Math.min(target, progress + step) : Math.max(target, progress - step);
}

/** Góc xoay cánh trái (radian). Cánh phải xoay ngược dấu. Mở vào trong phòng. */
export function doorAngle(progress: number): number {
  return smooth(Math.min(1, Math.max(0, progress))) * (Math.PI / 2);
}

const leaves = new WeakMap<Object3D, [Object3D | undefined, Object3D | undefined]>();

/** Xoay hai cánh cửa trong mô hình phòng. Tìm node một lần rồi nhớ lại. */
export function poseDoors(room: Object3D, progress: number): void {
  let found = leaves.get(room);
  if (!found) {
    found = [room.getObjectByName('door_left'), room.getObjectByName('door_right')];
    leaves.set(room, found);
  }
  const angle = doorAngle(progress);
  if (found[0]) found[0].rotation.y = angle;
  if (found[1]) found[1].rotation.y = -angle;
}

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
