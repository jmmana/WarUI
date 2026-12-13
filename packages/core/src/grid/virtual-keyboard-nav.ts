export type GridNavKey =
  | 'ArrowUp'
  | 'ArrowDown'
  | 'ArrowLeft'
  | 'ArrowRight'
  | 'PageUp'
  | 'PageDown'
  | 'Home'
  | 'End';

export interface GridFocusedCell {
  row: number;
  col: number;
}

/** Logical focus that survives virtualization; navigation is coalesced per frame. */
export class GridVirtualFocus {
  focusedCell: GridFocusedCell = { row: 0, col: 0 };
  private pending: GridNavKey[] = [];
  scrollWork = 0;
  constructor(
    private readonly rows: number,
    private readonly cols: number,
    private visibleRows: number,
    private readonly onCellFocused: (c: GridFocusedCell) => void = () =>
      undefined,
  ) {}
  setFocusedCell(c: GridFocusedCell): void {
    this.focusedCell = {
      row: Math.min(this.rows - 1, Math.max(0, c.row)),
      col: Math.min(this.cols - 1, Math.max(0, c.col)),
    };
    this.onCellFocused(this.focusedCell);
  }
  /** PageDown moves by visible rows minus one for context. */
  pageSize(): number {
    return Math.max(1, this.visibleRows - 1);
  }
  key(k: GridNavKey): void {
    this.pending.push(k);
  }
  /** Called once per animation frame: applies all queued keys with a single scroll. */
  frame(): void {
    if (!this.pending.length) return;
    let { row, col } = this.focusedCell;
    for (const k of this.pending) {
      if (k === 'ArrowUp') row--;
      else if (k === 'ArrowDown') row++;
      else if (k === 'ArrowLeft') col--;
      else if (k === 'ArrowRight') col++;
      else if (k === 'PageUp') row -= this.pageSize();
      else if (k === 'PageDown') row += this.pageSize();
      else if (k === 'Home') col = 0;
      else row = this.rows - 1;
    }
    this.pending = [];
    this.scrollWork++;
    this.setFocusedCell({ row, col });
  }
  /** Re-apply focus to whichever recycled node now holds the focused row. */
  isFocusedNode(rowIndex: number, colIndex: number): boolean {
    return (
      this.focusedCell.row === rowIndex && this.focusedCell.col === colIndex
    );
  }
}
