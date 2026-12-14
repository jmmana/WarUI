/** Options for locale-aware text comparison. */
export interface CollationOptions {
  readonly locale?: string;
  readonly sensitivity?: 'base' | 'accent' | 'case' | 'variant';
  readonly numeric?: boolean;
  readonly caseFirst?: 'upper' | 'lower' | 'false';
  /** Where null, undefined and empty values go. Defaults to 'last'. */
  readonly nulls?: 'first' | 'last';
  /** Compare by code point instead of locale rules. */
  readonly ordinal?: boolean;
}

const collators = new Map<string, Intl.Collator>();

/** Returns a cached Intl.Collator for the options. */
export function getCollator(options: CollationOptions = {}): Intl.Collator {
  const key = JSON.stringify([
    options.locale,
    options.sensitivity,
    options.numeric,
    options.caseFirst,
  ]);
  let collator = collators.get(key);
  if (!collator) {
    collator = new Intl.Collator(options.locale, {
      usage: 'sort',
      sensitivity: options.sensitivity ?? 'variant',
      numeric: options.numeric ?? false,
      caseFirst: options.caseFirst ?? 'false',
    });
    collators.set(key, collator);
  }
  return collator;
}

/** Values a column can hold for text comparison. */
export type CollationValue =
  string | number | boolean | bigint | null | undefined;

const isBlank = (v: CollationValue) =>
  v === null || v === undefined || v === '';

/** Comparator for ascending sorts. Blank values obey `nulls`. */
export function createCollationComparator(
  options: CollationOptions = {},
): (a: CollationValue, b: CollationValue) => number {
  const collator = getCollator(options);
  const nullSign = options.nulls === 'first' ? -1 : 1;
  return (a, b) => {
    const blankA = isBlank(a);
    const blankB = isBlank(b);
    if (blankA || blankB)
      return blankA === blankB ? 0 : blankA ? nullSign : -nullSign;
    const x = String(a);
    const y = String(b);
    if (options.ordinal) return x < y ? -1 : x > y ? 1 : 0;
    return collator.compare(x.normalize('NFC'), y.normalize('NFC'));
  };
}

/** Stable sort: equal items keep their original order. Returns a new array. */
export function sortByCollation<T>(
  items: readonly T[],
  getValue: (item: T) => CollationValue,
  options: CollationOptions = {},
  direction: 'asc' | 'desc' = 'asc',
): T[] {
  const compare = createCollationComparator(options);
  const sign = direction === 'asc' ? 1 : -1;
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const va = getValue(a.item);
      const vb = getValue(b.item);
      const blank = isBlank(va) || isBlank(vb);
      const result = compare(va, vb);
      return (blank ? result : result * sign) || a.index - b.index;
    })
    .map((entry) => entry.item);
}
