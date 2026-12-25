import { create } from 'zustand';

/**
 * Hàng đợi câu thoại của Huy. Chỉ giữ id câu; nội dung nằm ở src/content/dialogue.ts.
 * Đang có câu thì người xem không làm gì khác được (như hội thoại trong game, Huy yêu cầu 24/12/2026):
 * nhấn chuột, chạm hoặc Space/Enter/E để sang câu kế, hết câu mới đi lại được.
 */
type DialogueState = {
  lines: readonly string[];
  /** Chữ của câu đang hiện còn chạy (NPC mấp máy miệng); chạy xong thì ngậm miệng cười. */
  speaking: boolean;
  setSpeaking: (speaking: boolean) => void;
  /** Nói các câu này, thay câu đang nói. */
  say: (ids: readonly string[]) => void;
  /** Sang câu kế tiếp (hết thì đóng khung chat). */
  next: () => void;
  clear: () => void;
};

export const useDialogue = create<DialogueState>()((set, get) => ({
  lines: [],
  speaking: false,
  setSpeaking: (speaking) => {
    if (get().speaking !== speaking) set({ speaking });
  },
  say: (ids) => set({ lines: [...ids] }),
  next: () => set({ lines: get().lines.slice(1) }),
  clear: () => {
    if (get().lines.length > 0) set({ lines: [], speaking: false });
  },
}));

/** Đang có câu thoại: khóa di chuyển, nhìn, tương tác (xem isTalking trong LabCanvas, LabOverlay, useHotkeys). */
export const isTalking = (s: Pick<DialogueState, 'lines'>): boolean => s.lines.length > 0;
