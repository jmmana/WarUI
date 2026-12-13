import { describe, expect, it } from 'vitest';
import {
  gridAlignedColumnEdges,
  gridPageStickyHeaderOffset,
} from './page-sticky-header.js';

const g = { gridTop: 400, gridHeight: 2000, headerHeight: 40 };
describe('page sticky header', () => {
  it('is natural before the grid reaches the inset', () => {
    expect(
      gridPageStickyHeaderOffset({
        ...g,
        pageScroll: 100,
        stickyHeaderInset: 60,
      }),
    ).toBe(0);
  });
  it('sticks below the inset', () => {
    expect(
      gridPageStickyHeaderOffset({
        ...g,
        pageScroll: 700,
        stickyHeaderInset: 60,
      }),
    ).toBe(360);
  });
  it('stops at the lower boundary', () => {
    expect(gridPageStickyHeaderOffset({ ...g, pageScroll: 5000 })).toBe(1960);
  });
  it('column edges align for header and body', () => {
    expect(gridAlignedColumnEdges([100, 80], 30)).toEqual([-30, 70]);
  });
});
