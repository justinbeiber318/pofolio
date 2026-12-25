import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { perfStats } from '../state/perfStats';

const WINDOW = 0.5; // giây

/** Đo FPS, khung hình chậm nhất, draw call. Rất rẻ: chỉ cộng số mỗi khung hình. */
export function PerfProbe() {
  const acc = useRef({ time: 0, frames: 0, worst: 0 });
  useFrame(({ gl }, delta) => {
    const a = acc.current;
    a.time += delta;
    a.frames += 1;
    if (delta > a.worst) a.worst = delta;
    if (a.time >= WINDOW) {
      perfStats.fps = Math.round(a.frames / a.time);
      perfStats.worstFrameMs = Math.round(a.worst * 1000);
      perfStats.calls = gl.info.render.calls;
      perfStats.triangles = gl.info.render.triangles;
      a.time = a.frames = a.worst = 0;
    }
  });
  return null;
}
