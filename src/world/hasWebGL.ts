/** Máy có vẽ được WebGL không. Không thì dùng trang 2D. */
export function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    if (!gl) return false;
    // Trả lại context thử ngay, trình duyệt giới hạn số context mở cùng lúc.
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}
