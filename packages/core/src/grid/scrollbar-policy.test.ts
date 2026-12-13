import { describe, expect, it } from 'vitest';
import {
  gridChangeScrollbarMode,
  gridDragScrolls,
  gridShowThumb,
} from './scrollbar-policy.js';

const p = {
  visibility: 'always' as const,
  scrollByContent: true,
  scrollByThumb: true,
};
describe('scrollbar policy', () => {
  it('always shows a thumb when overflowing', () => {
    expect(gridShowThumb(p, true)).toBe(true);
    expect(gridShowThumb(p, false)).toBe(false);
    expect(gridShowThumb({ ...p, visibility: 'auto' }, true)).toBe(false);
  });
  it('thumb-only ignores content drag', () => {
    const t = { ...p, scrollByContent: false };
    expect(gridDragScrolls(t, 'content')).toBe(false);
    expect(gridDragScrolls(t, 'thumb')).toBe(true);
  });
  it('mode change preserves first visible cell', () => {
    expect(
      gridChangeScrollbarMode(p, { visibility: 'hidden' }, { row: 40, col: 3 })
        .firstVisible,
    ).toEqual({ row: 40, col: 3 });
  });
});
