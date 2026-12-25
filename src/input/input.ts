/**
 * Object input chung. Bàn phím, chuột và cần xoay đều ghi vào đây,
 * bộ di chuyển chỉ đọc, không cần biết đang dùng thiết bị nào.
 */
export const input = {
  moveX: 0, // -1 trái, 1 phải
  moveY: 0, // -1 lùi, 1 tiến
  turn: 0, // -1 xoay trái, 1 xoay phải (phím mũi tên)
  lookX: 0, // radian cộng dồn, bộ di chuyển đọc xong thì đặt về 0
  lookY: 0,
};

export type Input = typeof input;

export function resetInput(): void {
  input.moveX = input.moveY = input.turn = input.lookX = input.lookY = 0;
}
