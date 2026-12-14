import { describe, expect, it } from 'vitest';
import { getEffectiveSort, nextSortState } from './inverted-sort.js';

describe('inverted sort', () => {
  it('cycles none, asc, desc, none', () => {
    expect(
      ['none', 'asc', 'desc'].map((s) => nextSortState(s as 'none')),
    ).toEqual(['asc', 'desc', 'none']);
  });
  it('keeps the effective direction equal to the UI one by default', () => {
    expect(getEffectiveSort('asc').effective).toBe('asc');
    expect(getEffectiveSort('asc').inverted).toBe(false);
  });
  it('inverts for a rank column and restores the original state when off', () => {
    const first = getEffectiveSort('asc', true, 'Rank');
    expect(first).toMatchObject({
      ui: 'asc',
      effective: 'desc',
      inverted: true,
    });
    expect(first.description).toContain('best first');
    expect(getEffectiveSort('desc', true).effective).toBe('asc');
    expect(getEffectiveSort('none', true)).toMatchObject({
      effective: 'none',
      inverted: false,
    });
  });
});
