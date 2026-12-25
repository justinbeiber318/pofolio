import { describe, expect, it } from 'vitest';
import { placeCards, type CardInput, type CardPlace, type Frame } from './skillCardLayout';

const frame: Frame = { width: 1280, height: 720, cardWidth: 200, margin: 8, top: 70, bottom: 200, gap: 14 };
// Sáu mảnh trải theo hai hàng như SLOTS_WIDE
const cards: CardInput[] = [
  { key: 'r.a', px: 320, py: 230, pr: 50, height: 76 },
  { key: 'r.b', px: 640, py: 195, pr: 55, height: 76 },
  { key: 'r.c', px: 960, py: 245, pr: 50, height: 76 },
  { key: 'r.d', px: 370, py: 400, pr: 50, height: 76 },
  { key: 'r.e', px: 665, py: 375, pr: 50, height: 76 },
  { key: 'r.f', px: 920, py: 410, pr: 50, height: 76 },
];

const right = (c: CardPlace) => c.left + frame.cardWidth;
const bottom = (c: CardPlace) => c.top + c.height;
const overlaps = (a: CardPlace, b: CardPlace) => a.left < right(b) && b.left < right(a) && a.top < bottom(b) && b.top < bottom(a);

describe('placeCards', () => {
  const placed = placeCards(cards, frame);

  it('bảng nằm gần mảnh của nó (không bị đẩy ra tận mép màn hình)', () => {
    for (const c of placed) {
      const cx = c.left + frame.cardWidth / 2;
      const cy = c.top + c.height / 2;
      expect(Math.hypot(cx - c.px, cy - c.py)).toBeLessThan(c.pr + 200);
    }
  });

  it('các bảng không đè nhau', () => {
    for (let i = 0; i < placed.length; i++) {
      for (let j = i + 1; j < placed.length; j++) {
        const a = placed[i];
        const b = placed[j];
        if (a && b) expect(overlaps(a, b), `${a.key} và ${b.key}`).toBe(false);
      }
    }
  });

  it('bảng không đè lên mảnh nào', () => {
    for (const c of placed) {
      for (const p of cards) {
        const nx = Math.min(right(c), Math.max(c.left, p.px));
        const ny = Math.min(bottom(c), Math.max(c.top, p.py));
        expect(Math.hypot(p.px - nx, p.py - ny), `${c.key} đè ${p.key}`).toBeGreaterThan(p.pr * 0.8);
      }
    }
  });

  it('so le: mảnh liền nhau theo chiều ngang thì bảng một trên một dưới khi còn chỗ', () => {
    const lone = placeCards(
      [
        { key: 'x.a', px: 300, py: 300, pr: 40, height: 70 },
        { key: 'x.b', px: 640, py: 300, pr: 40, height: 70 },
        { key: 'x.c', px: 980, py: 300, pr: 40, height: 70 },
      ],
      frame,
    );
    const [a, b, c] = lone;
    expect(a && a.top + a.height <= 300).toBe(true); // trên
    expect(b && b.top >= 300).toBe(true); // dưới
    expect(c && c.top + c.height <= 300).toBe(true); // trên
  });

  it('không lên hàng nút đầu màn hình, không xuống vùng nút Rã và khung chat', () => {
    for (const c of placed) {
      expect(c.top).toBeGreaterThanOrEqual(frame.top);
      expect(bottom(c)).toBeLessThanOrEqual(frame.height - frame.bottom + 1e-9);
      expect(c.left).toBeGreaterThanOrEqual(frame.margin);
      expect(right(c)).toBeLessThanOrEqual(frame.width - frame.margin + 1e-9);
    }
  });

  it('đường kẻ bắt đầu trên viền bảng', () => {
    for (const c of placed) {
      const onEdge = c.anchorX === c.left || c.anchorX === right(c) || c.anchorY === c.top || c.anchorY === bottom(c);
      expect(onEdge).toBe(true);
    }
  });

  it('bảng phía trên mảnh được đánh dấu để mở rộng lên trên', () => {
    for (const c of placed) expect(c.above).toBe(c.top + c.height <= c.py);
  });

  it('màn dọc: mảnh xếp cột giữa, bảng luân phiên phải trái, không đè nhau', () => {
    const phone: Frame = { width: 390, height: 844, cardWidth: 124, margin: 8, top: 108, bottom: 190, gap: 12, mode: 'sides' };
    const list: CardInput[] = Array.from({ length: 6 }, (_, i) => ({ key: `p.${i}`, px: 195 + (i % 2 ? 12 : -12), py: 170 + i * 76, pr: 30, height: 80 }));
    const placedPhone = placeCards(list, phone);
    placedPhone.forEach((c, i) => {
      if (i % 2 === 0) expect(c.left).toBeGreaterThan(c.px); // bên phải mảnh
      else expect(c.left + phone.cardWidth).toBeLessThan(c.px); // bên trái mảnh
    });
    for (let i = 0; i < placedPhone.length; i++) {
      for (let j = i + 1; j < placedPhone.length; j++) {
        const a = placedPhone[i];
        const b = placedPhone[j];
        if (!a || !b) continue;
        const hit = a.left < b.left + 124 && b.left < a.left + 124 && a.top < b.top + b.height && b.top < a.top + a.height;
        expect(hit, `${a.key} và ${b.key}`).toBe(false);
      }
    }
  });
});
