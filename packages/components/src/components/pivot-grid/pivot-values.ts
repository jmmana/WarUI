/** Value field configuration: null handling, ids and aggregate rules. No DOM access. */
import type {
  PivotShowAsMode,
  WarPivotGridShowValuesAs,
} from './pivot-show-as.js';

export interface WarPivotGridNullHandling {
  /** Ignore the value (default), count it as zero, or mark the cell. */
  treatAs?: 'ignore' | 'zero' | 'error';
  /** Empty and whitespace only strings count as null (default true). */
  emptyStringIsNull?: boolean;
  /** Strings such as `N/A` that count as null. */
  nullTokens?: readonly string[];
  /** Parse numeric strings with the invariant number format. */
  coerceNumericStrings?: boolean;
  /** Parser for locale formatted strings. */
  parse?: (text: string) => number | undefined;
}

/** Aggregates that need numbers. */
export const PIVOT_NUMERIC_AGGREGATES: ReadonlySet<string> = new Set([
  'sum',
  'average',
  'avg',
  'median',
  'variance',
  'stdev',
  'varp',
  'stdevp',
  'weightedAvg',
]);

export const PIVOT_ADDITIVE_AGGREGATES: ReadonlySet<string> = new Set([
  'sum',
  'count',
  'countRows',
  'countNonEmpty',
]);

export type PivotValueKind = 'ok' | 'null' | 'invalid';

const INVARIANT = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;

export function classifyValue(
  v: unknown,
  nh: WarPivotGridNullHandling,
  numeric: boolean,
): { kind: PivotValueKind; value: unknown } {
  if (v === null || v === undefined) return { kind: 'null', value: null };
  if (typeof v === 'number')
    return Number.isNaN(v)
      ? { kind: 'invalid', value: null }
      : { kind: 'ok', value: v };
  if (typeof v === 'string') {
    const t = v.trim();
    if (nh.emptyStringIsNull !== false && t === '')
      return { kind: 'null', value: null };
    if (nh.nullTokens?.includes(v) || nh.nullTokens?.includes(t))
      return { kind: 'null', value: null };
    if (numeric) {
      if (nh.coerceNumericStrings && INVARIANT.test(t))
        return { kind: 'ok', value: Number(t) };
      const parsed = nh.parse?.(t);
      if (parsed !== undefined && Number.isFinite(parsed))
        return { kind: 'ok', value: parsed };
      return { kind: 'invalid', value: null };
    }
    return { kind: 'ok', value: v };
  }
  if (numeric && !(v instanceof Date)) return { kind: 'invalid', value: null };
  return { kind: 'ok', value: v };
}

export type { PivotShowAsMode, WarPivotGridShowValuesAs };
