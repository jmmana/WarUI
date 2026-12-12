/** Aggregators of the pivot engine. No DOM access: runs under Node.js. */

export interface PivotAggregatorOptions {
  /** Nulls are skipped (default) or counted as zero. */
  readonly ignoreNulls: boolean;
}

export interface PivotAggregatorCapabilities {
  /** `remove` undoes `add`; without it cells are rebuilt after updates. */
  readonly remove?: boolean;
  /** `merge` combines two states. */
  readonly merge?: boolean;
}

export interface WarPivotGridAggregator<S = unknown> {
  init(options: PivotAggregatorOptions): S;
  add(state: S, value: unknown, options: PivotAggregatorOptions): S;
  remove?(state: S, value: unknown, options: PivotAggregatorOptions): S;
  merge?(a: S, b: S): S;
  result(state: S, options: PivotAggregatorOptions): unknown;
  capabilities?: PivotAggregatorCapabilities;
}

const isNum = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v);
const isNil = (v: unknown): boolean => v === null || v === undefined;
const isEmpty = (v: unknown): boolean => isNil(v) || v === '';

/** Neumaier compensated summation state. */
interface Sum {
  sum: number;
  c: number;
  n: number;
}
function sumAdd(s: Sum, x: number): void {
  const t = s.sum + x;
  s.c += Math.abs(s.sum) >= Math.abs(x) ? s.sum - t + x : x - t + s.sum;
  s.sum = t;
  s.n += 1;
}
const sumOf = (s: Sum): number => s.sum + s.c;

function numeric(v: unknown, o: PivotAggregatorOptions): number | undefined {
  if (isNum(v)) return v;
  if (v instanceof Date) return v.getTime();
  if (isNil(v) && !o.ignoreNulls) return 0;
  return undefined;
}

/** Total order for min and max: numbers, dates (time), then strings. */
export function pivotCompare(a: unknown, b: unknown): number {
  const x = a instanceof Date ? a.getTime() : a;
  const y = b instanceof Date ? b.getTime() : b;
  if (typeof x === 'number' && typeof y === 'number') return x - y;
  if (typeof x === 'boolean' && typeof y === 'boolean')
    return Number(x) - Number(y);
  const s = pivotText(x);
  const t = pivotText(y);
  return s < t ? -1 : s > t ? 1 : 0;
}

/** Text of any value; objects become JSON. */
export function pivotText(v: unknown): string {
  if (v === null || v === undefined) return '';
  if (typeof v === 'object') return JSON.stringify(v);
  return (v as string | number | boolean).toString();
}

/** A stable string key for distinct counting, also for object values. */
export function pivotValueKey(v: unknown): string {
  if (v instanceof Date) return `d:${v.getTime()}`;
  if (v !== null && typeof v === 'object') return `o:${JSON.stringify(v)}`;
  return `${typeof v}:${String(v)}`;
}

const sumAgg: WarPivotGridAggregator<Sum> = {
  init: () => ({ sum: 0, c: 0, n: 0 }),
  add(s, v, o) {
    const x = numeric(v, o);
    if (x !== undefined) sumAdd(s, x);
    return s;
  },
  remove(s, v, o) {
    const x = numeric(v, o);
    if (x !== undefined) {
      sumAdd(s, -x);
      s.n -= 2;
    }
    return s;
  },
  merge(a, b) {
    sumAdd(a, b.sum);
    sumAdd(a, b.c);
    a.n += b.n - 2;
    return a;
  },
  result: (s) => (s.n > 0 ? sumOf(s) : null),
  capabilities: { remove: true, merge: true },
};

const avgAgg: WarPivotGridAggregator<Sum> = {
  ...sumAgg,
  result: (s) => (s.n > 0 ? sumOf(s) / s.n : null),
};

const countAgg: WarPivotGridAggregator<{ n: number }> = {
  init: () => ({ n: 0 }),
  add: (s) => ((s.n += 1), s),
  remove: (s) => ((s.n -= 1), s),
  merge: (a, b) => ((a.n += b.n), a),
  result: (s) => s.n,
  capabilities: { remove: true, merge: true },
};

const countNonEmptyAgg: WarPivotGridAggregator<{ n: number }> = {
  ...countAgg,
  add: (s, v) => ((s.n += isEmpty(v) ? 0 : 1), s),
  remove: (s, v) => ((s.n -= isEmpty(v) ? 0 : 1), s),
};

const distinctAgg: WarPivotGridAggregator<Map<string, number>> = {
  init: () => new Map(),
  add(s, v) {
    if (!isNil(v)) {
      const k = pivotValueKey(v);
      s.set(k, (s.get(k) ?? 0) + 1);
    }
    return s;
  },
  remove(s, v) {
    if (!isNil(v)) {
      const k = pivotValueKey(v);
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

function extreme(
  sign: 1 | -1,
): WarPivotGridAggregator<{ v: unknown; has: boolean }> {
  return {
    init: () => ({ v: undefined, has: false }),
    add(s, v) {
      if (isNil(v)) return s;
      if (!s.has || pivotCompare(v, s.v) * sign < 0) {
        s.v = v;
        s.has = true;
      }
      return s;
    },
    merge(a, b) {
      return b.has ? extremeAdd(a, b.v, sign) : a;
    },
    result: (s) => (s.has ? s.v : null),
    capabilities: { merge: true },
  };
}
function extremeAdd(
  s: { v: unknown; has: boolean },
  v: unknown,
  sign: 1 | -1,
): { v: unknown; has: boolean } {
  if (!s.has || pivotCompare(v, s.v) * sign < 0) {
    s.v = v;
    s.has = true;
  }
  return s;
}

/** Values collected for the order statistics. */
function collector(
  finish: (xs: number[]) => unknown,
): WarPivotGridAggregator<number[]> {
  return {
    init: () => [],
    add(s, v, o) {
      const x = numeric(v, o);
      if (x !== undefined) s.push(x);
      return s;
    },
    remove(s, v, o) {
      const x = numeric(v, o);
      if (x !== undefined) {
        const i = s.indexOf(x);
        if (i >= 0) s.splice(i, 1);
      }
      return s;
    },
    merge: (a, b) => (a.push(...b), a),
    result: (s) => (s.length ? finish(s) : null),
    capabilities: { remove: true, merge: true },
  };
}

function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? (s[m] ?? 0) : ((s[m - 1] ?? 0) + (s[m] ?? 0)) / 2;
}
/** Sum of squared deviations from the mean, two pass. */
function ss(xs: number[]): number {
  const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
  return xs.reduce((a, b) => a + (b - mean) ** 2, 0);
}
export const sampleVariance = (xs: number[]): number | null =>
  xs.length > 1 ? ss(xs) / (xs.length - 1) : null;

const builtIns: Record<string, WarPivotGridAggregator> = {
  sum: sumAgg,
  count: countAgg,
  countNonEmpty: countNonEmptyAgg,
  distinctCount: distinctAgg,
  average: avgAgg,
  min: extreme(1),
  max: extreme(-1),
  median: collector(median),
  variance: collector(sampleVariance),
  stdev: collector((xs) => {
    const v = sampleVariance(xs);
    return v === null ? null : Math.sqrt(v);
  }),
};
builtIns['avg'] = builtIns['average'] as WarPivotGridAggregator;

/** Names of the built-in aggregators, in documentation order. */
export const PIVOT_BUILT_IN_AGGREGATES: readonly string[] = [
  'sum',
  'count',
  'countNonEmpty',
  'distinctCount',
  'average',
  'min',
  'max',
  'median',
  'variance',
  'stdev',
];

/** Registry of the aggregators known to one engine. */
export class PivotAggregatorRegistry {
  private readonly custom = new Map<string, WarPivotGridAggregator>();

  /** Registers a custom aggregator; inconsistent definitions throw. */
  register(name: string, definition: WarPivotGridAggregator): void {
    if (!name) throw new Error('Aggregator name must not be empty');
    if (name in builtIns) throw new Error(`"${name}" is a built-in aggregator`);
    for (const fn of ['init', 'add', 'result'] as const)
      if (typeof definition[fn] !== 'function')
        throw new Error(`Aggregator "${name}" needs a ${fn} function`);
    const caps = definition.capabilities ?? {};
    if (caps.remove && typeof definition.remove !== 'function')
      throw new Error(
        `Aggregator "${name}" declares capabilities.remove but has no remove function`,
      );
    if (caps.merge && typeof definition.merge !== 'function')
      throw new Error(
        `Aggregator "${name}" declares capabilities.merge but has no merge function`,
      );
    if (!caps.remove && typeof definition.remove === 'function')
      throw new Error(
        `Aggregator "${name}" has a remove function but does not declare capabilities.remove`,
      );
    this.custom.set(name, definition);
  }

  get(name: string): WarPivotGridAggregator | undefined {
    return this.custom.get(name) ?? builtIns[name];
  }

  /** Read-only listing of every aggregator name. */
  list(): readonly string[] {
    return [...PIVOT_BUILT_IN_AGGREGATES, ...this.custom.keys()];
  }

  canRemove(name: string): boolean {
    return !!this.get(name)?.capabilities?.remove;
  }
}
