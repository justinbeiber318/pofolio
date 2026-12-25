/** Radian mỗi pixel chuột. Sau này cho chỉnh trong menu. */
export const MOUSE_SENSITIVITY = 0.0018;

/**
 * Một sự kiện chuột di quá mức này (pixel) là cú nhảy lỗi của trình duyệt khi khóa chuột
 * (hay gặp trên Windows: lúc vừa khóa, hoặc khi Windows tăng tốc chuột), không phải tay người: bỏ qua.
 */
export const SPIKE_PX = 250;
/** Sự kiện bình thường cũng không cho xoay quá mức này một lần, để quay nhanh vẫn kiểm soát được. */
export const MAX_STEP_PX = 120;

/** Đổi độ dời chuột (pixel) thành góc nhìn (radian). Cú nhảy lỗi trả về 0. */
export function lookDelta(movement: number, sensitivity = MOUSE_SENSITIVITY): number {
  if (!Number.isFinite(movement) || Math.abs(movement) > SPIKE_PX) return 0;
  return Math.max(-MAX_STEP_PX, Math.min(MAX_STEP_PX, movement)) * sensitivity;
}
