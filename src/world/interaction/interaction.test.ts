import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { SCREEN, TABLE } from '../layout';
import { burstPose, fitDistance, viewPose } from './cameraViews';
import { findFocus } from './targets';

/** Yaw để nhìn từ (x, z) về (tx, tz). Yaw 0 là nhìn về -z. */
const yawToward = (x: number, z: number, tx: number, tz: number) => Math.atan2(-(tx - x), -(tz - z));

describe('findFocus', () => {
  it('đứng trước bàn robotics và nhìn vào thì chọn robot', () => {
    expect(findFocus(TABLE.x, TABLE.z + 2, yawToward(TABLE.x, TABLE.z + 2, TABLE.x, TABLE.z))).toBe('robot');
  });

  it('quay lưng lại hoặc đứng quá xa thì không chọn gì', () => {
    expect(findFocus(TABLE.x, TABLE.z + 2, yawToward(TABLE.x, TABLE.z + 2, TABLE.x, TABLE.z) + Math.PI)).toBeNull();
    expect(findFocus(TABLE.x, TABLE.z + 4.5, 0)).toBeNull();
  });

  it('nhìn màn hình lớn từ giữa phòng thì chọn màn hình', () => {
    expect(findFocus(SCREEN.x, 0, 0)).toBe('screen');
  });

  it('ở ngoài sân thì không chọn gì dù nhìn thẳng vào', () => {
    expect(findFocus(SCREEN.x, 6, 0)).toBeNull();
  });
});

describe('cameraViews', () => {
  it('khoảng cách đủ để thấy hết cả chiều ngang lẫn chiều dọc', () => {
    const d = fitDistance(4, 2, 55, 16 / 9);
    const tan = Math.tan((55 * Math.PI) / 360);
    expect(1 / d).toBeLessThanOrEqual(tan + 1e-9);
    expect(2 / d).toBeLessThanOrEqual(tan * (16 / 9) + 1e-9);
  });

  it('màn hình dọc thì lùi camera xa hơn để không cắt mất màn hình lớn', () => {
    const p = new Vector3();
    const t = new Vector3();
    viewPose('screen', 55, 16 / 9, p, t);
    const wide = p.z - t.z;
    viewPose('screen', 82, 390 / 844, p, t);
    expect(p.z - t.z).toBeGreaterThan(wide);
  });

  it('camera xem màn hình đứng trước màn hình, trong phòng', () => {
    const p = new Vector3();
    const t = new Vector3();
    viewPose('screen', 55, 16 / 9, p, t);
    expect(p.z).toBeGreaterThan(SCREEN.z);
    expect(p.z).toBeLessThan(5);
    expect(t.y).toBeLessThan(SCREEN.y); // nhìn thấp xuống để chừa chỗ khung chat
  });

  it('lúc rã camera ngẩng lên khoảng không phía trên bàn, vẫn ở trong phòng', () => {
    const p = new Vector3();
    const t = new Vector3();
    burstPose(p, t);
    expect(t.y).toBeGreaterThan(p.y); // nhìn lên
    expect(t.y).toBeGreaterThan(TABLE.height + 1);
    expect(p.y).toBeGreaterThan(TABLE.height); // camera cao hơn mặt bàn, không bị bàn che
    expect(p.y).toBeLessThan(3.8);
    expect(p.z).toBeLessThan(5);
  });
});
