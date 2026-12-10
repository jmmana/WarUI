import { describe, expect, it } from 'vitest';
import { createMergedRects } from './merged-rects.js';

describe('merged rects', () => {
  it('merges, resolves anchors and refuses overlaps', () => {
    const m = createMergedRects();
    expect(m.merge({ top: 1, left: 1, bottom: 2, right: 3 })).toBe(true);
    expect(m.merge({ top: 2, left: 3, bottom: 4, right: 4 })).toBe(false);
    expect(m.merge({ top: 0, left: 0, bottom: 0, right: 0 })).toBe(false);
    expect(m.anchorOf(2, 3)).toEqual({ row: 1, column: 1 });
    expect(m.anchorOf(9, 9)).toEqual({ row: 9, column: 9 });
    expect(m.isCovered(2, 2)).toBe(true);
    expect(m.isCovered(1, 1)).toBe(false);
  });
  it('unmerges from any covered cell', () => {
    const m = createMergedRects();
    m.merge({ top: 3, left: 3, bottom: 1, right: 1 });
    expect(m.unmerge(2, 2)).toEqual({ top: 1, left: 1, bottom: 3, right: 3 });
    expect(m.list()).toEqual([]);
    expect(m.unmerge(2, 2)).toBeUndefined();
  });
});
