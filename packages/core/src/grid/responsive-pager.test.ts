import { describe, expect, it } from 'vitest';
import {
  formatPagerInfo,
  layoutPager,
  layoutWidth,
  pageWindow,
} from './responsive-pager.js';

describe('GRID-A19-F29 responsive pager', () => {
  it('never overflows in adaptive mode at any width', () => {
    for (const width of [200, 320, 480, 640, 900, 1400]) {
      const layout = layoutPager(width, 50, 100, 1000);
      expect(layoutWidth(layout), `width ${width}`).toBeLessThanOrEqual(
        Math.max(width, 3 * 36),
      );
    }
  });
  it('fills the info template and handles unknown totals', () => {
    expect(
      formatPagerInfo('Page {page} of {pages} ({items} items)', 2, 5, 48),
    ).toBe('Page 2 of 5 (48 items)');
    expect(layoutPager(900, 1, null, null).info).toBe('Page 1 of ? (? items)');
    expect(formatPagerInfo('{page}/{pages}', 3, null, null, 'n/a')).toBe(
      '3/n/a',
    );
  });
  it('keeps previous, next and the current page in compact mode', () => {
    const layout = layoutPager(900, 7, 20, 200, { displayMode: 'compact' });
    expect(layout.items).toEqual(['prev', 7, 'next']);
    expect(layout.showInfo).toBe(false);
  });
  it('windows large page counts with ellipses', () => {
    expect(pageWindow(50, 100, 7)).toEqual([
      1,
      'ellipsis',
      49,
      50,
      51,
      'ellipsis',
      100,
    ]);
    expect(pageWindow(1, 4, 7)).toEqual([1, 2, 3, 4]);
    expect(
      layoutPager(1000, 1, 10, 100, { displayMode: 'full' }).showSizeSelector,
    ).toBe(true);
  });
});
