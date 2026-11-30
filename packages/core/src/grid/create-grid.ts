import { isDevelopment } from '../listbox/dev.js';

/** A named projection from a top-level row field or a computed value. */
export interface ColumnDef<TRow extends object> {
  readonly id: string;
  readonly field?: Extract<keyof TRow, string>;
  readonly valueGetter?: (row: TRow) => unknown;
}

export interface GridOptions<TRow extends object> {
  readonly rows: readonly TRow[];
  readonly columns: readonly ColumnDef<TRow>[];
  /** Reject fields absent from all supplied rows. Defaults to false. */
  readonly strict?: boolean;
  /** Receives configuration warnings outside strict mode. */
  readonly onWarning?: (message: string) => void;
}

export class GridDisposedError extends Error {
  override name = 'GridDisposedError';

  constructor() {
    super('This grid instance has been disposed.');
  }
}

export class GridConfigError extends Error {
  override name = 'GridConfigError';

  constructor(
    readonly path: string,
    message: string,
  ) {
    super(`${path}: ${message}`);
  }
}

export interface GridApi<TRow extends object> {
  getVisibleRows(): readonly TRow[];
  getRowCount(): number;
  getColumns(): readonly ColumnDef<TRow>[];
  getCellValue(row: TRow, columnId: string): unknown;
  dispose(): void;
}

const isArray: (value: unknown) => boolean = Array.isArray;

/** Creates an isolated instance without a renderer or access to the DOM. */
export function createGrid<TRow extends object>(
  options: GridOptions<TRow>,
): GridApi<TRow> {
  if (!isArray(options.rows)) {
    throw new GridConfigError('rows', 'expected an array');
  }
  if (!isArray(options.columns)) {
    throw new GridConfigError('columns', 'expected an array');
  }

  const rows: readonly TRow[] = Object.freeze([...options.rows]);
  const columnLookup = new Map<string, ColumnDef<TRow>>();
  const warn =
    options.onWarning ?? ((message: string) => console.warn(message));
  const columns = Object.freeze(
    options.columns.map((column, index) => {
      const path = `columns[${index}]`;
      if (typeof column?.id !== 'string' || !column.id.trim()) {
        throw new GridConfigError(`${path}.id`, 'expected a non-empty string');
      }
      if (columnLookup.has(column.id)) {
        throw new GridConfigError(
          `${path}.id`,
          `duplicate column id "${column.id}"`,
        );
      }
      if (
        column.valueGetter !== undefined &&
        typeof column.valueGetter !== 'function'
      ) {
        throw new GridConfigError(`${path}.valueGetter`, 'expected a function');
      }
      const field = column.field;
      if (field !== undefined) {
        if (typeof field !== 'string' || !field.trim()) {
          throw new GridConfigError(
            `${path}.field`,
            'expected a non-empty string',
          );
        }
        if (rows.length && !rows.some((row) => field in row)) {
          const error = new GridConfigError(
            `${path}.field`,
            `unknown field "${field}"`,
          );
          if (options.strict) throw error;
          if (isDevelopment()) warn(error.message);
        }
      }
      const definition = Object.freeze({ ...column });
      columnLookup.set(definition.id, definition);
      return definition;
    }),
  );

  let state: { rows: typeof rows; columns: typeof columns } | undefined = {
    rows,
    columns,
  };
  const active = () => {
    if (!state) throw new GridDisposedError();
    return state;
  };

  return {
    getVisibleRows: () => active().rows,
    getRowCount: () => active().rows.length,
    getColumns: () => active().columns,
    getCellValue(row, columnId) {
      active();
      const column = columnLookup.get(columnId);
      if (!column)
        throw new GridConfigError('columnId', `unknown column "${columnId}"`);
      if (column.valueGetter) return column.valueGetter(row);
      return column.field === undefined ? undefined : row[column.field];
    },
    dispose() {
      active();
      state = undefined;
      columnLookup.clear();
    },
  };
}
