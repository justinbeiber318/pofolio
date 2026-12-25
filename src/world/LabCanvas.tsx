import { Suspense, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { PerspectiveCamera } from 'three';
import type { Locale } from '../content/types';
import { ui } from '../content/ui';
import { isTalking, useDialogue } from '../state/dialogue';
import { canMove, useExperience } from '../state/experience';
import { renderTier, useSettings } from '../state/settings';
import { applyFov } from './camera';
import { Students } from './campus/Students';
import { BurstWatcher } from './burst/BurstWatcher';
import { RobotBurst } from './burst/RobotBurst';
import { WebBurst } from './burst/WebBurst';
import { ScreenRectWatcher } from './screen/ScreenRectWatcher';
import { ScreenSlide } from './screen/ScreenSlide';
import { Controls } from './Controls';
import { DevHooks } from './DevHooks';
import { CameraRig } from './interaction/CameraRig';
import { FocusTracker } from './interaction/FocusTracker';
import { Lighting } from './Lighting';
import { FollowWatcher } from './npc/FollowWatcher';
import { Huy } from './npc/Huy';
import { blocks } from './layout';
import { PerfProbe } from './PerfProbe';
import { Player } from './player/Player';
import { QUALITY } from './quality';
import { QualityWatcher } from './QualityWatcher';
import { DoorDriver } from './room/DoorDriver';
import { ModelBoundary } from './room/ModelBoundary';
import { Room } from './room/Room';
import { RoomModel } from './room/RoomModel';
import styles from './LabCanvas.module.css';

/** Đổi góc nhìn theo tỉ lệ khung hình, để màn dọc không cắt mất hai bên phòng. */
function ResponsiveFov() {
  const camera = useThree((s) => s.camera);
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  useEffect(() => {
    if (camera instanceof PerspectiveCamera) applyFov(camera, aspect);
  }, [camera, aspect]);
  return null;
}

const openBlocks = blocks.filter((b) => !b.door);

/** Phòng khối xám: hiện khi đang tải mô hình hoặc mô hình lỗi. Cửa mở thì bỏ hai cánh. */
function GreyRoom() {
  const doorOpen = useExperience((s) => s.doorOpen);
  return <Room blocks={doorOpen ? openBlocks : blocks} />;
}

export function LabCanvas({ locale }: { locale: Locale }) {
  // Đang có câu thoại thì đứng yên, không nhìn quanh (như hội thoại trong game)
  const talking = useDialogue(isTalking);
  const moving = useExperience((s) => canMove(s.mode)) && !talking;
  // Mức thấp: độ phân giải 1 và không vẽ học sinh ngoài sân (bớt khoảng 11 lần vẽ)
  const low = useSettings((s) => renderTier(s) === 'low');

  return (
    <div className={styles.lab}>
      <Canvas flat dpr={low ? QUALITY.lowDpr : QUALITY.dpr} camera={{ fov: 55, near: 0.1, far: 120 }} aria-label={ui.labCanvasLabel[locale]} role="img">
        <Lighting />
        {/* Bóng đã nướng sẵn trong lightmap nên không cần bóng đổ thời gian thực */}
        <ModelBoundary fallback={<GreyRoom />}>
          <Suspense fallback={<GreyRoom />}>
            <RoomModel />
          </Suspense>
        </ModelBoundary>
        <RobotBurst />
        <ScreenSlide locale={locale} />
        <WebBurst />
        <BurstWatcher />
        <ScreenRectWatcher />
        {!low && <Students />}
        <Huy />
        <FollowWatcher />
        <DoorDriver />
        {/* Thứ tự useFrame: Player cập nhật vị trí trước, CameraRig đặt camera sau */}
        <Player enabled={moving} />
        <CameraRig />
        <FocusTracker />
        <Controls enabled={moving} />
        <ResponsiveFov />
        <PerfProbe />
        <QualityWatcher />
        {import.meta.env.DEV && <DevHooks />}
      </Canvas>
    </div>
  );
}
