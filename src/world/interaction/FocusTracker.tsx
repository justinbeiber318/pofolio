import { useEffect } from 'react';
import { useExperience } from '../../state/experience';
import { playerPose } from '../player/pose';
import { cameraState } from './cameraState';
import { findFocus } from './targets';

const INTERVAL_MS = 100;

/**
 * Dò vật người xem đang nhìn, 10 lần mỗi giây (không chạy trong useFrame).
 * Chỉ báo store khi vật thay đổi, nên không làm React vẽ lại mỗi khung hình.
 */
export function FocusTracker() {
  useEffect(() => {
    const id = window.setInterval(() => {
      const { mode, setFocus } = useExperience.getState();
      const free = mode === 'explore' && cameraState.blend === 0;
      setFocus(free ? findFocus(playerPose.x, playerPose.z, playerPose.yaw) : null);
    }, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, []);
  return null;
}
