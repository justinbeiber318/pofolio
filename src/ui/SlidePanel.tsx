import type { Locale } from '../content/types';
import { ui } from '../content/ui';
import { withUrl } from '../content/visibility';
import { useExperience } from '../state/experience';
import { useScreenRect } from '../state/screenRect';
import styles from './Slides.module.css';
import { slidePanelPlacement } from './slidePanelPlacement';
import { currentSlide } from './slides';

/**
 * Nội dung đọc được của slide đang xem (chữ trên mặt màn hình 3D chỉ để nhìn từ xa).
 * Phần nào chưa có dữ liệu thì ẩn; link rỗng thì không hiện.
 */
export function SlidePanel({ locale }: { locale: Locale }) {
  const rect = useScreenRect((s) => s.rect);
  const index = useExperience((s) => s.slideIndex);
  const { project, position } = currentSlide(index);
  if (!rect || !project) return null;

  const { kind, ...style } = slidePanelPlacement(rect, window.innerHeight);
  const t = ui.project;
  const evidence = withUrl(project.evidence);

  return (
    <article
      className={styles.panel}
      data-tone={position % 3}
      data-roomy={kind === 'cover'}
      style={style}
      aria-labelledby="slide-title"
    >
      <div className={styles.scroll}>
        <p className={styles.category}>{project.category[locale]}</p>
        <h2 id="slide-title" className={styles.title}>
          {project.title[locale]}
          {project.status === 'draft' && <span className={styles.draft}>{ui.draftBadge[locale]}</span>}
        </h2>
        {project.progress && <p className={styles.progress}>{ui.progress[project.progress][locale]}</p>}
        <p className={styles.summary}>{project.summary[locale]}</p>
        {project.problem && (
          <p>
            <strong>{t.problem[locale]}: </strong>
            {project.problem[locale]}
          </p>
        )}
        {project.myRole && (
          <p>
            <strong>{t.myRole[locale]}: </strong>
            {project.myRole[locale]}
          </p>
        )}
        {project.features.length > 0 && (
          <>
            <h3 className={styles.label}>{t.features[locale]}</h3>
            <ul>
              {project.features.map((f) => (
                <li key={f.vi}>{f[locale]}</li>
              ))}
            </ul>
          </>
        )}
        {project.stack.length > 0 && (
          <ul className={styles.tags} aria-label={t.stack[locale]}>
            {project.stack.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        )}
        {evidence.length > 0 && (
          <ul className={styles.links} aria-label={t.evidence[locale]}>
            {evidence.map((e) => (
              <li key={e.url}>
                <a href={e.url} target="_blank" rel="noopener noreferrer">
                  {e.label[locale]} <span className={styles.srOnly}>{ui.newTab[locale]}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
