import { useEffect, useRef } from 'react';
import { credits } from '../content/credits';
import type { Locale } from '../content/types';
import { languageNames, ui } from '../content/ui';
import { requestLock } from '../input/pointerLock';
import { useExperience } from '../state/experience';
import { useSettings } from '../state/settings';
import styles from './Overlay.module.css';

/** Menu tạm dừng và trợ giúp. Mở thì focus vào menu, đóng thì trả focus về chỗ cũ. */
export function Menu({ locale }: { locale: Locale }) {
  const panel = useExperience((s) => s.menuPanel);
  const helpFromPause = useExperience((s) => s.helpFromPause);
  const { closeMenu, closeTop, showHelp } = useExperience.getState();
  const scheme = useSettings((s) => s.scheme);
  const chooseLocale = useSettings((s) => s.chooseLocale);
  const quality = useSettings((s) => s.quality);
  const slowDevice = useSettings((s) => s.slowDevice);
  const sound = useSettings((s) => s.sound);
  const { cycleQuality, toggleSound } = useSettings.getState();
  const dialog = useRef<HTMLDivElement>(null);
  const other: Locale = locale === 'vi' ? 'en' : 'vi';

  useEffect(() => {
    const previous = document.activeElement;
    return () => {
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, []);

  useEffect(() => {
    dialog.current?.querySelector('button')?.focus();
  }, [panel]);

  const resume = () => {
    const back = useExperience.getState().previous;
    closeMenu();
    // Khóa lại chuột trong cú nhấn. Trình duyệt có thể từ chối nếu vừa bấm Esc: khi đó nhấn vào cảnh.
    if (back === 'explore' && useSettings.getState().scheme === 'pointer') requestLock();
  };

  const qualityText = quality === 'auto' && slowDevice ? ui.menu.qualityAutoLow[locale] : ui.menu.qualityValue[quality][locale];
  const title = panel === 'help' ? ui.menu.help[locale] : ui.menu.paused[locale];

  return (
    <div className={styles.backdrop}>
      <div ref={dialog} className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="menu-title">
        <h2 id="menu-title" className={styles.dialogTitle}>
          {title}
        </h2>

        {panel === 'pause' ? (
          <div className={styles.stack}>
            <button type="button" className={styles.primary} onClick={resume}>
              {ui.menu.resume[locale]}
            </button>
            <button type="button" className={styles.secondary} onClick={showHelp}>
              {ui.menu.help[locale]}
            </button>
            <button type="button" className={styles.secondary} lang={other} onClick={() => chooseLocale(other)}>
              {languageNames[other]}
            </button>
            <button type="button" className={styles.secondary} data-setting="quality" onClick={cycleQuality}>
              {ui.menu.quality[locale]}: {qualityText}
            </button>
            <button type="button" className={styles.secondary} data-setting="sound" aria-pressed={sound} onClick={toggleSound}>
              {ui.menu.sound[locale]}: {sound ? ui.menu.soundOn[locale] : ui.menu.soundOff[locale]}
            </button>
          </div>
        ) : (
          <>
            <dl className={styles.helpList}>
              {ui.helpRows[scheme].map((row) => (
                <div key={row.keys.en} className={styles.helpRow}>
                  <dt>{row.keys[locale]}</dt>
                  <dd>{row.action[locale]}</dd>
                </div>
              ))}
            </dl>
            <div className={styles.credits}>
              {credits.map((c) => (
                <p key={c.text.en}>
                  {c.text[locale]}{' '}
                  {c.links.map((link, i) => (
                    <span key={link.url}>
                      {i > 0 && ' · '}
                      <a href={link.url} target="_blank" rel="noreferrer">
                        {link.label}
                      </a>
                    </span>
                  ))}
                </p>
              ))}
            </div>
            <div className={styles.stack}>
              {helpFromPause ? (
                <button type="button" className={styles.secondary} onClick={closeTop}>
                  {ui.menu.back[locale]}
                </button>
              ) : (
                <button type="button" className={styles.primary} onClick={resume}>
                  {ui.menu.close[locale]}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
