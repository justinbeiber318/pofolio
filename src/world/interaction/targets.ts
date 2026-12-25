import type { ViewTarget } from '../../state/experience';
import { ROOM, SCREEN, TABLE } from '../layout';

/** Vật tương tác được. Người xem đứng trong `reach` mét và nhìn lệch không quá `halfAngle`. */
export type Interactable = { id: ViewTarget; x: number; z: number; reach: number; halfAngle: number };

export const INTERACTABLES: readonly Interactable[] = [
  { id: 'robot', x: TABLE.x, z: TABLE.z, reach: 3.2, halfAngle: 0.5 },
  { id: 'screen', x: SCREEN.x, z: SCREEN.z, reach: 5.6, halfAngle: 0.42 },
];

/** Góc nhỏ nhất giữa hai hướng, radian. */
function angleBetween(ax: number, az: number, bx: number, bz: number): number {
  const dot = (ax * bx + az * bz) / (Math.hypot(ax, az) * Math.hypot(bx, bz) || 1);
  return Math.acos(Math.min(1, Math.max(-1, dot)));
}

/**
 * Vật người xem đang nhìn (gần nhất về góc), hoặc null.
 * Hướng nhìn của người xem: yaw 0 là nhìn về -z. Chỉ tính khi đang ở trong phòng.
 */
export function findFocus(x: number, z: number, yaw: number, targets: readonly Interactable[] = INTERACTABLES): ViewTarget | null {
  if (z > ROOM.depth / 2) return null;
  const fx = -Math.sin(yaw);
  const fz = -Math.cos(yaw);
  let best: ViewTarget | null = null;
  let bestAngle = Infinity;
  for (const t of targets) {
    const dx = t.x - x;
    const dz = t.z - z;
    if (Math.hypot(dx, dz) > t.reach) continue;
    const angle = angleBetween(fx, fz, dx, dz);
    if (angle <= t.halfAngle && angle < bestAngle) {
      best = t.id;
      bestAngle = angle;
    }
  }
  return best;
}
