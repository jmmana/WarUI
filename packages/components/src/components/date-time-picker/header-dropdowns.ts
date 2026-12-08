/** Years of the year dropdown: absolute `[first, last]` or offsets from today. */
export type WarDateTimePickerYearRange =
  readonly [number, number] | { relative: readonly [number, number] };

/**
 * Intersection of the configured range and the years of min/max, in order.
 * Without a range, min and max give the ends and ten years around today fill the rest.
 */
export function dropdownYears(
  range: WarDateTimePickerYearRange | undefined,
  today: number,
  min: number | undefined,
  max: number | undefined,
  order: 'asc' | 'desc' = 'asc',
): number[] {
  const [first, last] =
    range === undefined
      ? [min ?? today - 10, max ?? today + 10]
      : 'relative' in range
        ? [today + range.relative[0], today + range.relative[1]]
        : range;
  const from = Math.max(first, min ?? first);
  const to = Math.min(last, max ?? last);
  const years = Array.from(
    { length: Math.max(to - from + 1, 0) },
    (_, i) => from + i,
  );
  return order === 'desc' ? years.reverse() : years;
}
