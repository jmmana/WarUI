import { describe, expect, it } from 'vitest';
import {
  multiSelectBestTier,
  multiSelectRank,
  multiSelectTier,
} from './ms-filter.js';

describe('ms-filter', () => {
  it('tiers', () => {
    expect(multiSelectTier('ab', 'ab')).toBe(0);
    expect(multiSelectTier('ab', 'abc')).toBe(1);
    expect(multiSelectTier('ab', 'x ab')).toBe(2);
    expect(multiSelectTier('ab', 'xaby')).toBe(3);
    expect(multiSelectTier('ab', 'xyz')).toBe(4);
  });
  it('locale folding handles Turkish dotted i', () => {
    expect(multiSelectTier('ı', 'Izmir', 'tr')).toBe(1);
    expect(multiSelectTier('ı', 'Izmir', 'en')).toBe(4);
  });
  it('best tier across fields and stable ranking', () => {
    expect(multiSelectBestTier('x', ['abx', 'x'])).toBe(0);
    const r = multiSelectRank(['bax', 'x', 'ax'], (s) =>
      multiSelectTier('x', s),
    );
    expect(r).toEqual(['x', 'bax', 'ax']);
  });
});
