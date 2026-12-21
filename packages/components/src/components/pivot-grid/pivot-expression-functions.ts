import type { PivotExprFunction, PivotExprFunctionSignature } from './pivot-expression-types.js';

// ------------------------------------------------------------- functions

/** Parses a value into a number for expression functions. */
export const parseNumber = (v: unknown): number => (typeof v === 'number' ? v : Number(v));

/** Formats a value as text for expression functions. */
export const formatText = (v: unknown): string =>
  v === null || v === undefined
    ? ''
    : typeof v === 'object'
      ? JSON.stringify(v)
      : (v as string | number | boolean).toString();

const isBlank = (v: unknown): boolean =>
  v === null || v === undefined || v === '';

const parseDate = (v: unknown): Date | undefined => {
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
  ISBLANK: { fn: (a) => isBlank(a), sig: { arity: [1, 1], returns: 'boolean' } },
  COALESCE: {
    fn: (...a) => a.find((v) => !isBlank(v)) ?? null,
    sig: { arity: [1, 40] },
  },
  ABS: {
    fn: (a) => Math.abs(parseNumber(a)),
    sig: { arity: [1, 1], returns: 'number' },
  },
  ROUND: {
    fn: (a, d = 0) => {
      const f = 10 ** parseNumber(d);
      return Math.round((parseNumber(a) + Number.EPSILON) * f) / f;
    },
    sig: { arity: [1, 2], returns: 'number' },
  },
  MIN: {
    fn: (...a) => Math.min(...a.map(parseNumber)),
    sig: { arity: [1, 40], returns: 'number' },
  },
  MAX: {
    fn: (...a) => Math.max(...a.map(parseNumber)),
    sig: { arity: [1, 40], returns: 'number' },
  },
  POW: {
    fn: (a, b) => parseNumber(a) ** parseNumber(b),
    sig: { arity: [2, 2], returns: 'number' },
  },
  SQRT: {
    fn: (a) => Math.sqrt(parseNumber(a)),
    sig: { arity: [1, 1], returns: 'number' },
  },
  LOG: {
    fn: (a, b) =>
      b === undefined ? Math.log(parseNumber(a)) : Math.log(parseNumber(a)) / Math.log(parseNumber(b)),
    sig: { arity: [1, 2], returns: 'number' },
  },
  CONCAT: {
    fn: (...a) => a.map(formatText).join(''),
    sig: { arity: [1, 40], returns: 'string' },
  },
  LEFT: {
    fn: (a, n = 1) => formatText(a).slice(0, parseNumber(n)),
    sig: { arity: [1, 2], returns: 'string' },
  },
  RIGHT: {
    fn: (a, n = 1) => (parseNumber(n) <= 0 ? '' : formatText(a).slice(-parseNumber(n))),
    sig: { arity: [1, 2], returns: 'string' },
  },
  LEN: { fn: (a) => formatText(a).length, sig: { arity: [1, 1], returns: 'number' } },
  UPPER: {
    fn: (a) => formatText(a).toUpperCase(),
    sig: { arity: [1, 1], returns: 'string' },
  },
  LOWER: {
    fn: (a) => formatText(a).toLowerCase(),
    sig: { arity: [1, 1], returns: 'string' },
  },
  YEAR: {
    fn: (a) => parseDate(a)?.getUTCFullYear() ?? null,
    sig: { arity: [1, 1], returns: 'number' },
  },
  MONTH: {
    fn: (a) => (parseDate(a) ? parseDate(a)!.getUTCMonth() + 1 : null),
    sig: { arity: [1, 1], returns: 'number' },
  },
  DAY: {
    fn: (a) => parseDate(a)?.getUTCDate() ?? null,
    sig: { arity: [1, 1], returns: 'number' },
  },
  DATEDIFF: {
    fn: (a, b, unit = 'day') => {
      const x = parseDate(a);
      const y = parseDate(b);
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
