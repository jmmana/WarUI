import type { PivotAggregatorOptions, WarPivotGridAggregator } from './pivot-aggregators-types.js';
import { numeric } from './pivot-aggregators-values.js';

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


export const sumAgg: WarPivotGridAggregator<SumState> = {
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


export const avgAgg: WarPivotGridAggregator<SumState> = {
  ...sumAgg,
  result: (s, o) => (s.n > 0 ? sumValue(s, o) / s.n : null),
};
