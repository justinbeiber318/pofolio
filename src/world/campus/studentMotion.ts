/**
 * Logic chuyển động thuần của học sinh (không đụng three), có test riêng.
 * Toạ độ trên mặt sàn (x, z). Hướng mặt: yaw = atan2(dx, dz), yaw 0 là nhìn về +z.
 */

export type Point = { readonly x: number; readonly z: number };
export type RouteSample = { x: number; z: number; dirX: number; dirZ: number };

/** Chiều dài một vòng đi khép kín qua các điểm. */
export function routeLength(points: readonly Point[]): number {
  let total = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    if (a && b) total += Math.hypot(b.x - a.x, b.z - a.z);
  }
  return total;
}

/** Vị trí và hướng đi sau khi đi được `distance` mét trên vòng. Ghi vào `out`. */
export function sampleRoute(points: readonly Point[], length: number, distance: number, out: RouteSample): void {
  let d = ((distance % length) + length) % length;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    if (!a || !b) continue;
    const seg = Math.hypot(b.x - a.x, b.z - a.z);
    if (d <= seg || i === points.length - 1) {
      const t = seg > 0 ? Math.min(1, d / seg) : 0;
      out.x = a.x + (b.x - a.x) * t;
      out.z = a.z + (b.z - a.z) * t;
      out.dirX = seg > 0 ? (b.x - a.x) / seg : 0;
      out.dirZ = seg > 0 ? (b.z - a.z) / seg : 1;
      return;
    }
    d -= seg;
  }
}

/** Người xem đứng chắn trước mặt trong khoảng này thì học sinh dừng lại đợi. */
export const BLOCK_DISTANCE = 1.2;

/** Có bị người xem chắn đường không: đủ gần và người xem ở phía trước. */
export function isBlocked(x: number, z: number, dirX: number, dirZ: number, playerX: number, playerZ: number): boolean {
  const dx = playerX - x;
  const dz = playerZ - z;
  if (Math.hypot(dx, dz) > BLOCK_DISTANCE) return false;
  return dx * dirX + dz * dirZ > -0.1;
}

/** Góc xích đu (radian) theo thời gian. */
export const swingAngle = (time: number, amplitude: number, speed: number, phase: number): number =>
  amplitude * Math.sin(time * speed + phase);

/** Quả bóng chuyền qua lại giữa hai điểm, bay vồng lên. Trả về độ cao, ghi x, z vào `out`. */
export function ballFlight(time: number, a: Point, b: Point, period: number, height: number, out: { x: number; z: number }): number {
  const cycle = (time / period) % 2;
  const forward = cycle < 1;
  const t = forward ? cycle : cycle - 1;
  const from = forward ? a : b;
  const to = forward ? b : a;
  out.x = from.x + (to.x - from.x) * t;
  out.z = from.z + (to.z - from.z) * t;
  return 4 * height * t * (1 - t);
}

/** Lúc nào vừa có cú đá (0..1 gần đầu mỗi lượt), để chân người đá vung lên. */
export function kickPhase(time: number, period: number, whoseTurn: 0 | 1): number {
  const cycle = (time / period) % 2;
  const mine = whoseTurn === 0 ? cycle : (cycle + 1) % 2;
  return mine < 0.18 ? Math.sin((mine / 0.18) * Math.PI) : 0;
}
