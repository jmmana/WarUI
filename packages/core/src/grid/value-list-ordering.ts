export type WarGridValueComparator = (a: string, b: string) => number;

/** Orders filter value lists: natural (numeric aware), by frequency or a custom comparator; blanks last. */
export function orderGridFilterValues(
  values: readonly string[],
  mode: 'natural' | 'frequency' | 'custom',
  comparator?: WarGridValueComparator,
): string[] {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  const unique = [...counts.keys()];
  const blank = (v: string) => v === '';
  const cmp: WarGridValueComparator =
    mode === 'frequency'
      ? (a, b) =>
          (counts.get(b) ?? 0) - (counts.get(a) ?? 0) || a.localeCompare(b)
      : mode === 'custom' && comparator
        ? comparator
        : (a, b) => a.localeCompare(b, undefined, { numeric: true });
  return unique.sort(
    (a, b) => Number(blank(a)) - Number(blank(b)) || cmp(a, b),
  );
}
