import type { Evidence, Locale } from '../content/types';
import { ui } from '../content/ui';
import { withUrl } from '../content/visibility';
import styles from './Fallback.module.css';

type Props = { evidence: readonly Evidence[]; locale: Locale };

/** Danh sách link bằng chứng. Không có link thì không vẽ gì. */
export function EvidenceList({ evidence, locale }: Props) {
  const usable = withUrl(evidence);
  if (usable.length === 0) return null;
  return (
    <ul className={styles.links}>
      {usable.map((item) => (
        <li key={item.url}>
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            {item.label[locale]}
            <span className={styles.visuallyHidden}> {ui.newTab[locale]}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
