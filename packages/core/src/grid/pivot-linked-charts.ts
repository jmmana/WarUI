import type { GridChartModel } from './chart-adapter-interface.js';

export interface GridLinkedPivotRow {
  readonly path: readonly string[];
  readonly value: number;
  readonly total?: boolean;
  readonly collapsed?: boolean;
}

export interface GridPivotChartOptions {
  readonly levels: number;
  readonly includeTotals?: boolean;
}

/** Chart model at the selected level; collapsed groups are charted as their aggregate; totals optional. */
export function gridPivotChartModel(
  rows: readonly GridLinkedPivotRow[],
  opts: GridPivotChartOptions,
): GridChartModel {
  const picked = rows.filter((r) =>
    r.total
      ? opts.includeTotals === true
      : r.path.length === opts.levels ||
        (r.collapsed === true && r.path.length < opts.levels),
  );
  return {
    version: 1,
    type: 'bar',
    categories: picked.map((r) => (r.total ? 'Total' : r.path.join(' / '))),
    series: [{ name: 'Value', values: picked.map((r) => r.value) }],
    axisTitles: {},
  };
}

/** Linked chart debounced to one update per pivot recompute; unlinked charts ignore changes. */
export class GridPivotChartLink {
  linked = true;
  updates = 0;
  model: GridChartModel;
  private pending: readonly GridLinkedPivotRow[] | undefined;

  constructor(
    rows: readonly GridLinkedPivotRow[],
    private readonly opts: GridPivotChartOptions,
  ) {
    this.model = gridPivotChartModel(rows, opts);
  }

  onRecompute(rows: readonly GridLinkedPivotRow[]): void {
    if (this.linked) this.pending = rows;
  }

  /** Called at the end of the debounce window. */
  flush(): void {
    if (!this.pending) return;
    this.model = gridPivotChartModel(this.pending, this.opts);
    this.pending = undefined;
    this.updates += 1;
  }

  unlinkChart(): void {
    this.linked = false;
    this.pending = undefined;
  }
}
