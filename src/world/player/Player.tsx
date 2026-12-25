import { useFrame } from '@react-three/fiber';
import { input } from '../../input/input';
import { studentColliders } from '../campus/studentColliders';
import { cameraState } from '../interaction/cameraState';
import { collidersClosed, collidersOpen } from '../layout';
import { DOOR_PASSABLE, doorState } from '../room/door';
import { stepPlayer } from './movement';
import { playerPose } from './pose';

/**
 * Cập nhật vị trí người xem mỗi khung hình. Camera do CameraRig đặt.
 * Chỉ đi được khi đang explore và camera đã về hẳn mắt người xem. Không tạo object, không setState.
 */
export function Player({ enabled }: { enabled: boolean }) {
  useFrame((_, delta) => {
    const p = playerPose;
    if (enabled && cameraState.blend === 0) {
      const boxes = doorState.progress >= DOOR_PASSABLE ? collidersOpen : collidersClosed;
      stepPlayer(p, input, delta, boxes, studentColliders);
    } else {
      // Bị khóa di chuyển: đứng yên, bỏ phần nhìn dồn lại để mở ra không bị giật
      p.vx = p.vz = 0;
      input.lookX = input.lookY = 0;
    }
  });

  return null;
}
