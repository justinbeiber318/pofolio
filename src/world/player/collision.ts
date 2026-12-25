export type Box = { minX: number; maxX: number; minZ: number; maxZ: number };
export type Point = { x: number; z: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Đẩy một hình tròn ra khỏi các hộp. Sửa trực tiếp `p`. */
export function resolveCollisions(p: Point, radius: number, boxes: readonly Box[]): void {
  for (const b of boxes) {
    const nearX = clamp(p.x, b.minX, b.maxX);
    const nearZ = clamp(p.z, b.minZ, b.maxZ);
    const dx = p.x - nearX;
    const dz = p.z - nearZ;
    const distance = Math.hypot(dx, dz);
    if (distance >= radius) continue;
    if (distance > 0) {
      p.x = nearX + (dx / distance) * radius;
      p.z = nearZ + (dz / distance) * radius;
      continue;
    }
    // Tâm nằm trong hộp: thoát ra cạnh gần nhất
    const left = p.x - b.minX;
    const right = b.maxX - p.x;
    const back = p.z - b.minZ;
    const front = b.maxZ - p.z;
    const least = Math.min(left, right, back, front);
    if (least === left) p.x = b.minX - radius;
    else if (least === right) p.x = b.maxX + radius;
    else if (least === back) p.z = b.minZ - radius;
    else p.z = b.maxZ + radius;
  }
}
