import { useEffect, useRef } from 'react';
import type { Locale } from '../content/types';
import { ui } from '../content/ui';
import { visibleItems, withUrl } from '../content/visibility';
import { webSkills } from '../content/webSkills';
import { useExperience } from '../state/experience';
import styles from './Slides.module.css';

const shown = visibleItems(webSkills);

/**
 * Chi tiết một kỹ năng web khi camera đã zoom vào khối đó (rã slide dự án, nhấn vào khối).
 * Màn ngang: bảng bên phải, khối bên trái. Màn dọc: khối phía trên, bảng phía dưới.
 * Mở thì focus vào tiêu đề, đóng (nút hoặc Esc) thì camera lùi ra và trả focus về chỗ cũ nếu còn.
 */
export function WebSkillDetail({ locale }: { locale: Locale }) {
  const id = useExperience((s) => (s.mode === 'webBurst' ? s.webBlock : null));
  const heading = useRef<HTMLHeadingElement>(null);
  const piece = id ? shown.find((p) => p.id === id) : undefined;

  useEffect(() => {
    if (!piece) return;
    const before = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    heading.current?.focus({ preventScroll: true });
    return () => {
      if (before?.isConnected) before.focus({ preventScroll: true });
    };
  }, [piece]);

  if (!piece) return null;
  const evidence = withUrl(piece.evidence);

  return (
    <section className={styles.blockDetail} aria-labelledby="web-skill-title">
      <div className={styles.scroll}>
        <p className={styles.category}>
          {piece.pieceName[locale]}
          {piece.status === 'draft' && <span className={styles.draft}>{ui.draftBadge[locale]}</span>}
        </p>
        <h2 id="web-skill-title" ref={heading} tabIndex={-1} className={styles.title}>
          {piece.skill[locale]}
        </h2>
        <p className={styles.summary}>{piece.whatIDid[locale]}</p>
        {evidence.length > 0 && (
          <ul className={styles.links} aria-label={ui.project.evidence[locale]}>
            {evidence.map((e) => (
              <li key={e.url}>
                <a href={e.url} target="_blank" rel="noopener noreferrer">
                  {e.label[locale]} <span className={styles.srOnly}>{ui.newTab[locale]}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
        <button type="button" className={styles.blockBack} onClick={() => useExperience.getState().closeTop()}>
          ‹ {ui.slides.closeBlock[locale]}
        </button>
      </div>
    </section>
  );
}
