import type { PivotAggregatorOptions } from './pivot-aggregators-types.js';

export const isNum = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v);

export const isNil = (v: unknown): boolean => v === null || v === undefined;

export const isEmpty = (v: unknown): boolean => isNil(v) || v === '';


export function numeric(v: unknown, o: PivotAggregatorOptions): number | undefined {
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
