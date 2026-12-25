import type { Locale } from '../content/types';
import { ui } from '../content/ui';
import { visibleItems } from '../content/visibility';
import { webSkills } from '../content/webSkills';
import { useExperience } from '../state/experience';
import { useSettings } from '../state/settings';
import styles from './Overlay.module.css';
import { currentSlide } from './slides';

const hasWebSkills = visibleItems(webSkills).length > 0;

/**
 * Nút ở màn hình lớn: chuyển slide, rã dự án, ráp lại.
 * "Xem kỹ hơn" chưa có: chỉ thêm khi có ảnh chụp sản phẩm thật (M4.3), không để nút chết.
 */
export function SlideControls({ locale }: { locale: Locale }) {
  const mode = useExperience((s) => s.mode);
  const index = useExperience((s) => s.slideIndex);
  const zoomed = useExperience((s) => s.webBlock !== null);
  const touch = useSettings((s) => s.scheme === 'touch');
  const { changeSlide, burstProject, closeTop } = useExperience.getState();
  const { project, position, count } = currentSlide(index);
  if (!project) return null;

  if (mode === 'webBurst') {
    // Đang zoom vào một khối: nút Quay lại nằm trong bảng chi tiết (WebSkillDetail)
    if (zoomed) return null;
    return (
      <div className={styles.burstBar}>
        {hasWebSkills && <p className={styles.counter}>{(touch ? ui.slides.pickBlockTouch : ui.slides.pickBlock)[locale]}</p>}
        <button type="button" className={styles.primarySmall} onClick={closeTop}>
          {ui.slides.reassemble[locale]}
        </button>
      </div>
    );
  }
  return (
    <div className={styles.burstBar}>
      {count > 1 && (
        <button type="button" className={styles.chip} onClick={() => changeSlide(-1)} aria-label={ui.slides.prev[locale]}>
          ‹ {ui.slides.prev[locale]}
        </button>
      )}
      {count > 1 && (
        <span className={styles.counter} aria-live="polite">
          {position + 1} / {count}
        </span>
      )}
      {count > 1 && (
        <button type="button" className={styles.chip} onClick={() => changeSlide(1)} aria-label={ui.slides.next[locale]}>
          {ui.slides.next[locale]} ›
        </button>
      )}
      <button type="button" className={styles.primarySmall} onClick={burstProject}>
        {ui.slides.burst[locale]}
      </button>
    </div>
  );
}
