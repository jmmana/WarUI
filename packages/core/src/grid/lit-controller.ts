export interface GridLitHost {
  addController(c: unknown): void;
  requestUpdate(): void;
}

/** Lit-style reactive controller: data changes schedule host updates; reconnect keeps one subscription per slice. */
export class GridReactiveController<R extends { id: string; name: string }> {
  rows: R[] = [];
  sortState: 'asc' | 'desc' | undefined;
  private subs = new Set<string>();
  constructor(
    private readonly host: GridLitHost,
    private readonly slices: readonly string[] = ['rows', 'sort'],
  ) {
    host.addController(this);
  }
  hostConnected(): void {
    for (const s of this.slices) this.subs.add(s);
  }
  hostDisconnected(): void {
    this.subs.clear();
  }
  get subscriptions(): number {
    return this.subs.size;
  }
  setRows(rows: R[]): void {
    this.rows = rows;
    this.host.requestUpdate();
  }
  sort(dir: 'asc' | 'desc'): void {
    this.sortState = dir;
    this.rows = [...this.rows].sort((a, b) =>
      dir === 'asc'
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name),
    );
    this.host.requestUpdate();
  }
  headerState(): string {
    return this.sortState
      ? `aria-sort=${this.sortState === 'asc' ? 'ascending' : 'descending'}`
      : 'aria-sort=none';
  }
}
