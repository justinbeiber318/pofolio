import type { Contact, Locale } from '../content/types';
import { ui } from '../content/ui';
import { withUrl } from '../content/visibility';
import { DraftBadge } from './DraftBadge';
import styles from './Fallback.module.css';

type Props = { contacts: readonly Contact[]; locale: Locale };

export function ContactList({ contacts, locale }: Props) {
  const usable = withUrl(contacts);
  if (usable.length === 0) return null;
  return (
    <ul className={styles.links}>
      {usable.map((contact) => {
        const external = contact.kind === 'link';
        return (
          <li key={contact.url}>
            <a
              href={contact.url}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              {contact.label[locale]}
              {external && <span className={styles.visuallyHidden}> {ui.newTab[locale]}</span>}
            </a>
            {contact.status === 'draft' && <DraftBadge locale={locale} />}
          </li>
        );
      })}
    </ul>
  );
}
