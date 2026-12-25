import type { Locale } from '../content/types';
import { ui } from '../content/ui';
import styles from './Fallback.module.css';

/** Nhãn cho mục chưa được Huy duyệt. Chỉ thấy ở bản dev, vì production lọc bỏ mục nháp. */
export function DraftBadge({ locale }: { locale: Locale }) {
  return <span className={styles.draft}>{ui.draftBadge[locale]}</span>;
}
