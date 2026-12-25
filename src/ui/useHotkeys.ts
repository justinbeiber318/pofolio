import { useEffect } from 'react';
import { isLocked, releaseLock } from '../input/pointerLock';
import { isTalking, useDialogue } from '../state/dialogue';
import { isViewMode, useExperience } from '../state/experience';

/**
 * Esc, H, E và nhấn chuột khi đang khóa, cùng các đường tự tạm dừng: mất khóa chuột
 * (người xem bấm Esc khi đang khóa, trình duyệt nuốt phím) và chuyển tab.
 * Mọi thay đổi đi qua action của store.
 * Đang có câu thoại thì chỉ Esc (mở tạm dừng) và H (trợ giúp) còn dùng được; sang câu kế là việc của DialogueBox.
 */
export function useHotkeys(): void {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return;
      const s = useExperience.getState();
      const talking = isTalking(useDialogue.getState());
      if (talking && s.mode !== 'menu' && e.code === 'Escape') {
        e.preventDefault();
        s.openMenu('pause');
        releaseLock();
      } else if (talking && s.mode !== 'menu' && e.code !== 'KeyH') {
        return;
      } else if (e.code === 'Escape') {
        if (s.mode === 'menu' || isViewMode(s.mode)) {
          e.preventDefault();
          s.closeTop();
        } else if (s.mode === 'explore') {
          e.preventDefault();
          s.openMenu('pause');
          releaseLock();
        }
      } else if (s.mode === 'screenView' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) {
        e.preventDefault();
        s.changeSlide(e.code === 'ArrowLeft' ? -1 : 1);
      } else if (e.code === 'KeyE') {
        if (s.mode === 'explore' && s.focus) {
          s.enterView(s.focus);
          releaseLock();
        }
      } else if (e.code === 'KeyH') {
        if (s.mode === 'menu' && s.menuPanel === 'help') s.closeTop();
        else {
          s.showHelp();
          releaseLock();
        }
      }
    };
    const pauseIfExploring = () => {
      const s = useExperience.getState();
      // Đang nói thì nhả chuột là chủ ý (để nhấn qua câu thoại), không tạm dừng
      if (s.mode === 'explore' && !isTalking(useDialogue.getState())) s.openMenu('pause');
    };
    const onLockChange = () => {
      if (!isLocked()) pauseIfExploring();
    };
    const onVisibility = () => {
      if (document.hidden) pauseIfExploring();
    };
    // Chuột đang khóa thì cú nhấn không tới nút nào: nhấn để xem vật đang nhìn
    const onLockedClick = (e: MouseEvent) => {
      const s = useExperience.getState();
      if (e.button !== 0 || !isLocked() || s.mode !== 'explore' || !s.focus || isTalking(useDialogue.getState())) return;
      s.enterView(s.focus);
      releaseLock();
    };

    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerlockchange', onLockChange);
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('mousedown', onLockedClick);
    return () => {
      document.removeEventListener('mousedown', onLockedClick);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerlockchange', onLockChange);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);
}
