/**
 * Khóa chuột dùng chung cho cảnh 3D và các nút DOM. Khóa trên <body> để nút nào cũng gọi được.
 * Chỉ gọi requestLock() trong sự kiện nhấn của người xem.
 * Xin dữ liệu chuột thô (unadjustedMovement): không bị Windows tăng tốc, ít cú nhảy lỗi.
 * Trình duyệt không hỗ trợ thì khóa kiểu thường.
 */
export function requestLock(): void {
  const plain = () => {
    try {
      Promise.resolve(document.body.requestPointerLock()).catch(() => undefined);
    } catch {
      // Bị từ chối: vẫn giữ chuột và kéo để nhìn được.
    }
  };
  try {
    // Một số trình duyệt trả Promise, một số không trả gì, một số ném lỗi.
    const result = document.body.requestPointerLock({ unadjustedMovement: true });
    Promise.resolve(result).catch((error: unknown) => {
      // Không hỗ trợ chuột thô thì thử lại kiểu thường; bị từ chối vì lý do khác thì thôi
      if (error instanceof DOMException && error.name === 'NotSupportedError') plain();
    });
  } catch {
    plain();
  }
}

/** Nhả chuột chủ động (mở menu, vào chế độ xem robot, màn hình). */
export function releaseLock(): void {
  if (document.pointerLockElement) document.exitPointerLock();
}

export function isLocked(): boolean {
  return document.pointerLockElement !== null;
}
