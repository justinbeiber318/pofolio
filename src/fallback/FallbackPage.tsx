import { useEffect, useRef } from 'react';
import type { Locale } from '../content/types';
import { profile } from '../content/profile';
import { projects } from '../content/projects';
import { robots } from '../content/robots';
import { webSkills } from '../content/webSkills';
import { languageNames, ui } from '../content/ui';
import { isVisible, visibleItems, withUrl } from '../content/visibility';
import { useSettings } from '../state/settings';
import { DraftBadge } from './DraftBadge';
import { ProjectCard } from './ProjectCard';
import { RobotCard } from './RobotCard';
import { SkillList } from './SkillList';
import { ContactList } from './ContactList';
import styles from './Fallback.module.css';

type Props = { locale: Locale };

/** Trang 2D: đủ nội dung như bản 3D, đọc thẳng từ src/content. */
export function FallbackPage({ locale }: Props) {
  const chooseLocale = useSettings((s) => s.chooseLocale);
  const heading = useRef<HTMLHeadingElement>(null);
  const other: Locale = locale === 'vi' ? 'en' : 'vi';

  const shownProjects = visibleItems(projects);
  const shownRobots = visibleItems(robots);
  const shownContacts = withUrl(visibleItems(profile.contacts));
  const { headline, intro } = profile;

  // Vừa chọn ngôn ngữ xong thì đưa focus vào đầu trang.
  useEffect(() => {
    heading.current?.focus();
  }, []);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 ref={heading} tabIndex={-1} className={styles.name}>
            {profile.name}
          </h1>
          {isVisible(headline.status) && (
            <p className={styles.headline}>
              {headline.value[locale]}
              {headline.status === 'draft' && <DraftBadge locale={locale} />}
            </p>
          )}
          {intro && isVisible(intro.status) && (
            <p className={styles.intro}>
              {intro.value[locale]}
              {intro.status === 'draft' && <DraftBadge locale={locale} />}
            </p>
          )}
        </div>
        <button
          type="button"
          lang={other}
          className={styles.switch}
          aria-label={`${ui.languageSwitchLabel[locale]}: ${languageNames[other]}`}
          onClick={() => chooseLocale(other)}
        >
          {languageNames[other]}
        </button>
      </header>

      <main className={styles.main}>
        {shownProjects.length > 0 && (
          <section aria-labelledby="projects-heading" className={styles.section}>
            <h2 id="projects-heading" className={styles.sectionTitle}>
              {ui.sections.projects[locale]}
            </h2>
            <div className={styles.grid}>
              {shownProjects.map((project) => (
                <ProjectCard key={project.id} project={project} locale={locale} />
              ))}
            </div>
            {/* Kỹ năng web dùng chung cho các dự án (bản 3D: sáu khối khi rã slide) */}
            <SkillList pieces={webSkills} locale={locale} />
          </section>
        )}

        {shownRobots.length > 0 && (
          <section aria-labelledby="robots-heading" className={styles.section}>
            <h2 id="robots-heading" className={styles.sectionTitle}>
              {ui.sections.robots[locale]}
            </h2>
            {shownRobots.map((robot) => (
              <RobotCard key={robot.id} robot={robot} locale={locale} />
            ))}
          </section>
        )}

        {shownContacts.length > 0 && (
          <section aria-labelledby="contact-heading" className={styles.section}>
            <h2 id="contact-heading" className={styles.sectionTitle}>
              {ui.sections.contact[locale]}
            </h2>
            <ContactList contacts={shownContacts} locale={locale} />
          </section>
        )}
      </main>
    </div>
  );
}
