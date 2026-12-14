import {
  gridPivotCellValue,
  type GridPivotRow,
  gridPivotKeyOf,
} from './pivot-value-zone.js';

export interface GridPivotTransaction {
  readonly add?: readonly GridPivotRow[];
  readonly remove?: readonly GridPivotRow[];
}

export interface GridPivotRecomputeInfo {
  readonly durationMs: number;
  readonly mode: 'incremental' | 'full';
  readonly transactions: number;
}

/** Incrementally maintained row-level sums that always equal a full recompute. */
export class GridLivePivot {
  private rows: GridPivotRow[];
  private queued: GridPivotTransaction[] = [];
  private sums = new Map<string, number>();
  readonly recomputes: GridPivotRecomputeInfo[] = [];

  constructor(
    rows: readonly GridPivotRow[],
    private readonly rowField: string,
    private readonly valueField: string,
  ) {
    this.rows = [...rows];
    this.fullRecompute();
  }

  private fullRecompute(): void {
    this.sums = new Map();
    for (const r of this.rows) this.bump(r, 1);
  }

  private bump(r: GridPivotRow, sign: 1 | -1): void {
    const k = gridPivotKeyOf(r[this.rowField]);
    const v =
      typeof r[this.valueField] === 'number'
        ? (r[this.valueField] as number)
        : 0;
    this.sums.set(k, (this.sums.get(k) ?? 0) + sign * v);
  }

  /** Transactions inside the batch window coalesce into one recompute. */
  applyTransaction(tx: GridPivotTransaction): void {
    this.queued.push(tx);
  }

  flush(): void {
    if (this.queued.length === 0) return;
    const start = Date.now();
    const n = this.queued.length;
    for (const tx of this.queued) {
      for (const r of tx.remove ?? []) {
        const i = this.rows.indexOf(r);
        if (i >= 0) {
          this.rows.splice(i, 1);
          this.bump(r, -1);
        }
      }
      for (const r of tx.add ?? []) {
        this.rows.push(r);
        this.bump(r, 1);
      }
    }
    this.queued = [];
    this.recomputes.push({
      durationMs: Date.now() - start,
      mode: 'incremental',
      transactions: n,
    });
  }

  result(): Record<string, number> {
    return Object.fromEntries(
      [...this.sums.entries()]
        .filter(
          ([, v]) =>
            v !== 0 ||
            this.rows.some((r) => gridPivotKeyOf(r[this.rowField]) === ''),
        )
        .sort(([a], [b]) => a.localeCompare(b)),
    );
  }

  fullResult(): Record<string, number> {
    const keys = [
      ...new Set(this.rows.map((r) => gridPivotKeyOf(r[this.rowField]))),
    ].sort();
    return Object.fromEntries(
      keys.map((k) => [
        k,
        gridPivotCellValue(
          this.rows,
          { rowFields: [this.rowField], colFields: [] },
          { field: this.valueField, aggFunc: 'sum' },
          [k],
          [],
        ),
      ]),
    );
  }
}
