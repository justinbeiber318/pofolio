import { useEffect } from 'react';
import { input } from './input';
import { lookDelta } from './mouseDelta';
import { isLocked, releaseLock, requestLock } from './pointerLock';

export { MOUSE_SENSITIVITY } from './mouseDelta';

/**
 * Nhìn bằng chuột. Nhấn chuột trái vào cảnh thì xin khóa chuột.
 * Trình duyệt từ chối khóa thì vẫn giữ chuột và kéo để nhìn được.
 * Chỉ nhận chuột thật, chạm màn hình là việc của TouchControls.
 * Cú nhảy lỗi của trình duyệt bị lọc ở lookDelta; sự kiện ngay sau khi vừa khóa cũng bỏ qua.
 */
export function useMouseLook(target: HTMLElement | null, enabled: boolean): void {
  useEffect(() => {
    if (!target || !enabled) return;
    let dragging = false;
    let skipNext = false;

    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      dragging = true;
      if (!isLocked()) requestLock();
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || (!isLocked() && !dragging)) return;
      if (skipNext) {
        skipNext = false;
        return;
      }
      input.lookX += lookDelta(e.movementX);
      input.lookY += lookDelta(e.movementY);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') dragging = false;
    };
    const cancel = () => {
      dragging = false;
    };
    // Vừa khóa chuột xong, sự kiện đầu tiên hay mang cú nhảy lớn: bỏ qua
    const onLockChange = () => {
      if (isLocked()) skipNext = true;
    };

    target.addEventListener('pointerdown', down);
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerlockchange', onLockChange);
    window.addEventListener('pointerup', up);
    window.addEventListener('blur', cancel);
    return () => {
      target.removeEventListener('pointerdown', down);
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerlockchange', onLockChange);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('blur', cancel);
      releaseLock();
    };
  }, [target, enabled]);
}
