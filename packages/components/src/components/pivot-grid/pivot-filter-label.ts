import type { WarPivotGridFilter } from './pivot-filter-types.js';

// ------------------------------------------------------------------ labels

type LabelFilter = Extract<WarPivotGridFilter, { type: 'label' }>;

/** Between and not-between of a label under a collator. */
function isBetweenLabel(
  f: LabelFilter,
  collator: Intl.Collator,
  text: string,
  empty: boolean,
): boolean {
  let lo = f.value;
  let hi = f.valueTo ?? f.value;
  if (collator.compare(lo, hi) > 0) [lo, hi] = [hi, lo];
  const c1 = collator.compare(text, lo);
  const c2 = collator.compare(text, hi);
  const inc = f.inclusive !== false;
  const inside = inc ? c1 >= 0 && c2 <= 0 : c1 > 0 && c2 < 0;
  if (f.operator === 'between') return !empty && inside;
  return !empty && !inside;
}

/** Tells whether a member label matches a label filter. */
export function isLabelMatch(
  f: LabelFilter,
  label: string | null,
  locale?: string,
): boolean {
  const text = label ?? '';
  const empty = label === null || label === '';
  const sens = f.caseSensitive ? 'variant' : 'accent';
  const collator = new Intl.Collator(locale, {
    sensitivity: sens,
    numeric: !!f.numericCollation,
  });
  const fold = (s: string) =>
    f.caseSensitive ? s : s.toLocaleLowerCase(locale);
  const a = fold(text);
  const v = fold(f.value);
  switch (f.operator) {
    case 'contains':
      return a.includes(v);
    case 'notContains':
      return !a.includes(v);
    case 'beginsWith':
      return a.startsWith(v);
    case 'notBeginsWith':
      return !a.startsWith(v);
    case 'endsWith':
      return a.endsWith(v);
    case 'notEndsWith':
      return !a.endsWith(v);
    case 'equals':
      return collator.compare(text, f.value) === 0;
    case 'notEquals':
      return collator.compare(text, f.value) !== 0;
    case 'greaterThan':
      return !empty && collator.compare(text, f.value) > 0;
    case 'lessThan':
      return !empty && collator.compare(text, f.value) < 0;
    case 'between':
    case 'notBetween':
      return isBetweenLabel(f, collator, text, empty);
  }
}
