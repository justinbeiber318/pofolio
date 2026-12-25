import { Quaternion, Vector3 } from 'three';

/**
 * Chỗ camera khi zoom vào một khối kỹ năng web (WebBurst ghi khi chọn khối, CameraRig đọc và trộn theo
 * cameraState.zoomBlend). Tạo một lần ở cấp module, sửa thẳng, không tạo object mỗi khung hình.
 */
export const zoomPose = {
  position: new Vector3(),
  look: new Vector3(),
  /** Hướng của camera zoom: khối đang xem quay mặt theo hướng này. */
  facing: new Quaternion(),
};
