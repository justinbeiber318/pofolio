import type { Locale, Localized, ProjectProgress } from './types';

/** Tên mỗi ngôn ngữ, viết bằng chính ngôn ngữ đó. */
export const languageNames: Record<Locale, string> = {
  vi: 'Tiếng Việt',
  en: 'English',
};

export const locales: readonly Locale[] = ['vi', 'en'];

export const ui = {
  siteName: 'STEM Lab',
  gatePrompt: {
    vi: 'Chọn ngôn ngữ để vào phòng',
    en: 'Choose a language to enter',
  },
  draftBadge: { vi: 'Bản nháp', en: 'Draft' },
  loading: { vi: 'Đang mở phòng lab…', en: 'Opening the lab…' },
  labCanvasLabel: {
    vi: 'Phòng STEM Lab 3D của Huy, có bàn robotics và màn hình lớn',
    en: "Huy's 3D STEM Lab with a robotics table and a big screen",
  },
  languageSwitchLabel: { vi: 'Đổi ngôn ngữ', en: 'Change language' },
  sections: {
    projects: { vi: 'Dự án web', en: 'Web projects' },
    robots: { vi: 'Robotics', en: 'Robotics' },
    contact: { vi: 'Liên hệ', en: 'Contact' },
  },
  project: {
    problem: { vi: 'Vấn đề', en: 'Problem' },
    myRole: { vi: 'Phần mình làm', en: 'My role' },
    features: { vi: 'Tính năng', en: 'Features' },
    stack: { vi: 'Công nghệ', en: 'Tech stack' },
    evidence: { vi: 'Bằng chứng', en: 'Evidence' },
    skills: { vi: 'Kỹ năng', en: 'Skills' },
  },
  progress: {
    concept: { vi: 'Ý tưởng', en: 'Concept' },
    'in-progress': { vi: 'Đang làm', en: 'In progress' },
    completed: { vi: 'Đã xong', en: 'Completed' },
    deployed: { vi: 'Đã chạy thật', en: 'Deployed' },
  } satisfies Record<ProjectProgress, Localized>,
  newTab: { vi: '(mở tab mới)', en: '(opens in a new tab)' },
  start: {
    openDoor: { vi: 'Mở cửa', en: 'Open the door' },
    hintPointer: { vi: 'WASD hoặc phím mũi tên để đi · chuột để nhìn', en: 'WASD or arrow keys to move · mouse to look' },
    hintTouch: { vi: 'Cần xoay bên trái để đi · vuốt bên phải để nhìn', en: 'Left stick to move · swipe on the right to look' },
  },
  hud: {
    pause: { vi: 'Tạm dừng', en: 'Pause' },
    help: { vi: 'Trợ giúp', en: 'Help' },
    lookHint: { vi: 'Nhấn vào cảnh để nhìn bằng chuột · Esc để tạm dừng', en: 'Click the scene to look around · Esc to pause' },
  },
  menu: {
    paused: { vi: 'Tạm dừng', en: 'Paused' },
    resume: { vi: 'Tiếp tục', en: 'Resume' },
    help: { vi: 'Cách điều khiển', en: 'Controls' },
    back: { vi: 'Quay lại', en: 'Back' },
    close: { vi: 'Đóng', en: 'Close' },
    quality: { vi: 'Đồ họa', en: 'Graphics' },
    qualityValue: {
      auto: { vi: 'Tự động', en: 'Auto' },
      high: { vi: 'Cao', en: 'High' },
      low: { vi: 'Thấp', en: 'Low' },
    },
    /** Đang để Tự động nhưng máy chậm nên đã hạ xuống thấp. */
    qualityAutoLow: { vi: 'Tự động (đang thấp)', en: 'Auto (now low)' },
    sound: { vi: 'Âm thanh', en: 'Sound' },
    soundOn: { vi: 'Bật', en: 'On' },
    soundOff: { vi: 'Tắt', en: 'Off' },
  },
  targets: {
    robot: { vi: 'Bàn robotics', en: 'Robotics table' },
    screen: { vi: 'Màn hình dự án', en: 'Project screen' },
  },
  interact: {
    hintPointer: { vi: 'Nhấn E hoặc nhấn chuột để xem', en: 'Press E or click to look closer' },
    button: { vi: 'Xem', en: 'View' },
  },
  view: {
    back: { vi: 'Quay lại', en: 'Back' },
  },
  slides: {
    prev: { vi: 'Slide trước', en: 'Previous' },
    next: { vi: 'Slide tiếp', en: 'Next' },
    burst: { vi: 'Rã dự án', en: 'Take the project apart' },
    reassemble: { vi: 'Ráp lại', en: 'Put back together' },
    pickBlock: { vi: 'Nhấn vào một khối để xem chi tiết', en: 'Click a block to see the details' },
    pickBlockTouch: { vi: 'Chạm vào một khối để xem chi tiết', en: 'Tap a block to see the details' },
    closeBlock: { vi: 'Quay lại', en: 'Back' },
  },
  burst: {
    start: { vi: 'Rã', en: 'Take apart' },
    reassemble: { vi: 'Ráp lại', en: 'Put back together' },
    next: { vi: 'Rã con tiếp', en: 'Next robot' },
  },
  dialogue: {
    skip: { vi: 'Nhấn để xem hết câu, nhấn lần nữa để sang câu tiếp', en: 'Tap to show the whole line, tap again for the next one' },
    continue: { vi: 'Nhấn chuột để tiếp tục', en: 'Click to continue' },
    continueTouch: { vi: 'Chạm để tiếp tục', en: 'Tap to continue' },
  },
  helpRows: {
    pointer: [
      { keys: { vi: 'E, nhấn chuột', en: 'E, click' }, action: { vi: 'Xem kỹ vật đang nhìn', en: 'Look closer at what you face' } },
      { keys: { vi: 'W A S D, ↑ ↓', en: 'W A S D, ↑ ↓' }, action: { vi: 'Đi tới, lùi, sang ngang', en: 'Move and strafe' } },
      { keys: { vi: '← →', en: '← →' }, action: { vi: 'Xoay người', en: 'Turn' } },
      { keys: { vi: 'Chuột', en: 'Mouse' }, action: { vi: 'Nhìn quanh (nhấn vào cảnh trước)', en: 'Look around (click the scene first)' } },
      { keys: { vi: 'Esc', en: 'Esc' }, action: { vi: 'Tạm dừng, đóng bảng, ra khỏi chế độ xem', en: 'Pause, close panels, leave a close-up' } },
      { keys: { vi: 'H', en: 'H' }, action: { vi: 'Mở hoặc đóng trợ giúp', en: 'Open or close help' } },
    ],
    touch: [
      { keys: { vi: 'Cần xoay trái', en: 'Left stick' }, action: { vi: 'Đi', en: 'Move' } },
      { keys: { vi: 'Vuốt nửa phải', en: 'Swipe right half' }, action: { vi: 'Nhìn quanh', en: 'Look around' } },
      { keys: { vi: 'Nút Xem', en: 'View button' }, action: { vi: 'Xem kỹ vật đang nhìn', en: 'Look closer at what you face' } },
      { keys: { vi: 'Nút Tạm dừng', en: 'Pause button' }, action: { vi: 'Tạm dừng', en: 'Pause' } },
    ],
  },
} as const;
