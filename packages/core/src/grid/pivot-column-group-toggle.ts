export interface GridPivotColumnGroup {
  readonly path: readonly string[];
  readonly leaves: readonly string[];
}

export class GridPivotColumnGroups {
  private readonly expanded = new Map<string, boolean>();
  private readonly toggles: { path: readonly string[]; expanded: boolean }[] =
    [];

  constructor(
    private groups: readonly GridPivotColumnGroup[],
    private readonly columnSubtotals: boolean,
  ) {}

  /** Collapsing requires column subtotals; the chevron is hidden otherwise. */
  chevronVisible(): boolean {
    return this.columnSubtotals;
  }

  setExpanded(path: readonly string[], value: boolean): boolean {
    if (!this.columnSubtotals) return false;
    this.expanded.set(path.join('\u0001'), value);
    this.toggles.push({ path, expanded: value });
    return true;
  }

  isExpanded(path: readonly string[]): boolean {
    return this.expanded.get(path.join('\u0001')) ?? true;
  }

  getState(): Record<string, boolean> {
    return Object.fromEntries(
      this.groups.map((g) => [g.path.join('/'), this.isExpanded(g.path)]),
    );
  }

  /** Columns shown: a collapsed group shows only its subtotal. */
  visibleColumns(): string[] {
    return this.groups.flatMap((g) =>
      this.isExpanded(g.path)
        ? [...g.leaves, `${g.path.join('/')} subtotal`]
        : [`${g.path.join('/')} subtotal`],
    );
  }

  /** State survives recomputation when the keys still exist. */
  recompute(groups: readonly GridPivotColumnGroup[]): void {
    this.groups = groups;
    const keep = new Set(groups.map((g) => g.path.join('\u0001')));
    for (const k of [...this.expanded.keys()])
      if (!keep.has(k)) this.expanded.delete(k);
  }

  get toggleEvents(): readonly {
    path: readonly string[];
    expanded: boolean;
  }[] {
    return this.toggles;
  }
}
