import { GUIDE } from '../layout';
import { createGuide } from './guide';

/** Vị trí và trạng thái NPC Huy, sửa thẳng mỗi khung hình (Huy.tsx). Đặt ở cấp module như playerPose. */
export const huyGuide = createGuide(GUIDE.start);

/** Số mũi tên chỉ đường đang hiện trên sàn (để test và DevHooks đọc). */
export const guideArrows = { shown: 0 };

/**
 * Mặt Huy: độ mở miệng và độ nhắm mắt (0..1) đang dùng. `frozen` chỉ để script chụp ảnh giữ nguyên một vẻ mặt.
 */
export const huyFace = { talk: 0, blink: 0, frozen: false };

/** Huy đang chỉ tay tới đâu: `amount` 0 buông tay, 1 chỉ hẳn; `side` là tay nào (xem point.ts). */
export const huyPoint: { amount: number; side: 1 | -1 } = { amount: 0, side: 1 };
