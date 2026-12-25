import type { Locale } from '../content/types';
import { ui } from '../content/ui';
import { releaseLock, requestLock } from '../input/pointerLock';
import { useExperience, viewTargetOf } from '../state/experience';
import { useSettings } from '../state/settings';
import { BurstControls } from './BurstControls';
import { SkillCards } from './SkillCards';
import { SlideControls } from './SlideControls';
import { SlidePanel } from './SlidePanel';
import { WebSkillDetail } from './WebSkillDetail';
import styles from './Overlay.module.css';

/** Khi đang xem bàn robotics hoặc màn hình: tên khu, nút quay lại, trợ giúp. */
export function ViewHud({ locale }: { locale: Locale }) {
  const target = useExperience((s) => viewTargetOf(s.mode));
  if (!target) return null;

  const back = () => {
    useExperience.getState().exitView();
    // Khóa lại chuột trong cú nhấn để đi tiếp ngay (robot đang rã tự ráp lại, xem exitView)
    if (useSettings.getState().scheme === 'pointer') requestLock();
  };

  return (
    <>
      <h2 className={styles.viewTitle}>{ui.targets[target][locale]}</h2>
      {target === 'screen' && <SlidePanel locale={locale} />}
      <SkillCards locale={locale} />
      {target === 'screen' && <SlideControls locale={locale} />}
      {target === 'screen' && <WebSkillDetail locale={locale} />}
      {target === 'robot' && <BurstControls locale={locale} />}
      <div className={styles.hudButtons}>
        <button type="button" className={styles.chip} onClick={back}>
          {ui.view.back[locale]}
        </button>
        <button
          type="button"
          className={styles.chip}
          onClick={() => {
            releaseLock();
            useExperience.getState().showHelp();
          }}
        >
          {ui.hud.help[locale]}
        </button>
      </div>
    </>
  );
}
