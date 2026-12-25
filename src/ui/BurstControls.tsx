import { robots } from '../content/robots';
import type { Locale } from '../content/types';
import { ui } from '../content/ui';
import { visibleItems } from '../content/visibility';
import { ROBOT_ORDER, useExperience } from '../state/experience';
import styles from './Overlay.module.css';

const shownRobots = visibleItems(robots);

/** Nút rã robot luân phiên trong chế độ xem bàn robotics. */
export function BurstControls({ locale }: { locale: Locale }) {
  const active = useExperience((s) => s.burstRobot);
  const cycle = useExperience((s) => s.burstCycle);
  const { burstNext, reassemble } = useExperience.getState();
  const next = ROBOT_ORDER[cycle % ROBOT_ORDER.length] ?? ROBOT_ORDER[0];
  // Robot chưa được duyệt thì không hiện tên (bản production)
  const nextName = shownRobots.find((r) => r.id === next)?.name[locale];

  return (
    <div className={styles.burstBar}>
      {active ? (
        <>
          <button type="button" className={styles.primarySmall} onClick={reassemble}>
            {ui.burst.reassemble[locale]}
          </button>
          <button type="button" className={styles.chip} onClick={burstNext}>
            {ui.burst.next[locale]}
            {nextName ? `: ${nextName}` : ''}
          </button>
        </>
      ) : (
        <button type="button" className={styles.primarySmall} onClick={burstNext}>
          {ui.burst.start[locale]}
          {nextName ? `: ${nextName}` : ''}
        </button>
      )}
    </div>
  );
}
