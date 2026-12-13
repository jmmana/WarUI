/** Range = max - min. */
export function gridRangeAggregate(values: readonly number[]): number | null {
  return values.length === 0 ? null : Math.max(...values) - Math.min(...values);
}

/** Extent returns both ends. */
export function gridExtentAggregate(
  values: readonly number[],
): [number, number] | null {
  return values.length === 0
    ? null
    : [Math.min(...values), Math.max(...values)];
}

/** Net change uses the first and last rows by the order field, not by display order. */
export function gridNetChangeAggregate(
  rows: readonly Record<string, unknown>[],
  field: string,
  aggOrderBy: string,
): number | null {
  const ordered = rows
    .filter(
      (r) => typeof r[aggOrderBy] === 'number' && typeof r[field] === 'number',
    )
    .sort((a, b) => (a[aggOrderBy] as number) - (b[aggOrderBy] as number));
  const first = ordered[0];
  const last = ordered[ordered.length - 1];
  return first && last
    ? (last[field] as number) - (first[field] as number)
    : null;
}
