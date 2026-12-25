import { useEffect } from 'react';
import { useDialogue } from '../state/dialogue';
import { robotsDone, useExperience } from '../state/experience';
import { useSettings } from '../state/settings';

/**
 * Huy nói gì, khi nào (NPC đi tới đâu thì xem world/npc/guide.ts):
 * - mở cửa: chào, chỉ cách đi, rủ tới bàn robotics;
 * - vào từng khu lần đầu: giới thiệu khu đó;
 * - rã đủ ba robot: nhắc bấm Quay lại; rời bàn robotics sau đó: dẫn sang màn hình dự án (Huy yêu cầu 24/12/2026);
 * - người xem tự sang màn hình trước (Huy đi theo): đổi câu giới thiệu, rời màn hình thì rủ quay lại bàn robotics.
 */
export function useDialogueTriggers(): void {
  useEffect(
    () =>
      useExperience.subscribe((now, before) => {
        const { say, clear } = useDialogue.getState();
        if (before.mode === 'outside' && now.mode === 'explore') {
          const controls = useSettings.getState().scheme === 'touch' ? 'controls_touch' : 'controls_pointer';
          say(['greet', controls, 'lead_robot']);
        } else if (now.mode === 'robotView' && before.mode === 'explore') {
          if (!before.visited.robot) say(['robot_intro']);
        } else if (now.mode === 'screenView' && before.mode === 'explore') {
          if (!before.visited.screen) say([now.guideFollow ? 'follow_screen' : 'screen_intro']);
        } else if (now.mode === 'robotView' && robotsDone(now) && !robotsDone(before) && now.guideTo === 'robot') {
          say(['robots_done']);
        } else if (now.mode === 'explore' && before.mode === 'robotView' && robotsDone(now) && now.guideTo === 'robot') {
          now.guideToScreen();
          say(['lead_screen']);
        } else if (now.mode === 'explore' && now.guideFollow && (before.mode === 'screenView' || before.mode === 'webBurst')) {
          now.stopFollow();
          if (!now.visited.robot) say(['lead_robot_back']);
          else clear();
        } else if (now.mode === 'explore' && (before.mode === 'robotView' || before.mode === 'screenView' || before.mode === 'webBurst')) {
          clear();
        }
      }),
    [],
  );
}
