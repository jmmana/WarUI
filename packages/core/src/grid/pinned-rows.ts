export type GridPinnedRowSide = 'top' | 'bottom';

/** Pinned top/bottom rows excluded from body counts, with a body height helper. */
export class GridPinnedRows<R> {
  top: readonly R[] = [];
  bottom: readonly R[] = [];
  paneRenders = { top: 0, bottom: 0, body: 0 };
  constructor(private readonly getRowHeight: (row: R) => number = () => 30) {}
  setPinnedRows(side: GridPinnedRowSide, rows: readonly R[]): void {
    if (side === 'top') this.top = rows;
    else this.bottom = rows;
    this.paneRenders[side]++;
  }
  /** Body row count: data rows only; pinned rows are announced separately. */
  bodyRowCount(dataRows: number): number {
    return dataRows;
  }
  ariaRowCount(dataRows: number, headerRows = 1): number {
    return dataRows + headerRows + this.top.length + this.bottom.length;
  }
  bodyHeight(container: number, headerHeight: number): number {
    const sum = (a: readonly R[]) =>
      a.reduce((s, r) => s + this.getRowHeight(r), 0);
    return Math.max(
      0,
      container - headerHeight - sum(this.top) - sum(this.bottom),
    );
  }
  /** Corner cells never scroll: one per pinned row x pinned column. */
  cornerCells(
    pinnedColumnIds: readonly string[],
  ): { side: GridPinnedRowSide; row: number; col: string }[] {
    const out: { side: GridPinnedRowSide; row: number; col: string }[] = [];
    for (const side of ['top', 'bottom'] as const)
      this[side].forEach((_, row) =>
        pinnedColumnIds.forEach((col) => out.push({ side, row, col })),
      );
    return out;
  }
}
