import { useEffect } from 'react';
import { perfStats } from '../state/perfStats';
import { useSettings } from '../state/settings';
import { createSlowWatch, resetSlowWatch, watchSlow } from './slowDevice';

const STEP = 0.5; // giây, bằng nhịp PerfProbe ghi số đo

/** Người xem để "Tự động" mà máy chạy chậm thì hạ xuống mức thấp (M6.4). Đo ngoài useFrame, đổi qua action. */
export function QualityWatcher() {
  useEffect(() => {
    const watch = createSlowWatch();
    const id = window.setInterval(() => {
      const { quality, slowDevice, markSlow } = useSettings.getState();
      if (quality !== 'auto' || slowDevice) return;
      if (document.hidden) return resetSlowWatch(watch);
      if (watchSlow(watch, perfStats.fps, STEP)) markSlow();
    }, STEP * 1000);
    return () => window.clearInterval(id);
  }, []);
  return null;
}
