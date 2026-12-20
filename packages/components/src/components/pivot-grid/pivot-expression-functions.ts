import type { PivotExprFunction, PivotExprFunctionSignature } from './pivot-expression-types.js';

// ------------------------------------------------------------- functions

export const num = (v: unknown): number => (typeof v === 'number' ? v : Number(v));

export const text = (v: unknown): string =>
  v === null || v === undefined
    ? ''
    : typeof v === 'object'
      ? JSON.stringify(v)
      : (v as string | number | boolean).toString();

const blank = (v: unknown): boolean =>
  v === null || v === undefined || v === '';

const date = (v: unknown): Date | undefined => {
  const d = v instanceof Date ? v : new Date(v as string | number);
  return Number.isNaN(d.getTime()) ? undefined : d;
};


export const PIVOT_EXPRESSION_FUNCTIONS: Record<
  string,
  { fn: PivotExprFunction; sig: PivotExprFunctionSignature }
> = {
  IF: { fn: (c, a, b) => (c ? a : b), sig: { arity: [3, 3] } },
  IFS: {
    fn: (...a) => {
      for (let i = 0; i + 1 < a.length; i += 2) if (a[i]) return a[i + 1];
      return null;
    },
    sig: { arity: [2, 40] },
  },
  AND: {
    fn: (...a) => a.every(Boolean),
    sig: { arity: [1, 40], returns: 'boolean' },
  },
  OR: {
    fn: (...a) => a.some(Boolean),
    sig: { arity: [1, 40], returns: 'boolean' },
  },
  NOT: { fn: (a) => !a, sig: { arity: [1, 1], returns: 'boolean' } },
  ISBLANK: { fn: (a) => blank(a), sig: { arity: [1, 1], returns: 'boolean' } },
  COALESCE: {
    fn: (...a) => a.find((v) => !blank(v)) ?? null,
    sig: { arity: [1, 40] },
  },
  ABS: {
    fn: (a) => Math.abs(num(a)),
    sig: { arity: [1, 1], returns: 'number' },
  },
  ROUND: {
    fn: (a, d = 0) => {
      const f = 10 ** num(d);
      return Math.round((num(a) + Number.EPSILON) * f) / f;
    },
    sig: { arity: [1, 2], returns: 'number' },
  },
  MIN: {
    fn: (...a) => Math.min(...a.map(num)),
    sig: { arity: [1, 40], returns: 'number' },
  },
  MAX: {
    fn: (...a) => Math.max(...a.map(num)),
    sig: { arity: [1, 40], returns: 'number' },
  },
  POW: {
    fn: (a, b) => num(a) ** num(b),
    sig: { arity: [2, 2], returns: 'number' },
  },
  SQRT: {
    fn: (a) => Math.sqrt(num(a)),
    sig: { arity: [1, 1], returns: 'number' },
  },
  LOG: {
    fn: (a, b) =>
      b === undefined ? Math.log(num(a)) : Math.log(num(a)) / Math.log(num(b)),
    sig: { arity: [1, 2], returns: 'number' },
  },
  CONCAT: {
    fn: (...a) => a.map(text).join(''),
    sig: { arity: [1, 40], returns: 'string' },
  },
  LEFT: {
    fn: (a, n = 1) => text(a).slice(0, num(n)),
    sig: { arity: [1, 2], returns: 'string' },
  },
  RIGHT: {
    fn: (a, n = 1) => (num(n) <= 0 ? '' : text(a).slice(-num(n))),
    sig: { arity: [1, 2], returns: 'string' },
  },
  LEN: { fn: (a) => text(a).length, sig: { arity: [1, 1], returns: 'number' } },
  UPPER: {
    fn: (a) => text(a).toUpperCase(),
    sig: { arity: [1, 1], returns: 'string' },
  },
  LOWER: {
    fn: (a) => text(a).toLowerCase(),
    sig: { arity: [1, 1], returns: 'string' },
  },
  YEAR: {
    fn: (a) => date(a)?.getUTCFullYear() ?? null,
    sig: { arity: [1, 1], returns: 'number' },
  },
  MONTH: {
    fn: (a) => (date(a) ? date(a)!.getUTCMonth() + 1 : null),
    sig: { arity: [1, 1], returns: 'number' },
  },
  DAY: {
    fn: (a) => date(a)?.getUTCDate() ?? null,
    sig: { arity: [1, 1], returns: 'number' },
  },
  DATEDIFF: {
    fn: (a, b, unit = 'day') => {
      const x = date(a);
      const y = date(b);
      if (!x || !y) return null;
      const ms = y.getTime() - x.getTime();
      return unit === 'year'
        ? y.getUTCFullYear() - x.getUTCFullYear()
        : unit === 'month'
          ? (y.getUTCFullYear() - x.getUTCFullYear()) * 12 +
            y.getUTCMonth() -
            x.getUTCMonth()
          : Math.trunc(ms / 86400000);
    },
    sig: { arity: [2, 3], returns: 'number' },
  },
};


/** Aggregate calls usable in measure scope. */
export const PIVOT_MEASURE_FUNCTIONS = [
  'SUM',
  'AVG',
  'COUNT',
  'MIN',
  'MAX',
] as const;
