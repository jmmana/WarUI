import { isDevelopment } from '../listbox/dev.js';
import {
  createGridState,
  type GridSort,
  type GridState,
  type SubscribeOptions,
  type Unsubscribe,
} from './state.js';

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
  /** Override snapshot freezing, which defaults to the development setting. */
  readonly development?: boolean;
  /** Receives errors from subscription callbacks and selectors. */
  readonly onSubscriptionError?: (error: unknown) => void;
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
  getState(): GridState<TRow>;
  setSort(sort: readonly GridSort[]): void;
  setSelection(rowIds: readonly string[]): void;
  batch<T>(work: () => T): T;
  select<T>(selector: (snapshot: GridState<TRow>) => T): T;
  subscribe<T>(
    selector: (snapshot: GridState<TRow>) => T,
    listener: (current: T, previous: T) => void,
    options?: SubscribeOptions<T>,
  ): Unsubscribe;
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

  const development = options.development ?? isDevelopment();
  const freeze = <T extends object>(value: T): T =>
    development ? Object.freeze(value) : value;
  let rows: readonly TRow[] = freeze([...options.rows]);
  const columnLookup = new Map<string, ColumnDef<TRow>>();
  const warn =
    options.onWarning ?? ((message: string) => console.warn(message));
  const columns = freeze(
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
          if (development) warn(error.message);
        }
      }
      const definition = freeze({ ...column });
      columnLookup.set(definition.id, definition);
      return definition;
    }),
  );

  const report =
    options.onSubscriptionError ?? ((error: unknown) => console.error(error));
  const store = createGridState<TRow>(
    {
      version: 0,
      columns,
      query: freeze({ sort: freeze([]) }),
      selection: freeze({ rowIds: freeze([]) }),
    },
    freeze,
    report,
  );
  const active = () => {
    const snapshot = store.read();
    if (!snapshot) throw new GridDisposedError();
    return snapshot;
  };
  const getCellValue = (row: TRow, columnId: string): unknown => {
    active();
    const column = columnLookup.get(columnId);
    if (!column)
      throw new GridConfigError('columnId', `unknown column "${columnId}"`);
    if (column.valueGetter) return column.valueGetter(row);
    return column.field === undefined ? undefined : row[column.field];
  };

  let sortKey: readonly GridSort[] | undefined;
  let visible: readonly TRow[] = rows;
  return {
    getVisibleRows() {
      const { sort } = active().query;
      if (sortKey === sort) return visible;
      visible =
        sort.length === 0
          ? rows
          : freeze(
              rows
                .map((row) => ({
                  row,
                  values: sort.map(({ columnId }) =>
                    getCellValue(row, columnId),
                  ),
                }))
                .sort((a, b) => {
                  for (const [index, clause] of sort.entries()) {
                    const order = compare(a.values[index], b.values[index]);
                    if (order)
                      return clause.direction === 'asc' ? order : -order;
                  }
                  return 0;
                })
                .map(({ row }) => row),
            );
      sortKey = sort;
      return visible;
    },
    getRowCount() {
      active();
      return rows.length;
    },
    getColumns: () => active().columns,
    getCellValue,
    getState: active,
    setSort(sort) {
      active();
      const next = freeze(
        sort.map(({ columnId, direction }) => {
          if (
            !columnLookup.has(columnId) ||
            (direction !== 'asc' && direction !== 'desc')
          ) {
            throw new GridConfigError(
              'sort',
              `invalid sort column or direction for "${columnId}"`,
            );
          }
          return freeze({ columnId, direction });
        }),
      );
      store.change((snapshot) => {
        const previous = snapshot.query.sort;
        if (
          next.length === previous.length &&
          next.every(
            (item, i) =>
              item.columnId === previous[i]?.columnId &&
              item.direction === previous[i]?.direction,
          )
        )
          return snapshot;
        return { ...snapshot, query: freeze({ sort: next }) };
      });
    },
    setSelection(rowIds) {
      active();
      const next = freeze([...new Set(rowIds)]);
      store.change((snapshot) => {
        const previous = snapshot.selection.rowIds;
        if (
          next.length === previous.length &&
          next.every((id, i) => id === previous[i])
        )
          return snapshot;
        return { ...snapshot, selection: freeze({ rowIds: next }) };
      });
    },
    batch(work) {
      active();
      return store.batch(work);
    },
    select: (selector) => selector(active()),
    subscribe: (selector, listener, config = {}) =>
      store.subscribe(selector, listener, config, active()),
    dispose() {
      active();
      store.clear();
      columnLookup.clear();
      rows = [];
      visible = [];
      sortKey = undefined;
    },
  };
}

function compare(left: unknown, right: unknown): number {
  if (Object.is(left, right)) return 0;
  if (left == null) return 1;
  if (right == null) return -1;
  if (typeof left === 'number' && typeof right === 'number')
    return left < right ? -1 : left > right ? 1 : 0;
  if (typeof left === 'string' && typeof right === 'string')
    return left < right ? -1 : left > right ? 1 : 0;
  return 0;
}
