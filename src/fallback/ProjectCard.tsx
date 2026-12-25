import type { Locale, Project } from '../content/types';
import { ui } from '../content/ui';
import { withUrl } from '../content/visibility';
import { DraftBadge } from './DraftBadge';
import { EvidenceList } from './EvidenceList';
import styles from './Fallback.module.css';

type Props = { project: Project; locale: Locale };

/** Thẻ một dự án web. Phần nào chưa có dữ liệu thì ẩn. */
export function ProjectCard({ project, locale }: Props) {
  const t = ui.project;
  const evidence = withUrl(project.evidence);
  return (
    <article className={styles.card}>
      <p className={styles.category}>{project.category[locale]}</p>
      <h3 className={styles.cardTitle}>
        {project.title[locale]}
        {project.status === 'draft' && <DraftBadge locale={locale} />}
      </h3>
      {project.progress && <p className={styles.progress}>{ui.progress[project.progress][locale]}</p>}
      <p>{project.summary[locale]}</p>

      {project.problem && (
        <>
          <h4 className={styles.label}>{t.problem[locale]}</h4>
          <p>{project.problem[locale]}</p>
        </>
      )}
      {project.myRole && (
        <>
          <h4 className={styles.label}>{t.myRole[locale]}</h4>
          <p>{project.myRole[locale]}</p>
        </>
      )}
      {project.features.length > 0 && (
        <>
          <h4 className={styles.label}>{t.features[locale]}</h4>
          <ul>
            {project.features.map((feature) => (
              <li key={feature.vi}>{feature[locale]}</li>
            ))}
          </ul>
        </>
      )}
      {project.stack.length > 0 && (
        <>
          <h4 className={styles.label}>{t.stack[locale]}</h4>
          <ul className={styles.tags}>
            {project.stack.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        </>
      )}
      {evidence.length > 0 && (
        <>
          <h4 className={styles.label}>{t.evidence[locale]}</h4>
          <EvidenceList evidence={evidence} locale={locale} />
        </>
      )}
    </article>
  );
}
