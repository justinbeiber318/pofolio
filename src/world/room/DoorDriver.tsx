import { useFrame } from '@react-three/fiber';
import { useExperience } from '../../state/experience';
import { doorState, prefersReducedMotion, stepDoor } from './door';

const REDUCED = prefersReducedMotion();

/** Chạy tiến độ mở cửa. Luôn được gắn, kể cả khi mô hình phòng chưa tải hoặc bị lỗi. */
export function DoorDriver() {
  useFrame((_, delta) => {
    doorState.progress = stepDoor(doorState.progress, useExperience.getState().doorOpen, delta, REDUCED);
  });
  return null;
}
