/**
 * Số đo hiệu năng, cảnh 3D ghi vào mỗi nửa giây (không qua React).
 * Lớp hiển thị ?stats và script đo đọc từ đây.
 */
export const perfStats = {
  fps: 0,
  /** Khung hình chậm nhất trong nửa giây vừa qua, mili giây. */
  worstFrameMs: 0,
  calls: 0,
  triangles: 0,
};
