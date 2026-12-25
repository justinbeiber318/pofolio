import { create } from 'zustand';
import type { WebBlockId } from '../world/burst/webBlockIds';

/**
 * Máy trạng thái của trải nghiệm 3D. Chỉ đổi qua các action dưới đây.
 *
 * | Trạng thái  | Di chuyển | Đi tới                         |
 * | outside     | khóa      | explore                        |
 * | explore     | có        | robotView, screenView, menu    |
 * | robotView   | khóa      | explore, menu                  |
 * | screenView  | khóa      | webBurst, explore, menu        |
 * | webBurst    | khóa      | screenView, explore, menu      |
 *   (trong webBurst có thể đang zoom vào một khối kỹ năng: webBlock khác null)
 * | menu        | khóa      | trạng thái ngay trước đó       |
 * Sẽ thêm projectGallery (Xem kỹ hơn, từ screenView) khi có ảnh sản phẩm thật.
 */
export type ViewTarget = 'robot' | 'screen';
/** Thứ tự rã luân phiên ba robot trên bàn (khớp ROBOT_SPOTS trong layout.ts). */
export const ROBOT_ORDER = ['sensor_car', 'brick_rover', 'leg_bot'] as const;
export type RobotKey = (typeof ROBOT_ORDER)[number];
export type Mode = 'outside' | 'explore' | 'robotView' | 'screenView' | 'webBurst' | 'menu';
export type MenuPanel = 'pause' | 'help';
type Resting = Exclude<Mode, 'menu'>;
export type GuideStop = 'robot' | 'screen';

const VIEW_MODE: Record<ViewTarget, Mode> = { robot: 'robotView', screen: 'screenView' };

type ExperienceState = {
  mode: Mode;
  /** Trạng thái để quay về khi đóng menu. */
  previous: Resting;
  menuPanel: MenuPanel;
  /** Trợ giúp được mở từ màn tạm dừng: Esc quay lại tạm dừng thay vì đóng hẳn. */
  helpFromPause: boolean;
  doorOpen: boolean;
  /** Vật người xem đang nhìn và đủ gần để tương tác. */
  focus: ViewTarget | null;
  /** Đã xem khu nào, để Huy biết nên nói gì. */
  visited: Record<ViewTarget, boolean>;
  /** Robot đang rã (chỉ trong robotView), null là cả ba đang đứng yên. */
  burstRobot: RobotKey | null;
  /** Lần nhấn rã tới sẽ rã robot thứ mấy trong ROBOT_ORDER. */
  burstCycle: number;
  /** Robot đã được rã ít nhất một lần. Đủ ba con thì Huy dẫn sang màn hình dự án. */
  burstSeen: readonly RobotKey[];
  /** Khối kỹ năng web đang zoom vào xem chi tiết (chỉ trong webBurst). */
  webBlock: WebBlockId | null;
  /** NPC Huy đang dẫn người xem tới đâu. Sang 'screen' khi đã rã đủ ba robot và rời bàn robotics. */
  guideTo: GuideStop;
  /**
   * Người xem tự đi sang màn hình trước khi xem robot: Huy đi theo sang màn hình (guideTo 'screen'),
   * xem xong thì rủ quay lại bàn robotics.
   */
  guideFollow: boolean;
  /** Slide dự án đang xem. Số đếm tăng giảm thoải mái, nơi dùng lấy theo số dự án đang hiện (chia lấy dư). */
  slideIndex: number;

  openDoor: () => void;
  setFocus: (focus: ViewTarget | null) => void;
  enterView: (target: ViewTarget) => void;
  exitView: () => void;
  /** Rã robot kế tiếp (luân phiên). Robot đang rã (nếu có) tự ráp lại. */
  burstNext: () => void;
  /** Ráp robot đang rã về chỗ cũ. */
  reassemble: () => void;
  /** Sang slide trước (-1) hoặc slide sau (1). Chỉ khi đang xem màn hình. */
  changeSlide: (step: 1 | -1) => void;
  /** Rã slide đang xem thành mảnh. Quay lại màn hình (closeTop) thì ráp lại. */
  burstProject: () => void;
  /** Zoom vào một khối kỹ năng khi slide đã rã. */
  openWebBlock: (id: WebBlockId) => void;
  /** Huy dẫn sang màn hình dự án (chỉ khi đã rã đủ ba robot). */
  guideToScreen: () => void;
  /** Người xem tới gần màn hình khi Huy còn đang dẫn tới bàn robotics (chưa rã đủ ba robot): Huy đi theo. */
  followToScreen: () => void;
  /** Thôi đi theo, Huy quay lại dẫn tới bàn robotics. */
  stopFollow: () => void;
  openMenu: (panel: MenuPanel) => void;
  showHelp: () => void;
  /** Đóng lớp trên cùng: trợ giúp về tạm dừng, tạm dừng thì đóng menu, đang xem thì ra ngoài. */
  closeTop: () => void;
  closeMenu: () => void;
};

const initial = {
  mode: 'outside' as Mode,
  previous: 'outside' as Resting,
  menuPanel: 'pause' as MenuPanel,
  helpFromPause: false,
  doorOpen: false,
  focus: null as ViewTarget | null,
  visited: { robot: false, screen: false },
  burstRobot: null as RobotKey | null,
  burstCycle: 0,
  burstSeen: [] as readonly RobotKey[],
  webBlock: null as WebBlockId | null,
  guideTo: 'robot' as GuideStop,
  guideFollow: false,
  slideIndex: 0,
};

export const isViewMode = (mode: Mode): mode is 'robotView' | 'screenView' | 'webBurst' =>
  mode === 'robotView' || mode === 'screenView' || mode === 'webBurst';

export const viewTargetOf = (mode: Mode): ViewTarget | null =>
  mode === 'robotView' ? 'robot' : mode === 'screenView' || mode === 'webBurst' ? 'screen' : null;

export const useExperience = create<ExperienceState>()((set, get) => ({
  ...initial,

  openDoor: () => {
    if (get().mode !== 'outside') return;
    set({ mode: 'explore', doorOpen: true });
  },

  setFocus: (focus) => {
    if (get().focus !== focus) set({ focus });
  },

  enterView: (target) => {
    if (get().mode !== 'explore') return;
    // Đang đi theo mà người xem vào bàn robotics: Huy về lại chặng bàn robotics
    const backToRobot = target === 'robot' && get().guideFollow;
    set({
      mode: VIEW_MODE[target],
      focus: null,
      visited: { ...get().visited, [target]: true },
      ...(backToRobot ? { guideFollow: false, guideTo: 'robot' as GuideStop } : {}),
    });
  },

  exitView: () => {
    if (!isViewMode(get().mode)) return;
    // Ra khỏi chế độ xem thì robot đang rã ráp lại
    set({ mode: 'explore', burstRobot: null, webBlock: null });
  },

  burstNext: () => {
    const { mode, burstCycle } = get();
    if (mode !== 'robotView') return;
    const robot = ROBOT_ORDER[burstCycle % ROBOT_ORDER.length] ?? null;
    const seen = get().burstSeen;
    set({
      burstRobot: robot,
      burstCycle: (burstCycle + 1) % ROBOT_ORDER.length,
      burstSeen: robot && !seen.includes(robot) ? [...seen, robot] : seen,
    });
  },

  reassemble: () => {
    if (get().burstRobot !== null) set({ burstRobot: null });
  },

  changeSlide: (step) => {
    if (get().mode !== 'screenView') return;
    set({ slideIndex: get().slideIndex + step });
  },

  burstProject: () => {
    if (get().mode !== 'screenView') return;
    set({ mode: 'webBurst', webBlock: null });
  },

  guideToScreen: () => {
    if (get().guideTo === 'screen' || get().burstSeen.length < ROBOT_ORDER.length) return;
    set({ guideTo: 'screen' });
  },

  followToScreen: () => {
    const s = get();
    if (s.guideFollow || s.guideTo !== 'robot' || robotsDone(s)) return;
    set({ guideFollow: true, guideTo: 'screen' });
  },

  stopFollow: () => {
    if (!get().guideFollow) return;
    set({ guideFollow: false, guideTo: 'robot' });
  },

  openWebBlock: (id) => {
    if (get().mode !== 'webBurst' || get().webBlock === id) return;
    set({ webBlock: id });
  },

  openMenu: (panel) => {
    const { mode } = get();
    if (mode === 'menu') {
      set({ menuPanel: panel, helpFromPause: false });
      return;
    }
    set({ mode: 'menu', previous: mode, menuPanel: panel, helpFromPause: false });
  },

  showHelp: () => {
    const { mode, menuPanel } = get();
    if (mode !== 'menu') return get().openMenu('help');
    set({ menuPanel: 'help', helpFromPause: menuPanel === 'pause' });
  },

  closeTop: () => {
    const { mode, menuPanel, helpFromPause } = get();
    // Đang rã thì Esc ráp lại trước, Esc lần nữa mới ra khỏi chế độ xem
    if (mode === 'robotView' && get().burstRobot !== null) return get().reassemble();
    // Đang zoom vào một khối thì Esc lùi ra; đang rã dự án thì Esc ráp lại, về màn hình
    if (mode === 'webBurst' && get().webBlock !== null) return set({ webBlock: null });
    if (mode === 'webBurst') return set({ mode: 'screenView' });
    if (isViewMode(mode)) return get().exitView();
    if (mode !== 'menu') return;
    if (menuPanel === 'help' && helpFromPause) set({ menuPanel: 'pause', helpFromPause: false });
    else get().closeMenu();
  },

  closeMenu: () => {
    if (get().mode !== 'menu') return;
    set({ mode: get().previous, helpFromPause: false });
  },
}));

/** Chỉ dùng trong test. */
export function resetExperience(): void {
  useExperience.setState({ ...initial, visited: { robot: false, screen: false }, burstRobot: null, burstCycle: 0, burstSeen: [], webBlock: null, guideTo: 'robot', guideFollow: false, slideIndex: 0 });
}

/** Người xem có được đi lại không. */
export const canMove = (mode: Mode): boolean => mode === 'explore';

/** Đã rã đủ ba robot. */
export const robotsDone = (s: Pick<ExperienceState, 'burstSeen'>): boolean => s.burstSeen.length >= ROBOT_ORDER.length;
