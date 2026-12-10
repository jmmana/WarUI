import { describe, expect, it } from 'vitest';
import {
  createCollationComparator,
  getCollator,
  sortByCollation,
} from './locale-collation.js';

describe('locale collation', () => {
  it('sorts Swedish letters after Z', () => {
    const names = ['Åsa', 'Zoe', 'Anna', 'Örjan', 'Ärla'];
    expect(sortByCollation(names, (n) => n, { locale: 'sv' })).toEqual([
      'Anna',
      'Zoe',
      'Åsa',
      'Ärla',
      'Örjan',
    ]);
  });
  it('supports numeric collation and ordinal contrast', () => {
    const items = ['item10', 'item2'];
    expect(sortByCollation(items, (n) => n, { numeric: true })).toEqual([
      'item2',
      'item10',
    ]);
    expect(sortByCollation(items, (n) => n, { ordinal: true })).toEqual([
      'item10',
      'item2',
    ]);
  });
  it('places blanks by nulls position and keeps sorts stable', () => {
    const rows = [
      { n: null, i: 1 },
      { n: 'b', i: 2 },
      { n: 'B', i: 3 },
      { n: 'a', i: 4 },
    ];
    const last = sortByCollation(rows, (r) => r.n, { sensitivity: 'base' });
    expect(last.map((r) => r.i)).toEqual([4, 2, 3, 1]);
    const first = sortByCollation(
      rows,
      (r) => r.n,
      { sensitivity: 'base', nulls: 'first' },
      'desc',
    );
    expect(first[0]!.i).toBe(1);
  });
  it('treats NFC and NFD forms as equal and caches collators', () => {
    expect(createCollationComparator()('\u00e9', 'e\u0301')).toBe(0);
    expect(getCollator({ locale: 'de' })).toBe(getCollator({ locale: 'de' }));
  });
});
