import { describe, expect, it } from 'vitest';
import { slidePanelPlacement } from './slidePanelPlacement';

describe('slidePanelPlacement', () => {
  it('màn hình máy đủ cao: đè đúng lên mặt màn hình', () => {
    const rect = { left: 300, top: 68, width: 680, height: 382 };
    expect(slidePanelPlacement(rect, 720)).toEqual({ kind: 'cover', ...rect });
  });

  it('điện thoại dọc: đặt ngay dưới màn hình, không chạm vùng thanh nút và khung chat', () => {
    const p = slidePanelPlacement({ left: 33, top: 268, width: 324, height: 197 }, 844);
    expect(p.kind).toBe('below');
    if (p.kind !== 'below') return;
    expect(p.top).toBe(268 + 197 + 8);
    expect(p.top + p.maxHeight).toBeLessThanOrEqual(844 - 250);
  });

  it('điện thoại ngang: dưới không còn chỗ thì đè lên màn hình và dừng trên thanh nút', () => {
    const rect = { left: 238, top: 37, width: 368, height: 208 };
    const p = slidePanelPlacement(rect, 390);
    expect(p.kind).toBe('cover');
    if (p.kind !== 'cover') return;
    expect(p.top).toBe(rect.top);
    expect(p.top + p.height).toBeLessThanOrEqual(390 - 200);
    expect(p.height).toBeGreaterThanOrEqual(80);
  });
});
