import type { Locale, SkillPiece } from '../content/types';
import { visibleItems } from '../content/visibility';
import { DraftBadge } from './DraftBadge';
import { EvidenceList } from './EvidenceList';
import styles from './Fallback.module.css';

type Props = { pieces: readonly SkillPiece[]; locale: Locale };

/** Các mảnh kỹ năng của robot hoặc dự án, dạng danh sách đọc được. */
export function SkillList({ pieces, locale }: Props) {
  const shown = visibleItems(pieces);
  if (shown.length === 0) return null;
  return (
    <ul className={styles.skills}>
      {shown.map((piece) => (
        <li key={piece.id} className={styles.skill}>
          <h4 className={styles.skillName}>
            {piece.skill[locale]}
            {piece.status === 'draft' && <DraftBadge locale={locale} />}
          </h4>
          <p className={styles.muted}>{piece.pieceName[locale]}</p>
          <p>{piece.whatIDid[locale]}</p>
          <EvidenceList evidence={piece.evidence} locale={locale} />
        </li>
      ))}
    </ul>
  );
}
