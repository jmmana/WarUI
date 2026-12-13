export interface CellRef {
  readonly rowId: string;
  readonly columnId: string;
}

export interface DataTransferLike {
  readonly types: readonly string[];
  readonly files?: readonly unknown[];
  getData(type: string): string;
  setData?(type: string, value: string): void;
}

export interface CellDropEvent {
  readonly row: string;
  readonly column: string;
  readonly dataTransfer: DataTransferLike;
  readonly accepted: boolean;
}

export interface CellDragDropOptions {
  readonly cellDragSource?: boolean | ((cell: CellRef) => string | null);
  /** Read-only cells and headers reject drops. */
  readonly isReadOnly?: (cell: CellRef) => boolean;
  readonly onCellDragOver?: (event: { row: string; column: string }) => void;
  readonly onCellDrop?: (event: CellDropEvent) => void;
  readonly getText?: (cell: CellRef) => string;
}

export interface CellDragDrop {
  /** Fills the DataTransfer for a drag that starts on a cell. Returns false when the cell is not a source. */
  start(cell: CellRef, dataTransfer: DataTransferLike): boolean;
  over(
    cell: CellRef | { header: string } | null,
  ): { row: string; column: string } | null;
  drop(
    cell: CellRef | { header: string },
    dataTransfer: DataTransferLike,
  ): CellDropEvent;
  readonly hovered: () => { row: string; column: string } | null;
}

export function createCellDragDrop(
  options: CellDragDropOptions = {},
): CellDragDrop {
  let hovered: { row: string; column: string } | null = null;
  const isCell = (c: CellRef | { header: string }): c is CellRef =>
    'rowId' in c;
  return {
    hovered: () => hovered,
    start(cell, dt) {
      const source = options.cellDragSource;
      if (!source) return false;
      const text =
        typeof source === 'function'
          ? source(cell)
          : (options.getText?.(cell) ?? '');
      if (text === null) return false;
      dt.setData?.('text/plain', text);
      dt.setData?.('application/x-wargrid-cell', JSON.stringify(cell));
      return true;
    },
    over(cell) {
      if (!cell || !isCell(cell)) {
        hovered = null;
        return null;
      }
      hovered = { row: cell.rowId, column: cell.columnId };
      options.onCellDragOver?.(hovered);
      return hovered;
    },
    drop(cell, dataTransfer) {
      const accepted = isCell(cell) && !options.isReadOnly?.(cell);
      const event: CellDropEvent = isCell(cell)
        ? { row: cell.rowId, column: cell.columnId, dataTransfer, accepted }
        : { row: '', column: cell.header, dataTransfer, accepted: false };
      hovered = null;
      options.onCellDrop?.(event);
      return event;
    },
  };
}
