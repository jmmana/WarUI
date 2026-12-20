// ------------------------------------------------------------ result guards

export interface WarPivotGridSizeEstimate {
  rowGroups: number;
  columnLeaves: number;
  cells: number;
}


/** Estimates the result from the cardinality of each field. */
export function estimateSize(
  records: readonly Record<string, unknown>[],
  rows: readonly string[],
  columns: readonly string[],
  sample = 5000,
): WarPivotGridSizeEstimate {
  const step = Math.max(1, Math.floor(records.length / sample));
  const seen = new Map<string, Set<unknown>>();
  let n = 0;
  for (let i = 0; i < records.length; i += step) {
    n++;
    const r = records[i] as Record<string, unknown>;
    for (const f of [...rows, ...columns]) {
      const v = r[f];
      (seen.get(f) ?? seen.set(f, new Set()).get(f))?.add(
        v instanceof Date ? v.getTime() : v,
      );
    }
  }
  const card = (f: string) => {
    const c = seen.get(f)?.size ?? 1;
    // the sample can miss values; scale only when the sample is nearly all distinct
    return c >= n * 0.9 ? Math.round((c * records.length) / Math.max(1, n)) : c;
  };
  const prod = (fs: readonly string[]) => fs.reduce((a, f) => a * card(f), 1);
  const rowGroups = rows.length ? Math.min(prod(rows), records.length) : 1;
  const columnLeaves = columns.length
    ? Math.min(prod(columns), records.length)
    : 1;
  return {
    rowGroups,
    columnLeaves,
    cells: Math.min(
      rowGroups * columnLeaves,
      records.length *
        Math.max(1, rows.length + 1) *
        Math.max(1, columns.length + 1),
    ),
  };
}
