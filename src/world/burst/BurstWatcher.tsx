import { useEffect } from 'react';
import { useBurstLabels } from '../../state/burstLabels';
import { useExperience } from '../../state/experience';
import { cameraState } from '../interaction/cameraState';
import { burstProgress, LABEL_AT, labelCache } from './RobotBurst';
import { WEB_LABEL_AT, webBurst } from './WebBurst';

/**
 * Báo bảng kỹ năng cần hiện cho lớp DOM (robot đang rã hoặc slide dự án đang rã), 10 lần mỗi giây,
 * ngoài useFrame, chỉ khi thay đổi. Một chỗ duy nhất để hai loại rã không ghi đè nhau.
 */
export function BurstWatcher() {
  useEffect(() => {
    const id = window.setInterval(() => {
      const { burstRobot, mode, webBlock } = useExperience.getState();
      // Đang zoom vào một khối (hoặc đang lùi ra): bảng có đường kẻ chỉ đúng chỗ ở góc nhìn thường nên ẩn đi
      const zooming = webBlock !== null || cameraState.zoomBlend > 0;
      const { setLabels } = useBurstLabels.getState();
      if (burstRobot && burstProgress[burstRobot] >= LABEL_AT) setLabels(labelCache[burstRobot]);
      else if (mode === 'webBurst' && !zooming && webBurst.progress >= WEB_LABEL_AT && webBurst.labels.length > 0) setLabels(webBurst.labels);
      else setLabels(null);
    }, 100);
    return () => {
      window.clearInterval(id);
      useBurstLabels.getState().setLabels(null);
    };
  }, []);
  return null;
}
