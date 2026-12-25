import { useEffect, useRef, useState } from 'react';
import { dialogue } from '../content/dialogue';
import { profile } from '../content/profile';
import type { Locale } from '../content/types';
import { ui } from '../content/ui';
import { visibleItems } from '../content/visibility';
import { isLocked, releaseLock, requestLock } from '../input/pointerLock';
import { useDialogue } from '../state/dialogue';
import { useExperience } from '../state/experience';
import { useSettings } from '../state/settings';
import styles from './DialogueBox.module.css';

const CHARS_PER_SECOND = 42;
const REDUCED = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
const lines = visibleItems(dialogue);
const ADVANCE_KEYS = new Set(['Space', 'Enter', 'NumpadEnter', 'KeyE']);

/**
 * Khung chat kiểu điện ảnh ở đáy màn hình: tên Huy màu vàng, chữ chạy.
 * Như hội thoại trong game (Huy yêu cầu 24/12/2026): đang có câu thì một lớp trong suốt phủ cả màn hình,
 * người xem không đi, không nhìn, không bấm nút khác được. Nhấn chuột, chạm, hoặc Space/Enter/E:
 * chữ đang chạy thì hiện hết câu, đã hết thì sang câu kế. Câu cuối xong thì khóa chuột lại để đi tiếp ngay.
 * Chữ chạy để aria-hidden; câu đầy đủ nằm trong vùng aria-live riêng để trình đọc màn hình đọc một lần.
 */
export function DialogueBox({ locale }: { locale: Locale }) {
  const lineId = useDialogue((s) => s.lines[0] ?? null);
  const touch = useSettings((s) => s.scheme === 'touch');
  const typed = useRef<HTMLSpanElement>(null);
  const advance = useRef<() => void>(() => undefined);
  const [done, setDone] = useState<string | null>(null);
  const line = lineId ? lines.find((l) => l.id === lineId) : undefined;
  const text = line?.text[locale] ?? '';

  useEffect(() => {
    // Câu chưa được duyệt bị ẩn ở bản production: bỏ qua, sang câu kế
    if (lineId && !line) {
      useDialogue.getState().next();
      return;
    }
    const el = typed.current;
    if (!line || !el) return;
    // Chuột đang khóa thì cú nhấn không tới lớp bắt: nhả ra để người xem nhấn qua câu thoại.
    // Lệnh khóa từ cú nhấn "Mở cửa" có thể tới sau, nên nghe thêm pointerlockchange.
    releaseLock();
    const onLockChange = () => {
      if (isLocked()) releaseLock();
    };
    // Lỡ còn khóa: cú nhấn rơi vào body, vẫn tính là sang câu
    const onLockedDown = (e: MouseEvent) => {
      if (e.button === 0 && isLocked()) advance.current();
    };

    let shown = 0;
    let raf = 0;
    const started = performance.now();
    const { setSpeaking } = useDialogue.getState();
    const finish = () => {
      shown = text.length;
      el.textContent = text;
      setDone(line.id);
      setSpeaking(false);
    };
    const tick = (now: number) => {
      shown = REDUCED ? text.length : Math.min(text.length, Math.floor(((now - started) / 1000) * CHARS_PER_SECOND));
      el.textContent = text.slice(0, shown);
      if (shown < text.length) raf = window.requestAnimationFrame(tick);
      else finish();
    };
    advance.current = () => {
      if (shown < text.length) {
        window.cancelAnimationFrame(raf);
        finish();
        return;
      }
      const { next, lines: queue } = useDialogue.getState();
      next();
      // Câu cuối: trả quyền đi lại, khóa chuột ngay trong cú nhấn này (trình duyệt chỉ cho khóa khi người xem nhấn)
      if (queue.length <= 1 && useExperience.getState().mode === 'explore' && useSettings.getState().scheme === 'pointer') requestLock();
    };

    setSpeaking(!REDUCED);
    raf = window.requestAnimationFrame(tick);
    const onKey = (e: KeyboardEvent) => {
      if (!ADVANCE_KEYS.has(e.code) || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (useExperience.getState().mode === 'menu') return;
      e.preventDefault();
      e.stopImmediatePropagation();
      advance.current();
    };
    // Bắt trước useHotkeys (E không được mở chế độ xem khi đang nói)
    window.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerlockchange', onLockChange);
    document.addEventListener('mousedown', onLockedDown);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey, true);
      document.removeEventListener('pointerlockchange', onLockChange);
      document.removeEventListener('mousedown', onLockedDown);
      advance.current = () => undefined;
      setSpeaking(false);
    };
  }, [line, lineId, text]);

  if (!line) return null;
  const finished = done === line.id;

  return (
    <div className={styles.catcher} onClick={() => advance.current()} data-dialogue="">
      <div className={styles.wrap}>
        <div className={styles.box} title={ui.dialogue.skip[locale]}>
          <p className={styles.name}>
            {profile.name}
            {line.status === 'draft' && <span className={styles.draft}>{ui.draftBadge[locale]}</span>}
          </p>
          <p className={styles.text}>
            <span ref={typed} aria-hidden="true" />
          </p>
          <p className={styles.hint} data-shown={finished} aria-hidden="true">
            {(touch ? ui.dialogue.continueTouch : ui.dialogue.continue)[locale]} ▸
          </p>
        </div>
        <p className={styles.live} aria-live="polite">
          {text}
        </p>
      </div>
    </div>
  );
}
