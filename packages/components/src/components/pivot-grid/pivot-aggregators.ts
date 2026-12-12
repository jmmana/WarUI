/** Aggregators of the pivot engine. No DOM access: runs under Node.js. */

export interface PivotAggregatorOptions {
  /** Nulls are skipped (default) or counted as zero. */
  readonly ignoreNulls: boolean;
  readonly caseSensitive?: boolean;
  readonly comparer?: (a: unknown, b: unknown) => number;
  readonly medianMode?: 'interpolate' | 'lower' | 'upper';
  readonly skipNulls?: boolean;
  readonly orderDirection?: 'asc' | 'desc';
  readonly zeroWeightResult?: 'empty' | 'zero';
  readonly excludeNegativeWeights?: boolean;
  readonly distinctKey?: (value: unknown) => unknown;
  readonly numericMode?: 'float' | 'compensated' | 'decimal';
  readonly decimalScale?: number;
}

/** What the engine knows about the record being added. */
export interface PivotAddContext {
  readonly index: number;
  readonly order?: unknown;
  readonly weight?: unknown;
}

export interface PivotAggregatorCapabilities {
  /** `remove` undoes `add`; without it cells are rebuilt after updates. */
  readonly remove?: boolean;
  /** `merge` combines two states. */
  readonly merge?: boolean;
}

export interface WarPivotGridAggregator<S = unknown> {
  init(options: PivotAggregatorOptions): S;
  add(
    state: S,
    value: unknown,
    options: PivotAggregatorOptions,
    context?: PivotAddContext,
  ): S;
  remove?(state: S, value: unknown, options: PivotAggregatorOptions): S;
  merge?(a: S, b: S): S;
  result(state: S, options: PivotAggregatorOptions): unknown;
  capabilities?: PivotAggregatorCapabilities;
  /** Label shown in the aggregate picker and cell descriptions. */
  label?: string;
  /** Type of the finalised value; a mismatch is a cell error. */
  valueType?: 'number' | 'string' | 'boolean' | 'date' | 'any';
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

/** Decimal accumulation in scaled integers, half-even rounding of the inputs. */
interface Dec {
  big: bigint;
  n: number;
  scale: number;
}
function toScaled(x: number, scale: number): bigint {
  const text = Math.abs(x).toFixed(Math.min(100, scale + 15));
  const [int = '0', frac = ''] = text.split('.');
  const keep = frac.slice(0, scale).padEnd(scale, '0');
  const rest = frac.slice(scale);
  let v = BigInt(int + keep);
  const half = '5'.padEnd(rest.length, '0');
  if (rest > half || (rest === half && v % 2n === 1n)) v += 1n;
  return x < 0 ? -v : v;
}
function fromScaled(v: bigint, scale: number): number {
  const neg = v < 0n;
  const digits = (neg ? -v : v).toString().padStart(scale + 1, '0');
  const text = scale
    ? `${digits.slice(0, digits.length - scale)}.${digits.slice(digits.length - scale)}`
    : digits;
  return Number(`${neg ? '-' : ''}${text}`);
}

type SumState = Sum | Dec;
const isDec = (s: SumState): s is Dec => 'big' in s;
const sumStateFor = (o: PivotAggregatorOptions): SumState =>
  o.numericMode === 'decimal'
    ? { big: 0n, n: 0, scale: o.decimalScale ?? 2 }
    : { sum: 0, c: 0, n: 0 };
function sumPlus(
  s: SumState,
  x: number,
  sign: 1 | -1,
  o: PivotAggregatorOptions,
): void {
  if (isDec(s)) {
    s.big += BigInt(sign) * toScaled(x, s.scale);
    s.n += sign;
  } else if (o.numericMode === 'float') {
    s.sum += sign * x;
    s.n += sign;
  } else {
    sumAdd(s, sign * x);
    if (sign < 0) s.n -= 2;
  }
}
const sumValue = (s: SumState, o: PivotAggregatorOptions): number =>
  isDec(s)
    ? fromScaled(s.big, s.scale)
    : o.numericMode === 'float'
      ? s.sum
      : sumOf(s);

const sumAgg: WarPivotGridAggregator<SumState> = {
  init: sumStateFor,
  add(s, v, o) {
    const x = numeric(v, o);
    if (x !== undefined) sumPlus(s, x, 1, o);
    return s;
  },
  remove(s, v, o) {
    const x = numeric(v, o);
    if (x !== undefined) sumPlus(s, x, -1, o);
    return s;
  },
  merge(a, b) {
    if (isDec(a) && isDec(b)) {
      a.big += b.big;
      a.n += b.n;
    } else if (!isDec(a) && !isDec(b)) {
      sumAdd(a, b.sum);
      sumAdd(a, b.c);
      a.n += b.n - 2;
    }
    return a;
  },
  result: (s, o) => (s.n > 0 ? sumValue(s, o) : null),
  capabilities: { remove: true, merge: true },
};

const avgAgg: WarPivotGridAggregator<SumState> = {
  ...sumAgg,
  result: (s, o) => (s.n > 0 ? sumValue(s, o) / s.n : null),
};

const countRowsAgg: WarPivotGridAggregator<{ n: number }> = {
  init: () => ({ n: 0 }),
  add: (s) => ((s.n += 1), s),
  remove: (s) => ((s.n -= 1), s),
  merge: (a, b) => ((a.n += b.n), a),
  result: (s) => s.n,
  capabilities: { remove: true, merge: true },
};

const countAgg: WarPivotGridAggregator<{ n: number }> = {
  init: () => ({ n: 0 }),
  add: (s, v) => ((s.n += isNil(v) ? 0 : 1), s),
  remove: (s, v) => ((s.n -= isNil(v) ? 0 : 1), s),
  merge: (a, b) => ((a.n += b.n), a),
  result: (s) => s.n,
  capabilities: { remove: true, merge: true },
};

const countNonEmptyAgg: WarPivotGridAggregator<{ n: number }> = {
  ...countAgg,
  add: (s, v) => ((s.n += isEmpty(v) ? 0 : 1), s),
  remove: (s, v) => ((s.n -= isEmpty(v) ? 0 : 1), s),
};

function distinctKeyOf(v: unknown, o: PivotAggregatorOptions): unknown {
  const raw = o.distinctKey ? o.distinctKey(v) : v;
  if (raw instanceof Date) return `d:${raw.getTime()}`;
  if (raw !== null && typeof raw === 'object') return raw; // by reference
  return o.caseSensitive === false && typeof raw === 'string'
    ? `string:${raw.toLocaleLowerCase()}`
    : `${typeof raw}:${pivotText(raw)}`;
}
const distinctAgg: WarPivotGridAggregator<Map<unknown, number>> = {
  init: () => new Map(),
  add(s, v, o) {
    if (!isNil(v)) {
      const k = distinctKeyOf(v, o);
      s.set(k, (s.get(k) ?? 0) + 1);
    }
    return s;
  },
  remove(s, v, o) {
    if (!isNil(v)) {
      const k = distinctKeyOf(v, o);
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
    add: (s, v, o) => (isNil(v) ? s : extremeAdd(s, v, sign, o.comparer)),
    merge: (a, b) => (b.has ? extremeAdd(a, b.v, sign) : a),
    result: (s) => (s.has ? s.v : null),
    capabilities: { merge: true },
  };
}
function extremeAdd(
  s: { v: unknown; has: boolean },
  v: unknown,
  sign: 1 | -1,
  comparer: (a: unknown, b: unknown) => number = pivotCompare,
): { v: unknown; has: boolean } {
  if (!s.has || comparer(v, s.v) * sign < 0) {
    s.v = v;
    s.has = true;
  }
  return s;
}

/** Values collected for the order statistics. */
function collector(
  finish: (xs: number[], o: PivotAggregatorOptions) => unknown,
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
    result: (s, o) => (s.length ? finish(s, o) : null),
    capabilities: { remove: true, merge: true },
  };
}

function median(xs: number[], o: PivotAggregatorOptions): number {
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
function ss(xs: number[]): number {
  const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
  return xs.reduce((a, b) => a + (b - mean) ** 2, 0);
}
export const sampleVariance = (xs: number[]): number | null =>
  xs.length > 1 ? ss(xs) / (xs.length - 1) : null;
export const populationVariance = (xs: number[]): number | null =>
  xs.length ? ss(xs) / xs.length : null;
const root = (v: number | null): number | null =>
  v === null ? null : Math.sqrt(v);

interface Ordered {
  has: boolean;
  v: unknown;
  ord: unknown;
  idx: number;
}
function orderedPick(last: boolean): WarPivotGridAggregator<Ordered> {
  return {
    init: () => ({ has: false, v: null, ord: undefined, idx: 0 }),
    add(s, v, o, c) {
      if (o.skipNulls && isNil(v)) return s;
      const ord = c?.order ?? c?.index ?? 0;
      const idx = c?.index ?? 0;
      let cmp = s.has ? pivotCompare(ord, s.ord) : 0;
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

const weightedAgg: WarPivotGridAggregator<{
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
  varp: collector(populationVariance),
  stdevp: collector((xs) => root(populationVariance(xs))),
  first: orderedPick(false),
  last: orderedPick(true),
  weightedAvg: weightedAgg,
  countRows: countRowsAgg,
};
builtIns['var'] = builtIns['variance'] as WarPivotGridAggregator;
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
  'varp',
  'stdevp',
  'first',
  'last',
  'weightedAvg',
  'countRows',
];

/** Registry of the aggregators known to one engine. */
export class PivotAggregatorRegistry {
  private readonly custom = new Map<string, WarPivotGridAggregator>();

  /** Registers a custom aggregator; inconsistent definitions throw. */
  register(
    name: string,
    definition: WarPivotGridAggregator,
    options: { override?: boolean } = {},
  ): void {
    if (!name) throw new Error('Aggregator name must not be empty');
    if (name in builtIns && !options.override)
      throw new Error(
        `"${name}" is a built-in aggregator; pass override: true to replace it`,
      );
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

  /** Removes a custom aggregator; returns whether it existed. */
  unregister(name: string): boolean {
    return this.custom.delete(name);
  }

  has(name: string): boolean {
    return this.custom.has(name);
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
