import type { Box } from '../player/collision';

/** Nửa cạnh hộp va chạm quanh mỗi học sinh trong sân. */
export const STUDENT_HALF = 0.25;

/**
 * Hộp va chạm của học sinh trong sân, Students cập nhật mỗi khung hình (đi dạo thì hộp đi theo).
 * Player đọc cùng với hộp tĩnh. Mảng tạo một lần, chỉ sửa số bên trong.
 */
export const studentColliders: Box[] = [];

export function placeCollider(box: Box, x: number, z: number): void {
  box.minX = x - STUDENT_HALF;
  box.maxX = x + STUDENT_HALF;
  box.minZ = z - STUDENT_HALF;
  box.maxZ = z + STUDENT_HALF;
}
