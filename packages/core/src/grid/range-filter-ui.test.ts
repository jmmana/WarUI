import { describe, expect, it } from 'vitest';
import { createGridRangeFilter } from './range-filter-ui.js';

describe('range filter ui', () => {
  const r = createGridRangeFilter([0, 1, 2, 3, 10], { bins: 5, step: 5 });
  it('derives bounds and histogram', () => {
    expect(r.bounds).toEqual([0, 10]);
    expect(r.histogram).toEqual([2, 2, 0, 0, 1]);
  });
  it('clamps and snaps', () => {
    expect(r.clamp(12, -3)).toEqual([0, 10]);
    expect(r.clamp(4, 6)).toEqual([5, 5]);
  });
});
