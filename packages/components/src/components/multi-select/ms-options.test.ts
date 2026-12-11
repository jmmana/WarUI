import { describe, expect, it } from 'vitest';
import { multiSelectApplyDuplicatePolicy } from './ms-options.js';

const list = [
  { id: 1, n: 'a' },
  { id: 2, n: 'b' },
  { id: 1, n: 'c' },
];
const key = (o: { id: number }) => o.id;

describe('duplicate policy', () => {
  it('first-wins keeps the first', () => {
    const r = multiSelectApplyDuplicatePolicy(list, key, 'first-wins');
    expect(r.options.map((o) => o.n)).toEqual(['a', 'b']);
    expect(r.duplicates).toEqual([1]);
  });
  it('last-wins keeps the last in order', () => {
    const r = multiSelectApplyDuplicatePolicy(list, key, 'last-wins');
    expect(r.options.map((o) => o.n)).toEqual(['b', 'c']);
  });
  it('keep-all-warn keeps everything', () => {
    expect(
      multiSelectApplyDuplicatePolicy(list, key, 'keep-all-warn').options,
    ).toBe(list);
  });
  it('error throws', () => {
    expect(() => multiSelectApplyDuplicatePolicy(list, key, 'error')).toThrow(
      RangeError,
    );
  });
  it('returns the same array without duplicates', () => {
    const u = [{ id: 1 }, { id: 2 }];
    expect(multiSelectApplyDuplicatePolicy(u, key).options).toBe(u);
  });
});
