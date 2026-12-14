export interface GridEmberSort {
  readonly column: string;
  readonly dir: 'asc' | 'desc';
}

/** Ember Octane style service with tracked state: one adapter per route visit. */
export class GridService {
  static instances = 0;
  gridState: { filter: string; sort?: GridEmberSort } = { filter: '' };
  renders = 0;
  private active = false;
  constructor(
    private readonly issues: readonly { id: string; title: string }[],
    private readonly onGridChange: (s: GridService['gridState']) => void = () =>
      undefined,
  ) {}
  enter(): void {
    if (this.active) return;
    this.active = true;
    GridService.instances++;
  }
  leave(): void {
    if (!this.active) return;
    this.active = false;
    GridService.instances--;
  }
  setFilter(filter: string): void {
    if (filter === this.gridState.filter) return;
    this.gridState = { ...this.gridState, filter };
    this.renders++;
    this.onGridChange(this.gridState);
  }
  headerSort(column: string): GridEmberSort {
    const dir =
      this.gridState.sort?.column === column &&
      this.gridState.sort.dir === 'asc'
        ? 'desc'
        : 'asc';
    const sort = { column, dir } as const;
    this.gridState = { ...this.gridState, sort };
    this.renders++;
    this.onGridChange(this.gridState);
    return sort;
  }
  keyedRows(): { id: string; title: string }[] {
    let rows = this.issues.filter((i) =>
      i.title.toLowerCase().includes(this.gridState.filter.toLowerCase()),
    );
    const s = this.gridState.sort;
    if (s)
      rows = [...rows].sort((a, b) =>
        s.dir === 'asc'
          ? a.title.localeCompare(b.title)
          : b.title.localeCompare(a.title),
      );
    return rows;
  }
}
