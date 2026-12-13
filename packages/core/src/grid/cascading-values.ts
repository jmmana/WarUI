/** Distinct values of a column given the filters on the other columns (cascading value lists). */
export function getGridAvailableValues<T extends Record<string, unknown>>(
  rows: readonly T[],
  column: string,
  otherFilters: Readonly<Record<string, readonly unknown[]>>,
  scope: 'filtered' | 'all' = 'filtered',
): unknown[] {
  const subset =
    scope === 'all'
      ? rows
      : rows.filter((r) =>
          Object.entries(otherFilters).every(
            ([c, vals]) =>
              c === column || vals.length === 0 || vals.includes(r[c]),
          ),
        );
  return [...new Set(subset.map((r) => r[column]))].sort((a, b) =>
    String(a).localeCompare(String(b)),
  );
}
