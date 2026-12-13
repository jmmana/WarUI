export interface GridAggregationQuery {
  readonly filter: string;
}

export type GridAggregationProvider = (
  columns: readonly string[],
  query: GridAggregationQuery,
) => Promise<Record<string, number>>;

export interface GridProviderOptions {
  readonly provider: GridAggregationProvider;
  readonly manualAggregation?: boolean;
  readonly local: (column: string) => number;
}

/** Fetches server totals; stale responses (superseded by a newer filter) are ignored. Columns without a provider value fall back to local unless manual mode is on. */
export class GridAggregationController {
  private seq = 0;
  private values: Record<string, number> = {};
  loading = false;

  constructor(private readonly opts: GridProviderOptions) {}

  async refresh(
    columns: readonly string[],
    query: GridAggregationQuery,
  ): Promise<boolean> {
    const id = ++this.seq;
    this.loading = true;
    const res = await this.opts.provider(columns, query);
    if (id !== this.seq) return false;
    this.values = res;
    this.loading = false;
    return true;
  }

  get(column: string): number | undefined {
    if (column in this.values) return this.values[column];
    return this.opts.manualAggregation ? undefined : this.opts.local(column);
  }
}
