export interface GridPivotLimits {
  readonly maxResultColumns?: number;
  readonly maxDistinctKeys?: number;
  readonly maxSourceRows?: number;
  readonly onExceed?: 'block' | 'truncate' | 'warn';
}

export interface GridPivotLimitEvent {
  readonly limit: keyof Omit<GridPivotLimits, 'onExceed'>;
  readonly actual: number;
  readonly threshold: number;
}

export interface GridPivotStats {
  readonly rowCount: number;
  readonly groupCount: number;
  readonly resultColumnCount: number;
  readonly timings: {
    readonly cardinalityMs: number;
    readonly totalMs: number;
  };
}

/** Cheap cardinality check run before the full aggregation. */
export function gridCheckPivotLimits(
  rows: readonly Readonly<Record<string, unknown>>[],
  columnField: string,
  valueCount: number,
  limits: GridPivotLimits,
): { ok: boolean; events: GridPivotLimitEvent[]; stats: GridPivotStats } {
  const start = Date.now();
  const events: GridPivotLimitEvent[] = [];
  if (limits.maxSourceRows !== undefined && rows.length > limits.maxSourceRows)
    events.push({
      limit: 'maxSourceRows',
      actual: rows.length,
      threshold: limits.maxSourceRows,
    });
  const keys = new Set<unknown>();
  for (const r of rows) keys.add(r[columnField]);
  if (
    limits.maxDistinctKeys !== undefined &&
    keys.size > limits.maxDistinctKeys
  )
    events.push({
      limit: 'maxDistinctKeys',
      actual: keys.size,
      threshold: limits.maxDistinctKeys,
    });
  const resultColumns = keys.size * valueCount;
  if (
    limits.maxResultColumns !== undefined &&
    resultColumns > limits.maxResultColumns
  )
    events.push({
      limit: 'maxResultColumns',
      actual: resultColumns,
      threshold: limits.maxResultColumns,
    });
  const ms = Date.now() - start;
  return {
    ok: events.length === 0 || limits.onExceed === 'warn',
    events,
    stats: {
      rowCount: rows.length,
      groupCount: keys.size,
      resultColumnCount: resultColumns,
      timings: { cardinalityMs: ms, totalMs: ms },
    },
  };
}

/** Documented benchmark methodology specification. */
export const gridPivotBenchmarkSpec = {
  datasets: [1_000, 10_000, 100_000],
  runs: 5,
  report: ['median ms', 'p95 ms'],
  script: 'tools/bench/pivot.mjs',
} as const;
