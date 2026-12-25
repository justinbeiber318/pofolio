import type { Locale } from '../content/types';
import { TouchControls } from '../input/TouchControls';
import { useControlScheme } from '../input/useControlScheme';
import { isTalking, useDialogue } from '../state/dialogue';
import { useExperience } from '../state/experience';
import { useSettings } from '../state/settings';
import { DialogueBox } from './DialogueBox';
import { Hud } from './Hud';
import { InteractPrompt } from './InteractPrompt';
import { Menu } from './Menu';
import { StartScreen } from './StartScreen';
import { StatsOverlay } from './StatsOverlay';
import { useDialogueTriggers } from './useDialogueTriggers';
import { useHotkeys } from './useHotkeys';
import { ViewHud } from './ViewHud';

const SHOW_STATS = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('stats');

/** Mọi thứ DOM phủ lên cảnh 3D. Hiện gì là do trạng thái trong store quyết định. */
export function LabOverlay({ locale }: { locale: Locale }) {
  const mode = useExperience((s) => s.mode);
  const scheme = useSettings((s) => s.scheme);
  const talking = useDialogue(isTalking);
  useControlScheme();
  useHotkeys();
  useDialogueTriggers();

  return (
    <>
      {mode === 'outside' && <StartScreen locale={locale} />}
      {mode === 'explore' && scheme === 'touch' && !talking && <TouchControls />}
      {mode === 'explore' && <Hud locale={locale} />}
      {mode === 'explore' && !talking && <InteractPrompt locale={locale} />}
      {(mode === 'robotView' || mode === 'screenView' || mode === 'webBurst') && <ViewHud locale={locale} />}
      {mode !== 'menu' && <DialogueBox locale={locale} />}
      {mode === 'menu' && <Menu locale={locale} />}
      {SHOW_STATS && <StatsOverlay />}
    </>
  );
}
