import { describe, expect, it } from 'vitest';
import { Group, Object3D, Vector3 } from 'three';
import { DOOR } from '../layout';
import { DOOR_DURATION, doorAngle, poseDoors, stepDoor } from './door';

describe('door', () => {
  it('mở hết trong khoảng DOOR_DURATION giây, không vượt quá 1', () => {
    let p = 0;
    for (let i = 0; i < Math.ceil(DOOR_DURATION * 60) + 5; i++) p = stepDoor(p, true, 1 / 60, false);
    expect(p).toBe(1);
  });

  it('giảm chuyển động thì mở ngay', () => {
    expect(stepDoor(0, true, 1 / 60, true)).toBe(1);
  });

  it('khung hình dài (đổi tab) không làm cửa nhảy', () => {
    expect(stepDoor(0, true, 3, false)).toBeLessThan(0.1);
  });

  it('cánh trái mở vào trong phòng (về phía -z)', () => {
    const room = new Group();
    const left = new Object3D();
    left.name = 'door_left';
    left.position.set(-DOOR.width / 2, 0, DOOR.z);
    const tip = new Object3D();
    tip.position.set(DOOR.width / 2, 0, 0); // mép tự do của cánh trái
    left.add(tip);
    room.add(left);

    poseDoors(room, 1);
    room.updateMatrixWorld(true);
    const world = tip.getWorldPosition(new Vector3());
    expect(world.z).toBeCloseTo(DOOR.z - DOOR.width / 2);
    expect(world.x).toBeCloseTo(-DOOR.width / 2);
    expect(doorAngle(0)).toBe(0);
  });
});
