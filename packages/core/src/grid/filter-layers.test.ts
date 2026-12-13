import { describe, expect, it } from 'vitest';
import { createGridFilterLayers } from './filter-layers.js';

describe('filter layers', () => {
  it('permanent and layers always apply; user filters can be suspended', () => {
    const f = createGridFilterLayers<number>([(n) => n > 0]);
    f.appendFilterLayer((n) => n < 10);
    f.setUserFilter((n) => n % 2 === 0);
    const data = [-2, 1, 2, 4, 12];
    expect(f.apply(data)).toEqual([2, 4]);
    f.suspendUserFilters();
    expect(f.apply(data)).toEqual([1, 2, 4]);
    f.resumeUserFilters();
    expect(f.apply(data)).toEqual([2, 4]);
  });
});
