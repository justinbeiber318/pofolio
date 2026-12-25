import type { Locale, Robot } from '../content/types';
import { DraftBadge } from './DraftBadge';
import { SkillList } from './SkillList';
import styles from './Fallback.module.css';

type Props = { robot: Robot; locale: Locale };

/** Một robot và các mảnh kỹ năng, bản đọc được của hiệu ứng rã. */
export function RobotCard({ robot, locale }: Props) {
  return (
    <article className={styles.card}>
      <h3 className={styles.cardTitle}>
        {robot.name[locale]}
        {robot.status === 'draft' && <DraftBadge locale={locale} />}
      </h3>
      <p>{robot.summary[locale]}</p>
      <SkillList pieces={robot.pieces} locale={locale} />
    </article>
  );
}
