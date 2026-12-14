export interface GridRowModelQuery {
  readonly groupBy?: string;
  readonly sortBy?: string;
  readonly stages: readonly { name: string; callback?: boolean }[];
}

export interface GridRowModelResult {
  readonly order: string[];
  readonly groups: Record<string, number>;
  readonly total: number;
}

/** Synchronous reference row model. */
export function gridBuildRowModel(
  rows: readonly Record<string, unknown>[],
  q: GridRowModelQuery,
): GridRowModelResult {
  const sorted = [...rows];
  if (q.sortBy)
    sorted.sort((a, b) =>
      String(a[q.sortBy!]).localeCompare(String(b[q.sortBy!])),
    );
  const groups: Record<string, number> = {};
  if (q.groupBy)
    for (const r of sorted)
      groups[String(r[q.groupBy])] = (groups[String(r[q.groupBy])] ?? 0) + 1;
  return {
    order: sorted.map((r) => String(r.id)),
    groups,
    total: sorted.length,
  };
}

/** Worker pipeline: newer queries supersede older completions; callback stages follow the sync fallback policy. */
export class GridWorkerRowModel {
  private seq = 0;
  constructor(
    private readonly worker: (
      rows: readonly Record<string, unknown>[],
      q: GridRowModelQuery,
    ) => Promise<GridRowModelResult>,
    private readonly policy: 'sync-fallback' | 'error' = 'sync-fallback',
    private readonly onRowModelError: (e: Error) => void = () => undefined,
  ) {}
  rowModelCapabilities(): { callbackStages: boolean } {
    return { callbackStages: false };
  }
  cancelRowModel(): void {
    this.seq++;
  }
  async run(
    rows: readonly Record<string, unknown>[],
    q: GridRowModelQuery,
  ): Promise<GridRowModelResult | undefined> {
    const mine = ++this.seq;
    if (q.stages.some((s) => s.callback)) {
      if (this.policy === 'error') {
        this.onRowModelError(
          new Error('callback stages are not supported in the worker'),
        );
        return undefined;
      }
      return gridBuildRowModel(rows, q);
    }
    const res = await this.worker(rows, q);
    return mine === this.seq ? res : undefined;
  }
}
