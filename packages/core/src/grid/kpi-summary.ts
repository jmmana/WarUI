/** KPI summary tiles: aggregates per column, optionally split by a field. */
export function buildGridKpiTiles<T extends Record<string, unknown>>(
  rows: readonly T[],
  columns: readonly {
    field: string;
    aggregate: 'sum' | 'avg' | 'count' | 'max' | 'min';
  }[],
  splitBy?: string,
) {
  const groups = new Map<string, T[]>();
  for (const r of rows) {
    const k = splitBy ? JSON.stringify(r[splitBy]) : 'all';
    groups.set(k, [...(groups.get(k) ?? []), r]);
  }
  return [...groups].map(([key, items]) => ({
    key: splitBy ? (JSON.parse(key) as string) : 'All rows',
    values: columns.map((c) => {
      const nums = items
        .map((r) => Number(r[c.field]))
        .filter((n) => !Number.isNaN(n));
      const sum = nums.reduce((a, b) => a + b, 0);
      const value =
        c.aggregate === 'count'
          ? items.length
          : c.aggregate === 'sum'
            ? sum
            : c.aggregate === 'avg'
              ? nums.length
                ? sum / nums.length
                : 0
              : c.aggregate === 'max'
                ? Math.max(...nums)
                : Math.min(...nums);
      return { field: c.field, aggregate: c.aggregate, value };
    }),
  }));
}
