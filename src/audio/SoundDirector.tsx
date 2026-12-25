import { useEffect } from 'react';
import { useDialogue } from '../state/dialogue';
import { useExperience } from '../state/experience';
import { useSettings } from '../state/settings';
import { DOOR } from '../world/layout';
import { playerPose } from '../world/player/pose';
import { ambienceLevel, burstCue } from './cues';
import { setAmbienceLevel, startAmbience, stopAmbience } from './ambience';
import { startAudio, suspendAudio } from './audioCore';
import { playAssemble, playBlip, playBurst, playClick } from './synth';

/** Tắt tiếng: dừng tiếng nền và cả bộ âm thanh (không tốn CPU), bật lại thì chạy tiếp. */
function stopAudio(): void {
  stopAmbience();
  suspendAudio();
}

const BLIP_MS = 80;

/**
 * Nối âm thanh với trải nghiệm (M6.3), một chỗ duy nhất: component khác không gọi âm thanh.
 * Bật sẵn: trình duyệt chỉ cho phát sau cú nhấn hoặc phím đầu tiên, nên bắt đầu ngay lúc đó (thường là chọn ngôn ngữ).
 * Người xem tắt được trong menu. Tab ẩn thì tạm dừng.
 */
export function SoundDirector() {
  useEffect(() => {
    const on = () => useSettings.getState().sound;

    let unlocked = false;
    const begin = (confirm: boolean) => {
      void startAudio().then(() => {
        if (!on() || document.hidden) return;
        startAmbience();
        setAmbienceLevel(ambienceLevel(playerPose.z >= DOOR.z));
        if (confirm) playClick();
      });
    };
    // Cú nhấn hoặc phím đầu tiên: trình duyệt cho tạo AudioContext, bắt đầu luôn nếu âm thanh đang bật
    const onFirstGesture = () => {
      if (unlocked) return;
      unlocked = true;
      if (on()) begin(false);
    };
    const gestures = ['pointerdown', 'keydown', 'touchend'] as const;
    for (const type of gestures) document.addEventListener(type, onFirstGesture, true);

    // Bật lại trong menu: store đổi ngay trong cú nhấn nên vẫn trong lúc trình duyệt cho phát
    const offSettings = useSettings.subscribe((now, before) => {
      if (now.sound === before.sound) return;
      if (now.sound) begin(true);
      else stopAudio();
    });

    const offExperience = useExperience.subscribe((now, before) => {
      if (!on()) return;
      const cue = burstCue(before, now);
      if (cue === 'burst') playBurst();
      else if (cue === 'assemble') playAssemble();
    });

    // Bấm nút nào cũng có tiếng tách nhẹ
    const onClick = (event: MouseEvent) => {
      if (on() && event.target instanceof Element && event.target.closest('button')) playClick();
    };
    document.addEventListener('click', onClick, true);

    // Chữ của Huy đang chạy: lách tách cách nhịp; tiếng nền to nhỏ theo chỗ đứng
    let tick = 0;
    const timer = window.setInterval(() => {
      if (!on()) return;
      tick += 1;
      if (useDialogue.getState().speaking && tick % 2 === 0) playBlip();
      if (tick % 3 === 0) setAmbienceLevel(ambienceLevel(playerPose.z >= DOOR.z));
    }, BLIP_MS);

    const onVisibility = () => {
      if (!on()) return;
      if (document.hidden) stopAudio();
      else if (unlocked) begin(false);
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      offSettings();
      offExperience();
      document.removeEventListener('click', onClick, true);
      for (const type of gestures) document.removeEventListener(type, onFirstGesture, true);
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearInterval(timer);
      stopAudio();
    };
  }, []);
  return null;
}
