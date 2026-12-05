import { GridConfigError } from './create-grid.js';

export interface SparseCellsOptions<T = unknown> {
  readonly rowCount: number;
  readonly columnCount: number;
  /** Returned for coordinates that were never written. Defaults to ''. */
  readonly emptyValue?: T;
  readonly onChange?: (change: {
    readonly row: number;
    readonly column: number;
    readonly value: T;
    readonly cleared: boolean;
  }) => void;
}

export interface SparseCells<T = unknown> {
  readonly unbound: true;
  readonly rowCount: number;
  readonly columnCount: number;
  /** Number of stored (non-empty) cells. */
  readonly size: number;
  getCellData(row: number, column: number): T;
  setCellData(row: number, column: number, value: T): void;
  /** Releases the sparse entry. */
  clearCell(row: number, column: number): void;
  resize(rowCount: number, columnCount: number): { dropped: number };
  entries(): { row: number; column: number; value: T }[];
}

/** Unbound grid storage: logical dimensions, only written cells are kept. */
export function createSparseCells<T = unknown>(
  options: SparseCellsOptions<T>,
): SparseCells<T> {
  let rows = options.rowCount;
  let cols = options.columnCount;
  const dim = (n: number, path: string) => {
    if (!Number.isInteger(n) || n < 0)
      throw new GridConfigError(path, `invalid dimension ${n}`);
  };
  dim(rows, 'rowCount');
  dim(cols, 'columnCount');
  const empty = (options.emptyValue ?? '') as T;
  const store = new Map<string, T>();
  const keyOf = (r: number, c: number) => {
    if (!Number.isInteger(r) || r < 0 || r >= rows)
      throw new GridConfigError('row', `index ${r} is outside 0..${rows - 1}`);
    if (!Number.isInteger(c) || c < 0 || c >= cols)
      throw new GridConfigError(
        'column',
        `index ${c} is outside 0..${cols - 1}`,
      );
    return `${r}:${c}`;
  };
  return {
    unbound: true,
    get rowCount() {
      return rows;
    },
    get columnCount() {
      return cols;
    },
    get size() {
      return store.size;
    },
    getCellData(r, c) {
      const key = keyOf(r, c);
      return store.has(key) ? (store.get(key) as T) : empty;
    },
    setCellData(r, c, value) {
      const key = keyOf(r, c);
      store.set(key, value);
      options.onChange?.({ row: r, column: c, value, cleared: false });
    },
    clearCell(r, c) {
      const key = keyOf(r, c);
      if (store.delete(key))
        options.onChange?.({ row: r, column: c, value: empty, cleared: true });
    },
    resize(newRows, newCols) {
      dim(newRows, 'rowCount');
      dim(newCols, 'columnCount');
      let dropped = 0;
      for (const key of [...store.keys()]) {
        const [r, c] = key.split(':').map(Number) as [number, number];
        if (r >= newRows || c >= newCols) {
          store.delete(key);
          dropped += 1;
        }
      }
      rows = newRows;
      cols = newCols;
      return { dropped };
    },
    entries() {
      return [...store].map(([key, value]) => {
        const [row, column] = key.split(':').map(Number) as [number, number];
        return { row, column, value };
      });
    },
  };
}
