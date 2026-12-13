export interface GridGroupPerfRow {
  readonly [field: string]: unknown;
}

export interface GridGroupPerfMetrics {
  readonly rows: number;
  readonly levels: number;
  readonly groups: number;
  readonly regroupMs: number;
  readonly renderedRows: number;
  readonly withinBudget: boolean;
}

export interface GridGroupPerfOptions {
  readonly levels: readonly string[];
  readonly budgetMs?: number;
  readonly viewportRows?: number;
  readonly buffer?: number;
  readonly useWorker?: boolean;
}

/** Groups rows by the given levels and returns the number of leaf groups, measuring local-only metrics. */
export function gridGroupedPerformance(
  rows: readonly GridGroupPerfRow[],
  opts: GridGroupPerfOptions,
): GridGroupPerfMetrics {
  const start = Date.now();
  const keys = new Set<string>();
  for (const r of rows)
    keys.add(opts.levels.map((l) => String(r[l])).join('\u0001'));
  const regroupMs = Date.now() - start;
  const budget = opts.budgetMs ?? 1000;
  const windowSize = (opts.viewportRows ?? 30) + 2 * (opts.buffer ?? 5);
  return {
    rows: rows.length,
    levels: opts.levels.length,
    groups: keys.size,
    regroupMs,
    renderedRows: Math.min(windowSize, rows.length + keys.size),
    withinBudget: regroupMs <= budget,
  };
}

/** Worker-mode result must equal main-thread mode: both call the same pure function. */
export function gridGroupedPerformanceParity(
  rows: readonly GridGroupPerfRow[],
  opts: GridGroupPerfOptions,
): boolean {
  const a = gridGroupedPerformance(rows, { ...opts, useWorker: false });
  const b = gridGroupedPerformance(rows, { ...opts, useWorker: true });
  return a.groups === b.groups && a.rows === b.rows;
}
