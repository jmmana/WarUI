export interface GridJavaPage<T> {
  readonly records: T[];
  readonly total: number;
}

export interface GridDataProvider<T> {
  fetch(offset: number, limit: number): GridJavaPage<T>;
  validate(row: T, column: string, value: unknown): string | undefined;
}

/** Server-driven view model mirroring a Java GridDataProvider; edits go to listeners only when valid. */
export class GridJavaView<T extends { id: string }> {
  columns: string[] = [];
  private listeners: ((e: {
    key: string;
    column: string;
    value: unknown;
  }) => void)[] = [];
  errors: Record<string, string> = {};
  constructor(
    private readonly provider: GridDataProvider<T>,
    private readonly pageSize = 10,
  ) {}
  setColumns(cols: string[]): void {
    this.columns = cols;
  }
  addEditListener(
    fn: (e: { key: string; column: string; value: unknown }) => void,
  ): void {
    this.listeners.push(fn);
  }
  page(n: number): T[] {
    return this.provider.fetch(n * this.pageSize, this.pageSize).records;
  }
  /** Returns the value to display: the new one when accepted, the previous one when rejected. */
  edit(row: T, column: string, value: unknown, previous: unknown): unknown {
    const err = this.provider.validate(row, column, value);
    const k = `${row.id}:${column}`;
    if (err) {
      this.errors[k] = err;
      return previous;
    }
    delete this.errors[k];
    this.listeners.forEach((l) => l({ key: row.id, column, value }));
    return value;
  }
}
