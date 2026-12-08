/** GRID-A07-F24, F25: column spanning, row spanning and merging equal values. */

export interface SpanColumn<TRow> {
  readonly id: string;
  readonly pinned?: 'left' | 'right';
  readonly colSpan?: (params: {
    readonly row: TRow;
    readonly rowIndex: number;
  }) => number;
  readonly rowSpan?: (params: {
    readonly row: TRow;
    readonly rowIndex: number;
  }) => number;
  readonly mergeIdentical?: boolean;
  readonly mergeComparator?: (a: unknown, b: unknown) => boolean;
  readonly valueGetter?: (row: TRow) => unknown;
}

export interface CellSpan {
  readonly colSpan: number;
  readonly rowSpan: number;
  /** Set on a covered cell: where the cell that covers it starts. */
  readonly anchor?: { readonly row: number; readonly col: number };
}

export interface CellSpanOptions<TRow> {
  readonly getColumns: () => readonly SpanColumn<TRow>[];
  readonly getRows: () => readonly TRow[];
  /** Rows of different heights cannot be merged; spanning is then switched off. */
  readonly variableRowHeight?: boolean;
  readonly onWarning?: (message: string) => void;
}

const single: CellSpan = Object.freeze({ colSpan: 1, rowSpan: 1 });

/**
 * Computes spans for the current rows and columns; recomputed whenever either
 * array changes (sort, filter, data update, reorder). Selecting a covered cell
 * selects the anchor row.
 */
export function createCellSpans<TRow extends object>(
  options: CellSpanOptions<TRow>,
) {
  const warn = options.onWarning ?? ((message) => console.warn(message));
  const warned = new Set<string>();
  const once = (message: string) => {
    if (!warned.has(message)) warn(message);
    warned.add(message);
  };
  let rows: readonly TRow[] | undefined;
  let columns: readonly SpanColumn<TRow>[] | undefined;
  let map = new Map<string, CellSpan>();

  const compute = () => {
    const nextRows = options.getRows();
    const nextColumns = options.getColumns();
    if (nextRows === rows && nextColumns === columns) return;
    rows = nextRows;
    columns = nextColumns;
    map = new Map();
    const cover = (row: number, col: number, height: number, width: number) => {
      if (height === 1 && width === 1) return;
      for (let y = row; y < row + height; y++)
        for (let x = col; x < col + width; x++)
          map.set(
            `${y}:${x}`,
            y === row && x === col
              ? { colSpan: width, rowSpan: height }
              : { colSpan: 1, rowSpan: 1, anchor: { row, col } },
          );
    };
    nextRows.forEach((row, rowIndex) => {
      nextColumns.forEach((column, col) => {
        if (!column.colSpan || map.get(`${rowIndex}:${col}`)?.anchor) return;
        const wanted = Math.max(
          1,
          Math.floor(column.colSpan({ row, rowIndex })),
        );
        let width = 1;
        while (
          width < wanted &&
          col + width < nextColumns.length &&
          nextColumns[col + width]?.pinned === column.pinned
        )
          width++;
        if (width < wanted && col + width < nextColumns.length)
          once(`Column "${column.id}": a span cannot cross a pinned boundary.`);
        cover(rowIndex, col, 1, width);
      });
    });
    nextColumns.forEach((column, col) => {
      if (!column.rowSpan && !column.mergeIdentical) return;
      if (options.variableRowHeight) {
        once('Row spanning is off because rows have variable heights.');
        return;
      }
      const value = (row: TRow) =>
        column.valueGetter
          ? column.valueGetter(row)
          : (row as Record<string, unknown>)[column.id];
      const same = column.mergeComparator ?? Object.is;
      let rowIndex = 0;
      while (rowIndex < nextRows.length) {
        const row = nextRows[rowIndex] as TRow;
        let height = 1;
        if (column.mergeIdentical)
          while (
            rowIndex + height < nextRows.length &&
            same(value(row), value(nextRows[rowIndex + height] as TRow))
          )
            height++;
        else
          height = Math.min(
            nextRows.length - rowIndex,
            Math.max(1, Math.floor(column.rowSpan!({ row, rowIndex }))),
          );
        if (!map.has(`${rowIndex}:${col}`)) cover(rowIndex, col, height, 1);
        rowIndex += height;
      }
    });
  };

  return {
    get(rowIndex: number, colIndex: number): CellSpan {
      compute();
      return map.get(`${rowIndex}:${colIndex}`) ?? single;
    },
    /** The cell that owns a position: itself, or the one covering it. */
    anchorOf(rowIndex: number, colIndex: number) {
      compute();
      return (
        map.get(`${rowIndex}:${colIndex}`)?.anchor ?? {
          row: rowIndex,
          col: colIndex,
        }
      );
    },
  };
}
