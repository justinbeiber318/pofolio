import { useEffect, useState } from 'react';
import type { Locale } from '../content/types';
import { ui } from '../content/ui';
import { isLocked, releaseLock } from '../input/pointerLock';
import { useExperience } from '../state/experience';
import { useSettings } from '../state/settings';
import styles from './Overlay.module.css';

/** Khi đang đi: nút tạm dừng, trợ giúp, tâm ngắm và gợi ý nhấn để nhìn (chuột). */
export function Hud({ locale }: { locale: Locale }) {
  const scheme = useSettings((s) => s.scheme);
  const openMenu = useExperience((s) => s.openMenu);
  const showHelp = useExperience((s) => s.showHelp);
  const [locked, setLocked] = useState(isLocked);

  useEffect(() => {
    const onChange = () => setLocked(isLocked());
    document.addEventListener('pointerlockchange', onChange);
    return () => document.removeEventListener('pointerlockchange', onChange);
  }, []);

  return (
    <>
      <div className={styles.hudButtons}>
        <button
          type="button"
          className={styles.chip}
          onClick={() => {
            releaseLock();
            openMenu('pause');
          }}
        >
          {ui.hud.pause[locale]}
        </button>
        <button
          type="button"
          className={styles.chip}
          onClick={() => {
            releaseLock();
            showHelp();
          }}
        >
          {ui.hud.help[locale]}
        </button>
      </div>
      {scheme === 'pointer' && <div className={styles.crosshair} aria-hidden="true" />}
      {scheme === 'pointer' && !locked && (
        <p className={styles.lookHint} role="status">
          {ui.hud.lookHint[locale]}
        </p>
      )}
    </>
  );
}
