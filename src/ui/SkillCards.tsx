import { useEffect, useRef, useState } from 'react';
import { robots } from '../content/robots';
import type { Locale } from '../content/types';
import { ui } from '../content/ui';
import { visibleItems, withUrl } from '../content/visibility';
import { webSkills } from '../content/webSkills';
import { useExperience } from '../state/experience';
import { isWebBlockId } from '../world/burst/webBlockIds';
import { useBurstLabels } from '../state/burstLabels';
import styles from './Overlay.module.css';
import { placeCards, type CardInput } from './skillCardLayout';

const shownRobots = visibleItems(robots);
const shownWebSkills = visibleItems(webSkills);
const WEB_PREFIX = 'web:';

/** Khoá `<robot>.<mảnh>`, hoặc `web:<khối>` khi rã slide dự án (kỹ năng web dùng chung). */
function findPiece(key: string) {
  if (key.startsWith(WEB_PREFIX)) return shownWebSkills.find((p) => p.id === key.slice(WEB_PREFIX.length));
  const [ownerId = '', pieceId = ''] = key.split('.');
  const owner = shownRobots.find((r) => r.id === ownerId);
  return owner ? visibleItems(owner.pieces).find((p) => p.id === pieceId) : undefined;
}

/** Bảng của khối web: nhấn thì zoom vào khối (WebSkillDetail), không mở rộng tại chỗ. */
function webBlockOf(key: string) {
  const id = key.startsWith(WEB_PREFIX) ? key.slice(WEB_PREFIX.length) : '';
  return isWebBlockId(id) ? id : null;
}
const ESTIMATED_HEIGHT = 58;

function useViewport() {
  const [size, setSize] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  useEffect(() => {
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return size;
}

/**
 * Bảng kỹ năng của sáu mảnh chính khi robot rã xong: đặt ngay cạnh mỗi mảnh, so le trên dưới,
 * có đường kẻ trắng nối tới mảnh (không đè lên mảnh). Vị trí tính theo lúc đóng nên mở một bảng
 * thì các bảng khác không nhảy chỗ; bảng nằm phía trên mảnh thì nở lên trên.
 * Bảng là nút DOM thật (aria-expanded): nhấn để xem "mình đã làm gì" và bằng chứng.
 * Bản production chỉ hiện mảnh đã được Huy duyệt.
 */
export function SkillCards({ locale }: { locale: Locale }) {
  const labels = useBurstLabels((s) => s.labels);
  const [open, setOpen] = useState<string | null>(null);
  const [heights, setHeights] = useState<Record<string, number>>({});
  const container = useRef<HTMLDivElement>(null);
  const { w, h } = useViewport();
  const narrow = w <= 520;
  const cardWidth = narrow ? 124 : w <= 900 ? 180 : 200;

  // Theo dõi chiều cao phần đầu bảng (lúc đóng; đổi khi đổi ngôn ngữ, cỡ màn hình) để xếp không đè nhau
  useEffect(() => {
    const root = container.current;
    if (!root) return;
    const observer = new ResizeObserver((entries) => {
      setHeights((prev) => {
        let next = prev;
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          const key = el.dataset.head ?? '';
          if (prev[key] !== el.offsetHeight) next = { ...next, [key]: el.offsetHeight };
        }
        return next;
      });
    });
    root.querySelectorAll<HTMLElement>('[data-head]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [labels, locale, w]);

  if (!labels) return null;

  const items: CardInput[] = [];
  for (const label of labels) {
    items.push({
      key: label.key,
      px: ((label.x + 1) / 2) * w,
      py: ((1 - label.y) / 2) * h,
      pr: label.r * (h / 2) * 0.8,
      height: heights[label.key] ?? ESTIMATED_HEIGHT,
    });
  }
  const placed = placeCards(items, { width: w, height: h, cardWidth, margin: 8, top: narrow ? 108 : 70, bottom: narrow ? 190 : 200, gap: 14, mode: h > w ? 'sides' : 'stagger' });

  return (
    <div ref={container} className={styles.skillCards}>
      <svg className={styles.skillLines} width={w} height={h} aria-hidden="true">
        {placed.map((card) => (
          <g key={card.key}>
            <line x1={card.anchorX} y1={card.anchorY} x2={card.px} y2={card.py} />
            <circle cx={card.px} cy={card.py} r={4} />
          </g>
        ))}
      </svg>
      {placed.map((card) => {
        const piece = findPiece(card.key);
        if (!piece) return null;
        const block = webBlockOf(card.key);
        const expanded = !block && open === card.key;
        const panelId = `skill-${card.key.replace('.', '-')}`;
        const evidence = withUrl(piece.evidence);
        return (
          <div
            key={card.key}
            data-card={card.key}
            className={styles.skillCard}
            data-open={expanded}
            data-above={card.above}
            // Bảng phía trên mảnh: neo cạnh dưới để khi mở thì nở lên trên, không che mảnh
            style={card.above ? { left: card.left, bottom: h - (card.top + card.height), width: cardWidth } : { left: card.left, top: card.top, width: cardWidth }}
          >
            <button
              type="button"
              data-head={card.key}
              aria-expanded={block ? undefined : expanded}
              aria-controls={block ? undefined : panelId}
              onClick={() => (block ? useExperience.getState().openWebBlock(block) : setOpen(expanded ? null : card.key))}
            >
              <span className={styles.skillPiece}>
                {piece.pieceName[locale]}
                {piece.status === 'draft' && <span className={styles.skillDraft}>{ui.draftBadge[locale]}</span>}
              </span>
              <strong className={styles.skillName}>{piece.skill[locale]}</strong>
            </button>
            {expanded && (
              <div id={panelId} className={styles.skillDetail}>
                <p>{piece.whatIDid[locale]}</p>
                {evidence.length > 0 && (
                  <ul>
                    {evidence.map((ev) => (
                      <li key={ev.url}>
                        <a href={ev.url} target="_blank" rel="noopener noreferrer">
                          {ev.label[locale]} <span className={styles.srOnly}>{ui.newTab[locale]}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
