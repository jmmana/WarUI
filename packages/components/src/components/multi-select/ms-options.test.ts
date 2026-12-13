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

import {
  multiSelectMergeOptions,
  multiSelectNormalizeOptions,
} from './ms-options.js';

describe('normalize and merge', () => {
  it('accepts Set, Map, generator and factory', () => {
    expect(multiSelectNormalizeOptions(new Set(['a', 'b']))).toEqual([
      'a',
      'b',
    ]);
    expect(multiSelectNormalizeOptions(new Map([['x', 'X']]))).toEqual([
      { value: 'x', label: 'X' },
    ]);
    function* g() {
      yield 1;
      yield 2;
    }
    expect(multiSelectNormalizeOptions(g())).toEqual([1, 2]);
    expect(multiSelectNormalizeOptions((c) => [c['n']])).toEqual([undefined]);
    expect(multiSelectNormalizeOptions((c) => [c['n']], { n: 3 })).toEqual([3]);
  });
  it('keeps array identity and handles null', () => {
    const a = ['q'];
    expect(multiSelectNormalizeOptions(a)).toBe(a);
    expect(multiSelectNormalizeOptions(null)).toEqual([]);
  });
  it('merges by key, updating and appending', () => {
    const r = multiSelectMergeOptions(
      [
        { id: 1, n: 'a' },
        { id: 2, n: 'b' },
      ],
      [
        { id: 2, n: 'B' },
        { id: 3, n: 'c' },
      ],
      (o) => o.id,
    );
    expect(r.map((o) => o.n)).toEqual(['a', 'B', 'c']);
  });
});

import { multiSelectApplyGroups } from './ms-options.js';

describe('group definitions', () => {
  const opts = [
    { n: 1, g: 'b' },
    { n: 2, g: 'a' },
    { n: 3, g: 'b' },
  ];
  it('orders by definition and flags disabled groups', () => {
    const r = multiSelectApplyGroups(
      opts,
      [{ id: 'b' }, { id: 'a', disabled: true }],
      (o) => o.g,
    );
    expect(r.options.map((o) => o.n)).toEqual([1, 3, 2]);
    expect([...r.disabled].map((o) => o.n)).toEqual([2]);
  });
  it('is a no-op without definitions', () => {
    expect(multiSelectApplyGroups(opts, [], (o) => o.g).options).toBe(opts);
  });
});
