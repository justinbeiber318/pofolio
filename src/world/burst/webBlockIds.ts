/** Tên sáu khối biểu tượng khi rã slide dự án. Tách riêng, không phụ thuộc three, để store và giao diện dùng được. */
export const WEB_BLOCK_IDS = ['web_window', 'source_code', 'database', 'book', 'magnifier', 'rocket'] as const;
export type WebBlockId = (typeof WEB_BLOCK_IDS)[number];
export const isWebBlockId = (id: string): id is WebBlockId => (WEB_BLOCK_IDS as readonly string[]).includes(id);
