/**
 * Mức chất lượng theo máy. Màn cảm ứng (điện thoại, máy tính bảng) dùng bản nhẹ:
 * lightmap nhỏ hơn và độ phân giải vẽ thấp hơn. Chọn một lần lúc tải trang.
 */
const coarse = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
const suffix = coarse ? '-small' : '';

export const QUALITY = {
  name: coarse ? 'low' : 'high',
  lightMaps: {
    room: `/models/room-lightmap${suffix}.webp`,
    campus: `/models/campus-lightmap${suffix}.webp`,
  },
  dpr: (coarse ? [1, 1.5] : [1, 1.75]) as [number, number],
  /** Mức thấp (M6.4, chọn trong menu hoặc tự hạ khi máy chậm): vẽ đúng 1 điểm ảnh mỗi điểm CSS. */
  lowDpr: [1, 1] as [number, number],
} as const;
