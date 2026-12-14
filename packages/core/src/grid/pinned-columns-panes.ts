export type GridPinSide = 'left' | 'right' | null;

export interface GridPinnedColumn {
  readonly id: string;
  readonly width: number;
  pinned?: GridPinSide;
}

/** Splits columns into panes, caps pinned widths and supports runtime pin changes. */
export class GridPinnedPanes {
  constructor(
    public columns: GridPinnedColumn[],
    private readonly pinnedPaneMaxWidthRatio = 0.5,
    private readonly onColumnPinned: (
      id: string,
      side: GridPinSide,
    ) => void = () => undefined,
  ) {}
  pinColumn(id: string, side: GridPinSide): void {
    const c = this.columns.find((x) => x.id === id);
    if (!c) return;
    c.pinned = side;
    this.onColumnPinned(id, side);
  }
  panes(): {
    left: GridPinnedColumn[];
    center: GridPinnedColumn[];
    right: GridPinnedColumn[];
  } {
    return {
      left: this.columns.filter((c) => c.pinned === 'left'),
      right: this.columns.filter((c) => c.pinned === 'right'),
      center: this.columns.filter((c) => !c.pinned),
    };
  }
  /** Pane widths; a pinned pane wider than the cap scrolls inside itself (documented overflow). */
  paneWidths(viewport: number): {
    left: number;
    center: number;
    right: number;
    leftOverflow: boolean;
    rightOverflow: boolean;
  } {
    const p = this.panes();
    const sum = (a: GridPinnedColumn[]) => a.reduce((s, c) => s + c.width, 0);
    const cap = viewport * this.pinnedPaneMaxWidthRatio;
    const left = Math.min(sum(p.left), cap);
    const right = Math.min(sum(p.right), cap);
    return {
      left,
      right,
      center: Math.max(0, viewport - left - right),
      leftOverflow: sum(p.left) > cap,
      rightOverflow: sum(p.right) > cap,
    };
  }
  /** All panes share the same row range and offsets, derived once from the scroll top. */
  sharedRowRange(
    scrollTop: number,
    rowHeight: number,
    viewportHeight: number,
  ): { first: number; last: number; offset: number } {
    const first = Math.floor(scrollTop / rowHeight);
    return {
      first,
      last: first + Math.ceil(viewportHeight / rowHeight),
      offset: first * rowHeight,
    };
  }
}
