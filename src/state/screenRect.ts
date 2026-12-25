import { create } from 'zustand';

/** Chỗ của mặt màn hình lớn trên màn hình máy (pixel), khi đang đứng xem màn hình. */
export type ScreenRect = { left: number; top: number; width: number; height: number };

type ScreenRectState = {
  rect: ScreenRect | null;
  setRect: (rect: ScreenRect | null) => void;
};

const same = (a: ScreenRect | null, b: ScreenRect | null) =>
  a === b || (!!a && !!b && a.left === b.left && a.top === b.top && a.width === b.width && a.height === b.height);

/** Cảnh 3D báo khi camera đã tới chế độ xem màn hình, hoặc khi đổi cỡ cửa sổ. Không cập nhật mỗi khung hình. */
export const useScreenRect = create<ScreenRectState>()((set, get) => ({
  rect: null,
  setRect: (rect) => {
    if (!same(get().rect, rect)) set({ rect });
  },
}));
