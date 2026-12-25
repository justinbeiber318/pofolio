import { create } from 'zustand';

/**
 * Một mảnh chính khi rã: khoá `<robot>.<mảnh>` (khớp content/robots.ts), vị trí trên màn hình (-1..1)
 * và bán kính trên màn hình (tính theo nửa chiều cao khung hình = 1), để bảng kỹ năng tránh đè lên mảnh.
 */
export type BurstLabel = { key: string; x: number; y: number; r: number };

type BurstLabelState = {
  labels: readonly BurstLabel[] | null;
  setLabels: (labels: readonly BurstLabel[] | null) => void;
};

/** Nhãn mảnh chính đang hiện. Cảnh 3D chỉ cập nhật khi rã xong hoặc ráp lại (không mỗi khung hình). */
export const useBurstLabels = create<BurstLabelState>()((set, get) => ({
  labels: null,
  setLabels: (labels) => {
    if (get().labels !== labels) set({ labels });
  },
}));
