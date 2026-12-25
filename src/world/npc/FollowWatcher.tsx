import { useEffect } from 'react';
import { useExperience } from '../../state/experience';
import { DOOR } from '../layout';
import { playerPose } from '../player/pose';
import { createFollowWatch, followChange } from './follow';

/**
 * Xem người xem có tự đi sang màn hình trước không (Huy yêu cầu 24/12/2026), 10 lần mỗi giây, ngoài useFrame.
 * Chỉ khi đang đi lại trong phòng; đổi trạng thái qua action của store.
 */
export function FollowWatcher() {
  useEffect(() => {
    const watch = createFollowWatch();
    const id = window.setInterval(() => {
      const { mode, doorOpen, guideFollow, followToScreen, stopFollow } = useExperience.getState();
      if (mode !== 'explore' || !doorOpen || playerPose.z >= DOOR.z) return;
      const change = followChange(watch, guideFollow, playerPose);
      if (change === 'follow') followToScreen();
      else if (change === 'stop') stopFollow();
    }, 100);
    return () => window.clearInterval(id);
  }, []);
  return null;
}
