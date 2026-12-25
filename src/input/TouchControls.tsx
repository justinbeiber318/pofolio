import { useEffect, useRef, type PointerEvent } from 'react';
import { input, resetInput } from './input';
import styles from './TouchControls.module.css';

const RADIUS = 52;
const DEAD_ZONE = 0.12;
const LOOK_SPEED = 0.005;

/**
 * Cần xoay tròn góc trái dưới để đi, vuốt nửa phải màn hình để nhìn.
 * Mỗi vùng nhớ pointerId riêng nên vừa đi vừa nhìn được.
 * Ẩn với trình đọc màn hình: bàn phím đã có cách điều khiển tương đương.
 */
export function TouchControls() {
  const knob = useRef<HTMLDivElement>(null);
  const stick = useRef<{ id: number; x: number; y: number } | null>(null);
  const look = useRef<{ id: number; x: number; y: number } | null>(null);

  useEffect(() => resetInput, []);

  const moveStick = (e: PointerEvent) => {
    const start = stick.current;
    if (!start || start.id !== e.pointerId) return;
    let dx = (e.clientX - start.x) / RADIUS;
    let dy = (e.clientY - start.y) / RADIUS;
    const length = Math.hypot(dx, dy);
    if (length > 1) {
      dx /= length;
      dy /= length;
    }
    const live = length > DEAD_ZONE;
    input.moveX = live ? dx : 0;
    input.moveY = live ? -dy : 0;
    if (knob.current) knob.current.style.transform = `translate(${dx * RADIUS}px, ${dy * RADIUS}px)`;
  };

  const endStick = (e: PointerEvent) => {
    if (stick.current?.id !== e.pointerId) return;
    stick.current = null;
    input.moveX = input.moveY = 0;
    if (knob.current) knob.current.style.transform = '';
  };

  const moveLook = (e: PointerEvent) => {
    const last = look.current;
    if (!last || last.id !== e.pointerId) return;
    input.lookX += (e.clientX - last.x) * LOOK_SPEED;
    input.lookY += (e.clientY - last.y) * LOOK_SPEED;
    last.x = e.clientX;
    last.y = e.clientY;
  };

  const endLook = (e: PointerEvent) => {
    if (look.current?.id === e.pointerId) look.current = null;
  };

  return (
    <div className={styles.touch} aria-hidden="true">
      <div
        className={styles.look}
        data-testid="touch-look"
        onPointerDown={(e) => {
          if (look.current) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          look.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
        }}
        onPointerMove={moveLook}
        onPointerUp={endLook}
        onPointerCancel={endLook}
      />
      <div
        className={styles.stick}
        data-testid="touch-stick"
        onPointerDown={(e) => {
          if (stick.current) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          const box = e.currentTarget.getBoundingClientRect();
          stick.current = { id: e.pointerId, x: box.left + box.width / 2, y: box.top + box.height / 2 };
          moveStick(e);
        }}
        onPointerMove={moveStick}
        onPointerUp={endStick}
        onPointerCancel={endStick}
      >
        <div ref={knob} className={styles.knob} />
      </div>
    </div>
  );
}
