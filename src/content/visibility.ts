import type { Status } from './types';

/** Bản dev hiện cả mục nháp (có nhãn "Bản nháp"). Bản production chỉ hiện mục đã duyệt. */
export const SHOW_DRAFTS: boolean = import.meta.env.DEV;

export function isVisible(status: Status, showDrafts: boolean = SHOW_DRAFTS): boolean {
  return status === 'published' || showDrafts;
}

/** Bỏ các mục không có link thật, để không bao giờ có nút hay link chết. */
export function withUrl<T extends { url: string }>(items: readonly T[]): T[] {
  return items.filter((item) => item.url.trim() !== '');
}

export function visibleItems<T extends { status: Status }>(
  items: readonly T[],
  showDrafts: boolean = SHOW_DRAFTS,
): T[] {
  return items.filter((item) => isVisible(item.status, showDrafts));
}
