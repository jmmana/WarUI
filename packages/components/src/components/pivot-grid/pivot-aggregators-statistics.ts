import type { WarPivotGridAggregator, PivotAggregatorOptions } from './pivot-aggregators-types.js';
import { isNil, computeOrder, parseNumeric, isNum } from './pivot-aggregators-values.js';

/** Creates a min or max aggregator by sign. */
export function createExtremeAggregator(
  sign: 1 | -1,
): WarPivotGridAggregator<{ v: unknown; has: boolean }> {
  return {
    init: () => ({ v: undefined, has: false }),
    add: (s, v, o) => (isNil(v) ? s : updateExtreme(s, v, sign, o.comparer)),
    merge: (a, b) => (b.has ? updateExtreme(a, b.v, sign) : a),
    result: (s) => (s.has ? s.v : null),
    capabilities: { merge: true },
  };
}

function updateExtreme(
  s: { v: unknown; has: boolean },
  v: unknown,
  sign: 1 | -1,
  comparer: (a: unknown, b: unknown) => number = computeOrder,
): { v: unknown; has: boolean } {
  if (!s.has || comparer(v, s.v) * sign < 0) {
    s.v = v;
    s.has = true;
  }
  return s;
}


/** Values collected for the order statistics. */
export function createCollectorAggregator(
  finish: (xs: number[], o: PivotAggregatorOptions) => unknown,
): WarPivotGridAggregator<number[]> {
  return {
    init: () => [],
    add(s, v, o) {
      const x = parseNumeric(v, o);
      if (x !== undefined) s.push(x);
      return s;
    },
    remove(s, v, o) {
      const x = parseNumeric(v, o);
      if (x !== undefined) {
        const i = s.indexOf(x);
        if (i >= 0) s.splice(i, 1);
      }
      return s;
    },
    merge: (a, b) => (a.push(...b), a),
    result: (s, o) => (s.length ? finish(s, o) : null),
    capabilities: { remove: true, merge: true },
  };
}


/** Computes the median of a list of numbers. */
export function computeMedian(xs: number[], o: PivotAggregatorOptions): number {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  if (s.length % 2) return s[m] ?? 0;
  const lo = s[m - 1] ?? 0;
  const hi = s[m] ?? 0;
  return o.medianMode === 'lower'
    ? lo
    : o.medianMode === 'upper'
      ? hi
      : (lo + hi) / 2;
}

/** Sum of squared deviations from the mean, two pass. */
function computeSquaredDeviations(xs: number[]): number {
  const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
  return xs.reduce((a, b) => a + (b - mean) ** 2, 0);
}

/** Computes the sample variance of a list of numbers. */
export const computeSampleVariance = (xs: number[]): number | null =>
  xs.length > 1 ? computeSquaredDeviations(xs) / (xs.length - 1) : null;

/** Computes the population variance of a list of numbers. */
export const computePopulationVariance = (xs: number[]): number | null =>
  xs.length ? computeSquaredDeviations(xs) / xs.length : null;

/** Computes the square root of a number, keeping null as null. */
export const computeSquareRoot = (v: number | null): number | null =>
  v === null ? null : Math.sqrt(v);


interface Ordered {
  has: boolean;
  v: unknown;
  ord: unknown;
  idx: number;
}

/** Creates an aggregator that picks the first or last value in order. */
export function createOrderedPickAggregator(last: boolean): WarPivotGridAggregator<Ordered> {
  return {
    init: () => ({ has: false, v: null, ord: undefined, idx: 0 }),
    add(s, v, o, c) {
      if (o.skipNulls && isNil(v)) return s;
      const ord = c?.order ?? c?.index ?? 0;
      const idx = c?.index ?? 0;
      let cmp = s.has ? computeOrder(ord, s.ord) : 0;
      if (o.orderDirection === 'desc') cmp = -cmp;
      if (cmp === 0) cmp = idx - s.idx;
      if (!s.has || (last ? cmp > 0 : cmp < 0)) {
        s.has = true;
        s.v = v;
        s.ord = ord;
        s.idx = idx;
      }
      return s;
    },
    result: (s) => (s.has ? (s.v ?? null) : null),
  };
}


export const weightedAgg: WarPivotGridAggregator<{
  num: number;
  den: number;
  n: number;
}> = {
  init: () => ({ num: 0, den: 0, n: 0 }),
  add(s, v, _o, c) {
    if (
      isNum(v) &&
      isNum(c?.weight) &&
      !(_o.excludeNegativeWeights && c.weight < 0)
    ) {
      s.num += v * c.weight;
      s.den += c.weight;
      s.n += 1;
    }
    return s;
  },
  result: (s, o) =>
    s.n === 0
      ? null
      : s.den === 0
        ? o.zeroWeightResult === 'zero'
          ? 0
          : null
        : s.num / s.den,
};
