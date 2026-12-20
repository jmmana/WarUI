import type { WarPivotGridRuleOperator, WarPivotGridColorAnchor } from './pivot-rules-types.js';

export const num = (v: unknown): number | undefined =>
  typeof v === 'number' && Number.isFinite(v) ? v : undefined;


export function matchOp(
  op: WarPivotGridRuleOperator,
  x: number,
  a: number | undefined,
  b: number | undefined,
  exclusive: boolean | undefined,
  stats: Stats,
  n: number | undefined,
): boolean {
  switch (op) {
    case 'gt':
      return a !== undefined && x > a;
    case 'gte':
      return a !== undefined && x >= a;
    case 'lt':
      return a !== undefined && x < a;
    case 'lte':
      return a !== undefined && x <= a;
    case 'eq':
      return a !== undefined && x === a;
    case 'neq':
      return a !== undefined && x !== a;
    case 'between':
    case 'notBetween': {
      if (a === undefined || b === undefined) return false;
      const lo = Math.min(a, b);
      const hi = Math.max(a, b);
      const inside = exclusive ? x > lo && x < hi : x >= lo && x <= hi;
      return op === 'between' ? inside : !inside;
    }
    case 'topN':
      return stats.topCut !== undefined && x >= stats.topCut(n ?? 1);
    case 'bottomN':
      return stats.bottomCut !== undefined && x <= stats.bottomCut(n ?? 1);
    case 'aboveAverage':
      return x > stats.avg;
    case 'belowAverage':
      return x < stats.avg;
    case 'isNotEmpty':
      return true;
    default:
      return false;
  }
}


export interface Stats {
  min: number;
  max: number;
  avg: number;
  sorted: number[];
  approx: boolean;
  topCut: (n: number) => number;
  bottomCut: (n: number) => number;
  percentile: (p: number) => number;
}


export function statsOf(values: number[], approx: boolean): Stats {
  const sorted = [...values].sort((x, y) => x - y);
  const len = sorted.length;
  const pick = (i: number) => sorted[Math.max(0, Math.min(len - 1, i))] ?? 0;
  const percentile = (p: number) => {
    if (!len) return 0;
    const pos = (p / 100) * (len - 1);
    const lo = Math.floor(pos);
    const hi = Math.ceil(pos);
    const f = pos - lo;
    const value = pick(lo) * (1 - f) + pick(hi) * f;
    return approx ? Math.round(value * 100) / 100 : value;
  };
  return {
    min: len ? pick(0) : 0,
    max: len ? pick(len - 1) : 0,
    avg: len ? values.reduce((a, b) => a + b, 0) / len : 0,
    sorted,
    approx,
    topCut: (n) => pick(len - Math.max(1, n)),
    bottomCut: (n) => pick(Math.max(1, n) - 1),
    percentile,
  };
}


export function anchorValue(a: WarPivotGridColorAnchor, s: Stats): number {
  switch (a.kind) {
    case 'min':
      return s.min;
    case 'max':
      return s.max;
    case 'number':
      return a.value ?? s.min;
    case 'percent':
      return s.min + ((a.value ?? 0) / 100) * (s.max - s.min);
    default:
      return s.percentile(a.value ?? 50);
  }
}
