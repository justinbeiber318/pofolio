import { useEffect, useState } from 'react';
import { perfStats } from '../state/perfStats';
import { renderTier, useSettings } from '../state/settings';
import styles from './Overlay.module.css';

/** Thêm ?stats vào địa chỉ để xem FPS khi thử trên máy thật. Chỉ có số và đơn vị kỹ thuật. */
export function StatsOverlay() {
  const [text, setText] = useState('');

  useEffect(() => {
    const id = window.setInterval(() => {
      const s = perfStats;
      setText(`${s.fps} fps · max ${s.worstFrameMs} ms · ${s.calls} draw · ${(s.triangles / 1000).toFixed(1)}k tri · dpr ${window.devicePixelRatio} · ${renderTier(useSettings.getState())}`);
    }, 500);
    return () => window.clearInterval(id);
  }, []);

  return (
    <output className={styles.stats} aria-live="off">
      {text}
    </output>
  );
}
