/**
 * Đặt bảng kỹ năng ngay cạnh mảnh của nó, so le trên dưới (logic thuần, có test).
 * Mảnh thứ nhất (tính từ trái) ưu tiên bảng phía trên, mảnh kế ưu tiên phía dưới, cứ thế xen kẽ,
 * kèm lệch nhẹ ngẫu nhiên cố định theo tên mảnh. Mỗi bảng thử tám hướng quanh mảnh,
 * chọn hướng đầu tiên không đè bảng khác, không đè mảnh nào, không ra khỏi vùng cho phép.
 * Tính theo chiều cao lúc đóng, để mở một bảng thì các bảng khác không nhảy chỗ.
 */
export type CardInput = { key: string; px: number; py: number; pr: number; height: number };
export type CardPlace = CardInput & {
  left: number;
  top: number;
  anchorX: number;
  anchorY: number;
  /** Bảng nằm phía trên mảnh: khi mở thì nở lên trên để không che mảnh. */
  above: boolean;
};
export type Frame = {
  width: number;
  height: number;
  cardWidth: number;
  margin: number;
  top: number;
  bottom: number;
  gap: number;
  /** 'stagger': so le trên dưới (màn ngang). 'sides': mảnh xếp cột giữa, bảng luân phiên phải trái (màn dọc). */
  mode?: 'stagger' | 'sides';
};

type Rect = { left: number; top: number; right: number; bottom: number };

const deg = (d: number) => (d * Math.PI) / 180;
// Ưu tiên trên (hoặc dưới) trước, rồi chéo, rồi ngang, cuối cùng mới phía ngược lại
const PREFER_UP = [-90, -55, -125, -20, -160, 20, 160, 55, 125, 90].map(deg);
const PREFER_DOWN = [90, 55, 125, 20, 160, -20, -160, -55, -125, -90].map(deg);
// Màn dọc: bảng đặt ngang bên phải (0) hoặc bên trái (180) mảnh, luân phiên theo thứ tự từ trên xuống
const SIDE_RIGHT = [0, 25, -25, 50, -50, 90, -90].map(deg);
const SIDE_LEFT = [180, 155, -155, 130, -130, 90, -90].map(deg);
const JITTER_PX = 16;

/** Lệch ngẫu nhiên nhưng cố định theo tên, để lần nào rã cũng ra cùng bố cục. */
function jitter(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return ((h >>> 0) / 4294967295) * 2 - 1;
}

function rectAround(item: CardInput, angle: number, w: number, gap: number): Rect {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const extent = (Math.abs(cos) * w) / 2 + (Math.abs(sin) * item.height) / 2;
  const reach = item.pr + gap + extent;
  const j = jitter(item.key) * JITTER_PX;
  const cx = item.px + cos * reach - sin * j;
  const cy = item.py + sin * reach + cos * j;
  return { left: cx - w / 2, top: cy - item.height / 2, right: cx + w / 2, bottom: cy + item.height / 2 };
}

function overlapArea(a: Rect, b: Rect, pad: number): number {
  const w = Math.min(a.right + pad, b.right + pad) - Math.max(a.left - pad, b.left - pad);
  const h = Math.min(a.bottom + pad, b.bottom + pad) - Math.max(a.top - pad, b.top - pad);
  return w > 0 && h > 0 ? w * h : 0;
}

function circleHit(r: Rect, cx: number, cy: number, radius: number): number {
  const nx = Math.min(r.right, Math.max(r.left, cx));
  const ny = Math.min(r.bottom, Math.max(r.top, cy));
  const d = Math.hypot(cx - nx, cy - ny);
  return d < radius ? radius - d : 0;
}

function clampInto(r: Rect, f: Frame): Rect {
  const w = r.right - r.left;
  const h = r.bottom - r.top;
  const left = Math.min(f.width - f.margin - w, Math.max(f.margin, r.left));
  const top = Math.min(f.height - f.bottom - h, Math.max(f.top, r.top));
  return { left, top, right: left + w, bottom: top + h };
}

export function placeCards(items: readonly CardInput[], frame: Frame): CardPlace[] {
  const w = frame.cardWidth;
  const sides = frame.mode === 'sides';
  // So le: xét từ trái sang phải. Màn dọc: xét từ trên xuống
  const order = [...items].sort((a, b) => (sides ? a.py - b.py : a.px - b.px));
  const placed: Rect[] = [];
  const out: CardPlace[] = [];

  order.forEach((item, index) => {
    const even = index % 2 === 0;
    const angles = sides ? (even ? SIDE_RIGHT : SIDE_LEFT) : even ? PREFER_UP : PREFER_DOWN;
    let best: Rect | null = null;
    let bestScore = Infinity;
    search: for (const extra of [0, 45, 100]) {
      for (const angle of angles) {
        // Chấm điểm vị trí sau khi đã ép vào vùng cho phép (vì cuối cùng cũng ép như vậy)
        const r = clampInto(rectAround(item, angle, w, frame.gap + extra), frame);
        let score = 0;
        for (const other of placed) score += overlapArea(r, other, 6);
        for (const piece of order) score += circleHit(r, piece.px, piece.py, piece.pr * 0.85) * 400;
        if (score < bestScore) {
          best = r;
          bestScore = score;
        }
        if (score === 0) break search;
      }
    }
    const rect = clampInto(best ?? rectAround(item, angles[0] ?? 0, w, frame.gap), frame);
    placed.push(rect);
    out.push({
      ...item,
      left: rect.left,
      top: rect.top,
      // Đường kẻ bắt đầu ở điểm trên viền bảng gần mảnh nhất
      anchorX: Math.min(rect.right, Math.max(rect.left, item.px)),
      anchorY: Math.min(rect.bottom, Math.max(rect.top, item.py)),
      above: rect.bottom <= item.py,
    });
  });
  return out;
}
