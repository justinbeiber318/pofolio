import { useEffect } from 'react';
import { audioDebug, audioState } from '../audio/audioCore';
import { useDialogue } from '../state/dialogue';
import { useExperience, type RobotKey } from '../state/experience';
import { perfStats } from '../state/perfStats';
import { renderTier, useSettings } from '../state/settings';
import { playerPose, setPlayerPose } from './player/pose';
import { burstProgress, rigs } from './burst/RobotBurst';
import { webBurst } from './burst/WebBurst';
import { maxHomeDistance } from './burst/burst';
import { cameraState } from './interaction/cameraState';
import { doorState } from './room/door';
import { guideArrows, huyFace, huyGuide, huyPoint } from './npc/huyState';

/** Hàm chỉ có ở bản dev, để script chụp ảnh và test nhảy tới đúng chỗ. */
type LabDevApi = {
  setPose: (x: number, z: number, yaw: number, pitch: number) => void;
  getPose: () => { x: number; z: number; yaw: number; pitch: number };
  /** Số đo của nửa giây vừa qua: FPS, khung chậm nhất, draw call, tam giác. */
  renderInfo: () => { fps: number; worstFrameMs: number; calls: number; triangles: number };
  quality: () => { choice: string; slow: boolean; tier: string };
  sound: () => { enabled: boolean; created: boolean; state: string; cues: Record<string, number>; schoolyard: string };
  mode: () => string;
  doorProgress: () => number;
  /** 0: camera ở mắt người xem, 1: ở chế độ xem. */
  cameraBlend: () => number;
  /** 0: camera xem bàn, 1: camera ngẩng lên lúc rã. */
  cameraBurstBlend: () => number;
  focus: () => string | null;
  /** Tiến độ rã của robot (0 đứng yên, 1 rã hết) và mảnh xa chỗ cũ nhất (mét). */
  burstProgress: (id: RobotKey) => number;
  burstHomeDistance: (id: RobotKey) => number;
  /** Tiến độ rã slide dự án và mảnh xa chỗ cũ nhất (mét). */
  webBurstProgress: () => number;
  webHomeDistance: () => number;
  /** 0: camera ở chế độ xem màn hình, 1: đã zoom vào khối kỹ năng web. */
  cameraZoomBlend: () => number;
  webBlock: () => string | null;
  /** Các câu thoại đang chờ (id). Rỗng là người xem đi lại được. */
  dialogue: () => readonly string[];
  /** NPC Huy: vị trí, đang đi, đang đợi; số mũi tên chỉ đường trên sàn. */
  npc: () => { x: number; z: number; yaw: number; walking: boolean; waiting: boolean; arrows: number; pointing: number };
  guideTo: () => string;
  guideFollow: () => boolean;
  /** Mặt Huy: độ mở miệng, độ nhắm mắt. Truyền số để giữ nguyên một vẻ mặt (chụp ảnh), null để chạy lại bình thường. */
  npcFace: (talk?: number | null, blink?: number) => { talk: number; blink: number };
  /** Chỗ của khối web trên màn hình (toạ độ -1..1) khi rã slide, để test nhấn thẳng vào khối 3D. */
  webBlockAt: (id: string) => { x: number; y: number } | null;
  burstSeen: () => readonly string[];
};

declare global {
  interface Window {
    __lab?: LabDevApi;
  }
}

export function DevHooks() {
  useEffect(() => {
    window.__lab = {
      setPose: setPlayerPose,
      getPose: () => ({ x: playerPose.x, z: playerPose.z, yaw: playerPose.yaw, pitch: playerPose.pitch }),
      renderInfo: () => ({ ...perfStats }),
      sound: () => ({ enabled: useSettings.getState().sound, created: audioDebug.created, state: audioState(), cues: { ...audioDebug.cues }, schoolyard: audioDebug.schoolyard }),
      quality: () => {
        const q = useSettings.getState();
        return { choice: q.quality, slow: q.slowDevice, tier: renderTier(q) };
      },
      mode: () => useExperience.getState().mode,
      doorProgress: () => doorState.progress,
      cameraBlend: () => cameraState.blend,
      cameraBurstBlend: () => cameraState.burstBlend,
      focus: () => useExperience.getState().focus,
      burstProgress: (id) => burstProgress[id],
      burstHomeDistance: (id) => maxHomeDistance(rigs[id].pieces),
      webBurstProgress: () => webBurst.progress,
      webHomeDistance: () => maxHomeDistance(webBurst.pieces),
      cameraZoomBlend: () => cameraState.zoomBlend,
      webBlock: () => useExperience.getState().webBlock,
      dialogue: () => useDialogue.getState().lines,
      npc: () => ({ x: huyGuide.x, z: huyGuide.z, yaw: huyGuide.yaw, walking: huyGuide.walking, waiting: huyGuide.waiting, arrows: guideArrows.shown, pointing: huyPoint.amount }),
      guideTo: () => useExperience.getState().guideTo,
      guideFollow: () => useExperience.getState().guideFollow,
      npcFace: (talk, blink = 0) => {
        if (talk === null) huyFace.frozen = false;
        else if (talk !== undefined) Object.assign(huyFace, { talk, blink, frozen: true });
        return { talk: huyFace.talk, blink: huyFace.blink };
      },
      webBlockAt: (id) => {
        const label = webBurst.labels.find((l) => l.key === `web:${id}`);
        return label ? { x: label.x, y: label.y } : null;
      },
      burstSeen: () => useExperience.getState().burstSeen,
    };
    return () => {
      delete window.__lab;
    };
  }, []);

  return null;
}
