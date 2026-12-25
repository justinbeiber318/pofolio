import { describe, expect, it } from 'vitest';
import { isVisible, visibleItems, withUrl } from './visibility';
import type { Status } from './types';

const items: { id: string; status: Status }[] = [
  { id: 'a', status: 'published' },
  { id: 'b', status: 'draft' },
];

describe('visibility', () => {
  it('production chỉ hiện mục published', () => {
    expect(visibleItems(items, false).map((i) => i.id)).toEqual(['a']);
    expect(isVisible('draft', false)).toBe(false);
  });

  it('dev hiện cả mục nháp', () => {
    expect(visibleItems(items, true).map((i) => i.id)).toEqual(['a', 'b']);
  });

  it('bỏ link rỗng hoặc chỉ có khoảng trắng', () => {
    const links = [{ url: 'https://example.com' }, { url: '' }, { url: '   ' }];
    expect(withUrl(links)).toEqual([{ url: 'https://example.com' }]);
  });
});
