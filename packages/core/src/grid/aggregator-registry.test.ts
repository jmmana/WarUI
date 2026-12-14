import { describe, expect, it } from 'vitest';
import {
  gridAggregateTree,
  gridRegisterAggregator,
} from './aggregator-registry.js';

interface Avg {
  n: number;
  s: number;
}
gridRegisterAggregator<Avg>('avg2', {
  init: () => ({ n: 0, s: 0 }),
  add: (st, v) => ({ n: st.n + 1, s: st.s + v }),
  merge: (a, b) => ({ n: a.n + b.n, s: a.s + b.s }),
  result: (st) => st.s / st.n,
});
gridRegisterAggregator<number>('max2', {
  init: () => -Infinity,
  add: (s, v) => Math.max(s, v),
  result: (s) => s,
});

describe('aggregator registry', () => {
  it('merge equals full scan', () => {
    const merged = gridAggregateTree('avg2', [
      [1, 2],
      [3, 4, 5],
    ]);
    expect(merged.usedMerge).toBe(true);
    expect(merged.value).toBe(3);
  });
  it('falls back to scan without merge', () => {
    const r = gridAggregateTree('max2', [[1, 9], [4]]);
    expect(r).toEqual({ value: 9, usedMerge: false });
  });
});
