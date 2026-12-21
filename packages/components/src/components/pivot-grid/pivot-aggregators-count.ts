import type { WarPivotGridAggregator, PivotAggregatorOptions } from './pivot-aggregators-types.js';
import { isNil, isEmpty, formatCellText } from './pivot-aggregators-values.js';

export const countRowsAgg: WarPivotGridAggregator<{ n: number }> = {
  init: () => ({ n: 0 }),
  add: (s) => ((s.n += 1), s),
  remove: (s) => ((s.n -= 1), s),
  merge: (a, b) => ((a.n += b.n), a),
  result: (s) => s.n,
  capabilities: { remove: true, merge: true },
};


export const countAgg: WarPivotGridAggregator<{ n: number }> = {
  init: () => ({ n: 0 }),
  add: (s, v) => ((s.n += isNil(v) ? 0 : 1), s),
  remove: (s, v) => ((s.n -= isNil(v) ? 0 : 1), s),
  merge: (a, b) => ((a.n += b.n), a),
  result: (s) => s.n,
  capabilities: { remove: true, merge: true },
};


export const countNonEmptyAgg: WarPivotGridAggregator<{ n: number }> = {
  ...countAgg,
  add: (s, v) => ((s.n += isEmpty(v) ? 0 : 1), s),
  remove: (s, v) => ((s.n -= isEmpty(v) ? 0 : 1), s),
};


function getDistinctKey(v: unknown, o: PivotAggregatorOptions): unknown {
  const raw = o.distinctKey ? o.distinctKey(v) : v;
  if (raw instanceof Date) return `d:${raw.getTime()}`;
  if (raw !== null && typeof raw === 'object') return raw; // by reference
  return o.caseSensitive === false && typeof raw === 'string'
    ? `string:${raw.toLocaleLowerCase()}`
    : `${typeof raw}:${formatCellText(raw)}`;
}

export const distinctAgg: WarPivotGridAggregator<Map<unknown, number>> = {
  init: () => new Map(),
  add(s, v, o) {
    if (!isNil(v)) {
      const k = getDistinctKey(v, o);
      s.set(k, (s.get(k) ?? 0) + 1);
    }
    return s;
  },
  remove(s, v, o) {
    if (!isNil(v)) {
      const k = getDistinctKey(v, o);
      const n = (s.get(k) ?? 0) - 1;
      if (n > 0) s.set(k, n);
      else s.delete(k);
    }
    return s;
  },
  merge(a, b) {
    for (const [k, n] of b) a.set(k, (a.get(k) ?? 0) + n);
    return a;
  },
  result: (s) => s.size,
  capabilities: { remove: true, merge: true },
};
