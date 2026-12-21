import type { WarPivotGridFilter } from './pivot-filter-types.js';

/** True when a range filter has its bounds the wrong way round. */
export const isBoundsSwapped = (
  f: Extract<WarPivotGridFilter, { type: 'label' }>,
  locale?: string,
): boolean =>
  (f.operator === 'between' || f.operator === 'notBetween') &&
  f.valueTo !== undefined &&
  new Intl.Collator(locale, { numeric: !!f.numericCollation }).compare(
    f.value,
    f.valueTo,
  ) > 0;


// ------------------------------------------------------------------- values

/** Tells whether a value matches a value filter. */
export function isValueMatch(
  f: Extract<WarPivotGridFilter, { type: 'value' }>,
  v: unknown,
  decimals?: number,
): boolean {
  if (typeof v !== 'number' || Number.isNaN(v)) {
    const passes =
      f.nullsPass ??
      (f.operator === 'notBetween' || f.operator === 'notEquals');
    return passes;
  }
  const r =
    f.usePrecision && decimals !== undefined ? Number(v.toFixed(decimals)) : v;
  const a = f.value;
  const b = f.valueTo ?? f.value;
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  switch (f.operator) {
    case 'equals':
      return r === a;
    case 'notEquals':
      return r !== a;
    case 'greaterThan':
      return r > a;
    case 'greaterOrEqual':
      return r >= a;
    case 'lessThan':
      return r < a;
    case 'lessOrEqual':
      return r <= a;
    case 'between':
      return r >= lo && r <= hi;
    case 'notBetween':
      return r < lo || r > hi;
  }
}
