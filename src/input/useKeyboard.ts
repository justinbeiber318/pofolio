import { useEffect } from 'react';
import { input, resetInput } from './input';

const MOVE_KEYS = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
]);

/** WASD và phím mũi tên. Đọc `event.code` để bộ gõ tiếng Việt không làm đổi phím. */
export function useKeyboard(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;
    const held = new Set<string>();
    const axis = (plus: string[], minus: string[]) =>
      Number(plus.some((k) => held.has(k))) - Number(minus.some((k) => held.has(k)));
    const apply = () => {
      input.moveY = axis(['KeyW', 'ArrowUp'], ['KeyS', 'ArrowDown']);
      input.moveX = axis(['KeyD'], ['KeyA']);
      input.turn = axis(['ArrowRight'], ['ArrowLeft']);
    };
    const down = (e: KeyboardEvent) => {
      if (!MOVE_KEYS.has(e.code) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return;
      e.preventDefault();
      held.add(e.code);
      apply();
    };
    const up = (e: KeyboardEvent) => {
      if (held.delete(e.code)) apply();
    };
    const clear = () => {
      held.clear();
      resetInput();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', clear);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', clear);
      document.removeEventListener('visibilitychange', clear);
      clear();
    };
  }, [enabled]);
}
