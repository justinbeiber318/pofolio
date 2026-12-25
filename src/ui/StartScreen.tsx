import { useEffect, useRef } from 'react';
import type { Locale } from '../content/types';
import { ui } from '../content/ui';
import { requestLock } from '../input/pointerLock';
import { useExperience } from '../state/experience';
import { useSettings } from '../state/settings';
import styles from './Overlay.module.css';

/** Ngoài cửa: tên phòng, cách điều khiển theo thiết bị đang dùng, nút "Mở cửa". Chưa khóa chuột. */
export function StartScreen({ locale }: { locale: Locale }) {
  const scheme = useSettings((s) => s.scheme);
  const openDoor = useExperience((s) => s.openDoor);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    button.current?.focus();
  }, []);

  return (
    <div className={styles.start}>
      <h1 className={styles.startTitle}>{ui.siteName}</h1>
      <p className={styles.startHint}>{scheme === 'touch' ? ui.start.hintTouch[locale] : ui.start.hintPointer[locale]}</p>
      <button
        ref={button}
        type="button"
        className={styles.primary}
        onClick={() => {
          openDoor();
          // Khóa chuột ngay trong cú nhấn, vì trình duyệt chỉ cho khóa khi người xem vừa bấm
          if (useSettings.getState().scheme === 'pointer') requestLock();
        }}
      >
        {ui.start.openDoor[locale]}
      </button>
    </div>
  );
}
