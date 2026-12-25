import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { robots } from '../../content/robots';
import { ROBOT_ORDER } from '../../state/experience';
import { ROBOT_SPOTS } from '../layout';
import { layoutBurst, maxHomeDistance, poseBurst, seeded } from './burst';
import { buildRobotRig } from './robotPieces';

function viewCamera(aspect = 16 / 9) {
  const cam = new PerspectiveCamera(55, aspect, 0.1, 100);
  cam.position.set(-2.6, 2.3, 1.6);
  cam.lookAt(-2.6, 0.9, -1.2);
  cam.updateMatrixWorld();
  return cam;
}

describe('robotPieces', () => {
  it('thứ tự rã khớp đúng ba chỗ trên bàn', () => {
    expect([...ROBOT_ORDER].sort()).toEqual(ROBOT_SPOTS.map((s) => s.id).sort());
  });

  for (const id of ROBOT_ORDER) {
    it(`${id}: đúng sáu mảnh chính, khớp sáu mảnh có kỹ năng trong content/robots.ts`, () => {
      const rig = buildRobotRig(id);
      expect(rig.mainNames).toHaveLength(6);
      const content = robots.find((r) => r.id === id);
      expect(content).toBeDefined();
      expect([...rig.mainNames].sort()).toEqual((content?.pieces ?? []).map((p) => p.id).sort());
      expect(rig.pieces.length).toBeGreaterThan(6);
    });
  }
});

describe('burst', () => {
  it('progress 0 thì mọi mảnh ở đúng chỗ cũ, progress 1 thì ở đích', () => {
    const rig = buildRobotRig('brick_rover');
    layoutBurst(rig.pieces, viewCamera(), 1.35, 1.75);
    poseBurst(rig.pieces, 1, 0, false);
    for (const p of rig.pieces) expect(p.object.position.distanceTo(p.target.position)).toBeLessThan(1e-6);
    poseBurst(rig.pieces, 0, 0, false);
    expect(maxHomeDistance(rig.pieces)).toBeLessThan(1e-9);
  });

  it('hủy giữa chừng (rung, đang bay) rồi về 0 thì ráp đúng chỗ cũ, cả hướng xoay', () => {
    const rig = buildRobotRig('sensor_car');
    layoutBurst(rig.pieces, viewCamera(), 1.35, 1.75);
    for (const progress of [0.1, 0.3, 0.55, 0.8]) {
      poseBurst(rig.pieces, progress, 1.234, false);
      expect(maxHomeDistance(rig.pieces)).toBeGreaterThan(0);
      poseBurst(rig.pieces, 0, 2.5, false);
      expect(maxHomeDistance(rig.pieces)).toBeLessThan(1e-9);
      for (const p of rig.pieces) expect(p.object.quaternion.angleTo(p.home.quaternion)).toBeLessThan(1e-6);
    }
  });

  it('sáu mảnh chính nằm trong khung hình và cao hơn vùng khung chat (v > -0.5)', () => {
    for (const aspect of [16 / 9, 390 / 844]) {
      const cam = viewCamera(aspect);
      const rig = buildRobotRig('leg_bot');
      layoutBurst(rig.pieces, cam, 1.35, 1.75);
      const ndc = new Vector3();
      for (const p of rig.pieces.filter((piece) => piece.slot)) {
        ndc.copy(p.target.position).project(cam);
        expect(Math.abs(ndc.x)).toBeLessThan(1);
        expect(ndc.y).toBeGreaterThan(-0.5);
        expect(ndc.y).toBeLessThan(1);
      }
    }
  });

  it('cùng hạt giống thì cùng bố cục', () => {
    const a = seeded(7);
    const b = seeded(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});
