import { describe, expect, it } from 'vitest';
import { PerspectiveCamera } from 'three';
import { viewPose } from '../interaction/cameraViews';
import { layoutBurst, maxHomeDistance, poseBurst } from './burst';
import { webBurst } from './WebBurst';
import { WEB_BLOCK_IDS } from './webBlocks';

function screenCamera() {
  const cam = new PerspectiveCamera(55, 16 / 9, 0.1, 100);
  const pos = cam.position.clone();
  const look = cam.position.clone();
  viewPose('screen', 55, 16 / 9, pos, look);
  cam.position.copy(pos);
  cam.lookAt(look);
  cam.updateMatrixWorld();
  return cam;
}

describe('rã slide dự án', () => {
  const pieces = webBurst.pieces;

  it('lưới 9×5 ô và sáu khối biểu tượng chính', () => {
    expect(pieces.filter((p) => !p.slot)).toHaveLength(45);
    expect(pieces.filter((p) => p.slot)).toHaveLength(WEB_BLOCK_IDS.length);
  });

  it('khối biểu tượng giấu trong slide lúc chưa nổ, hiện ra khi nổ hết', () => {
    layoutBurst(pieces, screenCamera(), 1.4, 2.3);
    poseBurst(pieces, 0, 0, false);
    for (const p of pieces.filter((q) => q.hiddenAtHome)) expect(p.object.visible).toBe(false);
    poseBurst(pieces, 1, 0, false);
    for (const p of pieces.filter((q) => q.hiddenAtHome)) expect(p.object.visible).toBe(true);
  });

  it('hủy giữa chừng rồi về 0 thì mọi ô về đúng chỗ, slide liền lại', () => {
    layoutBurst(pieces, screenCamera(), 1.4, 2.3);
    for (const progress of [0.2, 0.5, 0.9]) {
      poseBurst(pieces, progress, 0.7, false);
      poseBurst(pieces, 0, 1.3, false);
      expect(maxHomeDistance(pieces)).toBeLessThan(1e-9);
    }
  });
});
