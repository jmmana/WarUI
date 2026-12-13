import { describe, expect, it } from 'vitest';
import {
  multiSelectInitials,
  multiSelectSelectedFirst,
  multiSelectSortSelected,
} from './ms-option-view.js';

describe('ms-option-view', () => {
  it('initials', () => {
    expect(multiSelectInitials('ada lovelace')).toBe('AL');
    expect(multiSelectInitials('  Cher ')).toBe('C');
    expect(multiSelectInitials('')).toBe('');
  });
  it('sorts selected', () => {
    const idx = (v: string) => ['c', 'a', 'b'].indexOf(v);
    expect(
      multiSelectSortSelected(['a', 'b', 'c'], 'options', idx, (v) => v),
    ).toEqual(['c', 'a', 'b']);
    expect(multiSelectSortSelected(['b', 'a'], 'alpha', idx, (v) => v)).toEqual(
      ['a', 'b'],
    );
    const same = ['a', 'b'];
    expect(multiSelectSortSelected(same, 'alpha', idx, (v) => v)).toBe(same);
    expect(multiSelectSortSelected(same, 'insertion', idx, (v) => v)).toBe(
      same,
    );
    expect(
      multiSelectSortSelected(
        ['a', 'b'],
        (x, y) => y.localeCompare(x),
        idx,
        (v) => v,
      ),
    ).toEqual(['b', 'a']);
  });
  it('selected first is stable', () => {
    expect(multiSelectSelectedFirst([1, 2, 3, 4], (n) => n % 2 === 0)).toEqual([
      2, 4, 1, 3,
    ]);
    const all = [1, 2];
    expect(multiSelectSelectedFirst(all, () => true)).toBe(all);
  });
});
