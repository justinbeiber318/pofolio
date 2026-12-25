import { languageNames, locales, ui } from '../content/ui';
import { useSettings } from '../state/settings';
import styles from './LanguageGate.module.css';

/** Màn đầu tiên: người xem phải chọn ngôn ngữ rồi mới vào. Hiện cả hai thứ tiếng cùng lúc. */
export function LanguageGate() {
  const chooseLocale = useSettings((s) => s.chooseLocale);

  return (
    <main className={styles.gate}>
      <div className={styles.panel}>
        <h1 className={styles.title}>{ui.siteName}</h1>
        <div className={styles.prompts}>
          {locales.map((locale) => (
            <p key={locale} lang={locale} className={styles.prompt}>
              {ui.gatePrompt[locale]}
            </p>
          ))}
        </div>
        <div className={styles.choices}>
          {locales.map((locale) => (
            <button
              key={locale}
              type="button"
              lang={locale}
              className={styles.choice}
              onClick={() => chooseLocale(locale)}
            >
              {languageNames[locale]}
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
