import { describe, expect, it } from 'vitest';
import {
  GridWrapMeasure,
  gridClampLines,
  gridWrappedHeaderHeight,
} from './wrapped-text-heights.js';

describe('wrap measure', () => {
  it('re-measures rendered rows now and stale rows lazily', () => {
    const w = new GridWrapMeasure(() => 40);
    expect(w.onColumnResized(['a', 'b', 'c', 'd'], ['a', 'b'])).toBe(2);
    expect(w.measured).toBe(2);
    expect(w.onRowRendered('c')).toBe(40);
    expect(w.onRowRendered('c')).toBeUndefined();
    expect(w.staleCount).toBe(1);
  });
  it('header height and clamp', () => {
    expect(gridWrappedHeaderHeight([1, 3, 2], 16, 8)).toBe(56);
    expect(gridClampLines('abcdefghij', 4, 2).title).toBe('abcdefghij');
    expect(gridClampLines('abc', 4, 2)).toEqual({ text: 'abc' });
  });
});
