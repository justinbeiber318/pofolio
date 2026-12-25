import { useEffect } from 'react';
import { useSettings } from '../state/settings';

/** Chọn cách điều khiển theo lần chạm hoặc phím gần nhất, không đoán theo tên thiết bị. */
export function useControlScheme(): void {
  useEffect(() => {
    const { setScheme } = useSettings.getState();
    const onPointer = (e: PointerEvent) => setScheme(e.pointerType === 'touch' ? 'touch' : 'pointer');
    const onMouseMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && (e.movementX !== 0 || e.movementY !== 0)) setScheme('pointer');
    };
    const onKey = () => setScheme('pointer');
    // Bắt ở pha capture để cả các vùng chạm tự xử lý sự kiện cũng được tính
    window.addEventListener('pointerdown', onPointer, true);
    window.addEventListener('pointermove', onMouseMove, true);
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('pointerdown', onPointer, true);
      window.removeEventListener('pointermove', onMouseMove, true);
      window.removeEventListener('keydown', onKey, true);
    };
  }, []);
}
