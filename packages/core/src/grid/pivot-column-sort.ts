export interface GridPivotColumnSort {
  readonly by: string;
  readonly direction: 'asc' | 'desc';
  readonly absolute?: boolean;
}

export interface GridPivotResultColumn {
  readonly key: string;
  readonly total: boolean;
  readonly grandTotals: Readonly<Record<string, number>>;
}

/** Orders pivot columns by the selected measure's grand totals; total columns keep their position. */
export function gridSortPivotColumns(
  columns: readonly GridPivotResultColumn[],
  sort: GridPivotColumnSort,
): GridPivotResultColumn[] {
  const dir = sort.direction === 'desc' ? -1 : 1;
  const val = (c: GridPivotResultColumn) => {
    const v = c.grandTotals[sort.by] ?? 0;
    return sort.absolute ? Math.abs(v) : v;
  };
  const data = columns
    .filter((c) => !c.total)
    .sort((a, b) => (val(a) - val(b)) * dir);
  let i = 0;
  return columns.map((c) =>
    c.total ? c : (data[i++] as GridPivotResultColumn),
  );
}
