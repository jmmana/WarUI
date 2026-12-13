/** Facet counts per value plus numeric summaries over a column, for the current row subset. */
export function getGridFacets<T extends Record<string, unknown>>(
  rows: readonly T[],
  column: string,
) {
  const counts = new Map<string, number>();
  const nums: number[] = [];
  for (const r of rows) {
    const v = r[column];
    counts.set(String(v), (counts.get(String(v)) ?? 0) + 1);
    if (typeof v === 'number') nums.push(v);
  }
  const sum = nums.reduce((a, b) => a + b, 0);
  return {
    counts: [...counts]
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value)),
    summary: nums.length
      ? {
          min: Math.min(...nums),
          max: Math.max(...nums),
          sum,
          avg: sum / nums.length,
        }
      : undefined,
  };
}
