import { describe, expect, it } from 'vitest';
import { getGridFacets } from './facet-counts.js';

describe('facet counts', () => {
  it('counts values and summarises numbers', () => {
    const f = getGridFacets([{ v: 1 }, { v: 3 }, { v: 3 }], 'v');
    expect(f.counts).toEqual([
      { value: '3', count: 2 },
      { value: '1', count: 1 },
    ]);
    expect(f.summary).toEqual({ min: 1, max: 3, sum: 7, avg: 7 / 3 });
  });
  it('no summary for text', () => {
    expect(getGridFacets([{ v: 'a' }], 'v').summary).toBeUndefined();
  });
});
