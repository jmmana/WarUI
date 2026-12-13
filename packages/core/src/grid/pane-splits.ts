export type GridSplitMode = 'none' | 'horizontal' | 'vertical' | 'both';

export interface GridSplitPane {
  readonly id: string;
  collapsed: boolean;
}

/** Up to four panes over ONE data model; edits write once and every pane reads the same rows. */
export class GridPaneSplits<R extends { id: string }> {
  private panes: GridSplitPane[] = [{ id: 'p1', collapsed: false }];
  private mode: GridSplitMode = 'none';
  focused = 'p1';
  transactions = 0;
  constructor(
    readonly rows: R[],
    private readonly onSplitChange: (
      mode: GridSplitMode,
      position: number,
    ) => void = () => undefined,
  ) {}
  setSplit(mode: GridSplitMode, position = 0.5): void {
    this.mode = mode;
    const n = mode === 'none' ? 1 : mode === 'both' ? 4 : 2;
    this.panes = Array.from(
      { length: n },
      (_, i) => this.panes[i] ?? { id: `p${i + 1}`, collapsed: false },
    );
    this.panes.length = n;
    if (!this.panes.some((p) => p.id === this.focused)) this.focused = 'p1';
    this.onSplitChange(mode, position);
  }
  get paneIds(): string[] {
    return this.panes.map((p) => p.id);
  }
  get splitMode(): GridSplitMode {
    return this.mode;
  }
  /** All panes view the same row objects, so a shared cell edit updates every copy in one transaction. */
  edit(rowId: string, field: keyof R, value: R[keyof R]): void {
    const row = this.rows.find((r) => r.id === rowId);
    if (!row) return;
    row[field] = value;
    this.transactions++;
  }
  view(paneId: string): readonly R[] {
    return this.panes.some((p) => p.id === paneId) ? this.rows : [];
  }
  /** Collapsing the focused pane moves focus to the same cell in the first surviving pane. */
  collapse(
    paneId: string,
    focusedCell: { row: string; col: string },
  ): { pane: string; row: string; col: string } | undefined {
    const pane = this.panes.find((p) => p.id === paneId);
    if (!pane) return undefined;
    pane.collapsed = true;
    const survivor = this.panes.find((p) => !p.collapsed);
    if (!survivor) return undefined;
    if (this.focused === paneId) this.focused = survivor.id;
    return { pane: survivor.id, ...focusedCell };
  }
}
