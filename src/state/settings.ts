import { create } from 'zustand';
import type { Locale } from '../content/types';

/** Cách điều khiển, theo lần chạm hoặc phím gần nhất. */
export type ControlScheme = 'pointer' | 'touch';

/**
 * Chất lượng đồ họa người xem chọn (M6.4). `auto`: theo máy, máy chạy chậm thì tự hạ xuống thấp.
 * Mức thấp: vẽ ở độ phân giải 1, ẩn học sinh ngoài sân (bớt khoảng 11 lần vẽ).
 */
export type QualityChoice = 'auto' | 'high' | 'low';
export type RenderTier = 'high' | 'low';

const QUALITY_ORDER: readonly QualityChoice[] = ['auto', 'high', 'low'];

type SettingsState = {
  /** null nghĩa là người xem chưa chọn ngôn ngữ, phải hiện màn chọn trước khi vào. */
  locale: Locale | null;
  scheme: ControlScheme;
  quality: QualityChoice;
  /** Đo thấy máy chạy chậm (chỉ có tác dụng khi chọn `auto`). Giữ tới hết phiên, không bật lại. */
  slowDevice: boolean;
  /**
   * Âm thanh (M6.3). Bật sẵn (Huy quyết định 24/12/2026): tiếng bắt đầu từ cú nhấn đầu tiên (chọn ngôn ngữ),
   * vì trình duyệt không cho phát trước đó. Người xem tắt được trong menu.
   */
  sound: boolean;
  chooseLocale: (locale: Locale) => void;
  setScheme: (scheme: ControlScheme) => void;
  /** Tự động → Cao → Thấp → Tự động. */
  cycleQuality: () => void;
  markSlow: () => void;
  toggleSound: () => void;
};

/** Đoán ban đầu theo loại con trỏ chính. Đổi ngay khi người xem chạm hoặc bấm phím. */
function initialScheme(): ControlScheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'pointer';
  return window.matchMedia('(pointer: coarse)').matches ? 'touch' : 'pointer';
}

/** `?quality=high|low|auto` trên địa chỉ chọn sẵn mức (để test và để thử trên máy thật). */
export function qualityFromUrl(search: string): QualityChoice {
  const value = new URLSearchParams(search).get('quality');
  return value === 'high' || value === 'low' ? value : 'auto';
}

export const renderTier = (s: Pick<SettingsState, 'quality' | 'slowDevice'>): RenderTier =>
  s.quality === 'low' || (s.quality === 'auto' && s.slowDevice) ? 'low' : 'high';

export const useSettings = create<SettingsState>()((set, get) => ({
  locale: null,
  scheme: initialScheme(),
  quality: typeof window === 'undefined' ? 'auto' : qualityFromUrl(window.location.search),
  slowDevice: false,
  sound: true,
  chooseLocale: (locale) => set({ locale }),
  setScheme: (scheme) => {
    if (get().scheme !== scheme) set({ scheme });
  },
  cycleQuality: () => {
    const next = QUALITY_ORDER[(QUALITY_ORDER.indexOf(get().quality) + 1) % QUALITY_ORDER.length] ?? 'auto';
    set({ quality: next });
  },
  markSlow: () => {
    if (!get().slowDevice) set({ slowDevice: true });
  },
  toggleSound: () => set({ sound: !get().sound }),
}));
