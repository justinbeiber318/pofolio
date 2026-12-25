import { useFrame } from '@react-three/fiber';
import { Euler, Matrix4, PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { useExperience, viewTargetOf } from '../../state/experience';
import { PLAYER } from '../player/movement';
import { playerPose } from '../player/pose';
import { prefersReducedMotion } from '../room/door';
import { burstPose, viewPose } from './cameraViews';
import { cameraState, easeInOut, stepBlend } from './cameraState';
import { zoomPose } from './zoomPose';

const REDUCED = prefersReducedMotion();
const eyePos = new Vector3();
const eyeQuat = new Quaternion();
const eyeEuler = new Euler(0, 0, 0, 'YXZ');
const viewPos = new Vector3();
const viewLook = new Vector3();
const viewQuat = new Quaternion();
const burstPos = new Vector3();
const burstLook = new Vector3();
const look = new Matrix4();
const UP = new Vector3(0, 1, 0);

/**
 * Đặt camera mỗi khung hình: theo mắt người xem, hoặc bay tới chế độ xem robot, màn hình.
 * Camera chỉ tự chạy khi vào hoặc ra chế độ xem (kể cả zoom vào khối kỹ năng web). Không tạo object, không setState.
 */
export function CameraRig() {
  useFrame(({ camera, size }, delta) => {
    const { mode, previous, burstRobot, webBlock } = useExperience.getState();
    // Mở menu khi đang xem thì camera vẫn ở chế độ xem
    const resting = mode === 'menu' ? previous : mode;
    const target = viewTargetOf(resting);
    if (target) cameraState.target = target;
    cameraState.blend = stepBlend(cameraState.blend, target !== null, delta, REDUCED);
    cameraState.burstBlend = stepBlend(cameraState.burstBlend, target === 'robot' && burstRobot !== null, delta, REDUCED);
    cameraState.zoomBlend = stepBlend(cameraState.zoomBlend, resting === 'webBurst' && webBlock !== null, delta, REDUCED);

    cameraState.fov = camera instanceof PerspectiveCamera ? camera.fov : 55;
    cameraState.aspect = size.width / Math.max(1, size.height);

    const p = playerPose;
    eyePos.set(p.x, PLAYER.eye, p.z);
    eyeQuat.setFromEuler(eyeEuler.set(p.pitch, p.yaw, 0, 'YXZ'));

    if (cameraState.blend <= 0 || !cameraState.target) {
      camera.position.copy(eyePos);
      camera.quaternion.copy(eyeQuat);
      return;
    }
    const fov = camera instanceof PerspectiveCamera ? camera.fov : 55;
    const aspect = size.width / Math.max(1, size.height);
    viewPose(cameraState.target, fov, aspect, viewPos, viewLook);
    // Đang rã: ngẩng lên khoảng không phía trên bàn
    if (cameraState.target === 'robot' && cameraState.burstBlend > 0) {
      burstPose(burstPos, burstLook);
      const b = easeInOut(cameraState.burstBlend);
      viewPos.lerp(burstPos, b);
      viewLook.lerp(burstLook, b);
    }
    // Đang zoom vào một khối kỹ năng web
    if (cameraState.target === 'screen' && cameraState.zoomBlend > 0) {
      const z = easeInOut(cameraState.zoomBlend);
      viewPos.lerp(zoomPose.position, z);
      viewLook.lerp(zoomPose.look, z);
    }
    viewQuat.setFromRotationMatrix(look.lookAt(viewPos, viewLook, UP));
    const t = easeInOut(cameraState.blend);
    camera.position.lerpVectors(eyePos, viewPos, t);
    camera.quaternion.slerpQuaternions(eyeQuat, viewQuat, t);
  });

  return null;
}
