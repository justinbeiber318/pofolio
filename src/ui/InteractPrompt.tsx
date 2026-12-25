import type { Locale } from '../content/types';
import { ui } from '../content/ui';
import { releaseLock } from '../input/pointerLock';
import { useExperience } from '../state/experience';
import { useSettings } from '../state/settings';
import styles from './Overlay.module.css';

/** Gợi ý khi đang nhìn một vật tương tác được: chuột thì nhắc E, cảm ứng thì có nút Xem. */
export function InteractPrompt({ locale }: { locale: Locale }) {
  const focus = useExperience((s) => s.focus);
  const scheme = useSettings((s) => s.scheme);
  if (!focus) return null;

  const enter = () => {
    useExperience.getState().enterView(focus);
    releaseLock();
  };
  const name = ui.targets[focus][locale];

  if (scheme === 'touch') {
    return (
      <button type="button" className={styles.touchAct} onClick={enter} aria-label={`${ui.interact.button[locale]}: ${name}`}>
        <span className={styles.touchActName}>{name}</span>
        {ui.interact.button[locale]}
      </button>
    );
  }
  return (
    <button type="button" className={styles.prompt} onClick={enter}>
      <strong>{name}</strong>
      <span>
        <kbd>E</kbd> {ui.interact.hintPointer[locale]}
      </span>
    </button>
  );
}
