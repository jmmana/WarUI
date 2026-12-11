/** Pure view helpers for WarMultiSelect option rows. */

/** Up to two initials from a name, for avatar fallbacks. */
export function multiSelectInitials(name: string): string {
  const words = name.trim().split(/\s+/u).filter(Boolean);
  if (words.length === 0) return '';
  const first = Array.from(words[0] ?? '')[0] ?? '';
  const last =
    words.length > 1
      ? (Array.from(words[words.length - 1] ?? '')[0] ?? '')
      : '';
  return (first + last).toLocaleUpperCase();
}

export type MultiSelectSelectedSort<T> =
  'insertion' | 'options' | 'alpha' | ((a: T, b: T) => number);

/** Orders selected values; 'options' follows the option list order. Same reference when already ordered. */
export function multiSelectSortSelected<T>(
  values: readonly T[],
  sort: MultiSelectSelectedSort<T>,
  optionIndex: (v: T) => number,
  labelOf: (v: T) => string,
): readonly T[] {
  if (sort === 'insertion') return values;
  const cmp =
    typeof sort === 'function'
      ? sort
      : sort === 'options'
        ? (a: T, b: T) => optionIndex(a) - optionIndex(b)
        : (a: T, b: T) => labelOf(a).localeCompare(labelOf(b));
  const sorted = values
    .map((v, i) => ({ v, i }))
    .sort((a, b) => cmp(a.v, b.v) || a.i - b.i)
    .map((e) => e.v);
  return sorted.every((v, i) => v === values[i]) ? values : sorted;
}

/** Selected first, keeping each half in source order; stable. */
export function multiSelectSelectedFirst<T>(
  items: readonly T[],
  isSelected: (item: T) => boolean,
): readonly T[] {
  const on: T[] = [];
  const off: T[] = [];
  for (const i of items) (isSelected(i) ? on : off).push(i);
  return on.length === 0 || off.length === 0 ? items : [...on, ...off];
}
