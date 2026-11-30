import { isDevelopment } from '../listbox/dev.js';
import {
  createGridState,
  type GridSort,
  type GridState,
  type SubscribeOptions,
  type Unsubscribe,
} from './state.js';

import {
  createGridEvents,
  type GridEventMap,
  type GridListener,
  type ListenerOptions,
} from './events.js';
import { indexRows, type RowNode } from './identity.js';
import {
  createPipeline,
  type GridPipeline,
  type GridRowModel,
  type RowModelStage,
} from './pipeline.js';

import {
  createLifecycle,
  type GridAttachment,
  type GridLifecyclePhase,
} from './lifecycle.js';

/** A named projection from a top-level row field or a computed value. */
export interface ColumnDef<TRow extends object> {
  readonly id: string;
  readonly width?: number;
  readonly field?: Extract<keyof TRow, string>;
  readonly valueGetter?: (row: TRow) => unknown;
}

export interface GridOptions<TRow extends object> {
  readonly rows: readonly TRow[];
  readonly columns: readonly ColumnDef<TRow>[];
  /** Reject fields absent from all supplied rows. Defaults to false. */
  readonly strict?: boolean;
  readonly pipeline?: GridPipeline<TRow>;
  readonly getRowId?: (
    row: TRow,
    index: number,
  ) => string | number | bigint | boolean;
  /** Receives configuration warnings outside strict mode. */
  readonly onWarning?: (message: string) => void;
  /** Override snapshot freezing, which defaults to the development setting. */
  readonly development?: boolean;
  /** Receives errors from subscription callbacks and selectors. */
  readonly onSubscriptionError?: (error: unknown) => void;
  readonly onEventError?: (error: unknown) => void;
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
  getRowModel(): GridRowModel<TRow>;
  getStageRows(stage: RowModelStage): readonly TRow[];
  getRowById(id: string): RowNode<TRow> | undefined;
  getRowIndex(id: string): number;
  setRows(rows: readonly TRow[]): void;
  setPipeline(config: GridPipeline<TRow>): void;
  setColumnWidth(id: string, width: number): void;
  focusCell(rowId: string, columnId: string): void;
  on<K extends keyof GridEventMap>(
    event: K,
    listener: GridListener<K>,
    options?: ListenerOptions,
  ): Unsubscribe;
  off<K extends keyof GridEventMap>(event: K, listener: GridListener<K>): void;
  once<K extends keyof GridEventMap>(
    event: K,
    listener: GridListener<K>,
    options?: ListenerOptions,
  ): Unsubscribe;
  setSort(sort: readonly GridSort[]): void;
  setSelection(rowIds: readonly string[]): void;
  batch<T>(work: () => T): T;
  select<T>(selector: (snapshot: GridState<TRow>) => T): T;
  subscribe<T>(
    selector: (snapshot: GridState<TRow>) => T,
    listener: (current: T, previous: T) => void,
    options?: SubscribeOptions<T>,
  ): Unsubscribe;
  getLifecyclePhase(): GridLifecyclePhase;
  attach(attachment: GridAttachment): Promise<void>;
  detach(): void;
  whenReady(): Promise<void>;
  isDisposed(): boolean;
  onDispose(release: () => void): Unsubscribe;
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
  const rows: readonly TRow[] = freeze([...options.rows]);
  const identities = new WeakMap<
    readonly TRow[],
    ReadonlyMap<string, RowNode<TRow>>
  >();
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
  const events = createGridEvents(options.onEventError ?? report);
  const lifecycle = createLifecycle(
    (phase) => events.emit(`lifecycle:${phase}`, { phase }),
    () => new GridDisposedError(),
  );
  const getRowId = options.getRowId;
  let warned = false;
  const index = (next: readonly TRow[]) => {
    identities.set(next, indexRows(next, getRowId));
    if (development && !getRowId && !warned && next.length) {
      warned = true;
      warn(
        'WarGrid is using source indexes for row identity. Supply getRowId for stable IDs.',
      );
    }
  };
  index(rows);
  function pipelineConfig(config: GridPipeline<TRow>) {
    if (
      config.pageSize !== undefined &&
      (!Number.isSafeInteger(config.pageSize) || config.pageSize <= 0)
    )
      throw new GridConfigError(
        'pipeline.pageSize',
        'expected a positive safe integer',
      );
    if (
      config.pageIndex !== undefined &&
      (!Number.isSafeInteger(config.pageIndex) || config.pageIndex < 0)
    )
      throw new GridConfigError(
        'pipeline.pageIndex',
        'expected a non-negative safe integer',
      );
    return freeze({ ...config });
  }
  const store = createGridState<TRow>(
    {
      version: 0,
      columns,
      rows,
      query: freeze({
        sort: freeze([]),
        pipeline: pipelineConfig(options.pipeline ?? {}),
      }),
      selection: freeze({ rowIds: freeze([]) }),
    },
    freeze,
    report,
  );
  const active = () => {
    const snapshot = store.read();
    if (
      !snapshot ||
      lifecycle.phase() === 'disposing' ||
      lifecycle.phase() === 'disposed'
    )
      throw new GridDisposedError();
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

  const pipeline = createPipeline<TRow>(
    getCellValue,
    (stages) =>
      store.afterBatch(() => events.emit('rowModel:recomputed', { stages })),
    freeze,
  );
  const getRowModel = () => {
    const { rows, query } = active();
    return pipeline.read(rows, query.sort, query.pipeline);
  };

  return {
    getVisibleRows: () => getRowModel().visible,
    getRowCount: () => getRowModel().filter.length,
    getRowModel,
    getStageRows: (stage) => getRowModel()[stage],
    getRowById: (id) => identities.get(active().rows)?.get(id),
    getRowIndex: (id) => identities.get(active().rows)?.get(id)?.index ?? -1,
    setRows(next) {
      active();
      const replacement = freeze([...next]);
      index(replacement);
      const replacementIndex = identities.get(replacement);
      store.change((snapshot) => {
        const previous = snapshot.selection.rowIds;
        const rowIds = previous.filter((id) => replacementIndex?.has(id));
        const focused = snapshot.focusedCell;
        const nextSnapshot = {
          ...snapshot,
          rows: replacement,
          selection:
            previous.length === rowIds.length
              ? snapshot.selection
              : freeze({ rowIds: freeze(rowIds) }),
        };
        if (focused && !replacementIndex?.has(focused.rowId)) {
          delete nextSnapshot.focusedCell;
        }
        return nextSnapshot;
      });
    },
    setPipeline(config) {
      active();
      const next = pipelineConfig(config);
      let filterChanged = false;
      store.change(
        (snapshot) => {
          const previous = snapshot.query.pipeline;
          filterChanged = previous.filter !== next.filter;
          if (
            !filterChanged &&
            previous.groupBy === next.groupBy &&
            previous.pageIndex === next.pageIndex &&
            previous.pageSize === next.pageSize
          )
            return snapshot;
          return {
            ...snapshot,
            query: freeze({ ...snapshot.query, pipeline: next }),
          };
        },
        () => {
          if (filterChanged)
            events.emit('filterChanged', { active: next.filter !== undefined });
        },
      );
    },
    setColumnWidth(id, width) {
      active();
      if (!columnLookup.has(id) || !Number.isFinite(width) || width <= 0)
        throw new GridConfigError(
          'columnWidth',
          'expected an existing column and positive width',
        );
      store.change((snapshot) => {
        if (
          snapshot.columns.some(
            (column) => column.id === id && column.width === width,
          )
        )
          return snapshot;
        const columns = snapshot.columns.map((column) =>
          column.id === id ? freeze({ ...column, width }) : column,
        );
        return { ...snapshot, columns: freeze(columns) };
      });
    },
    focusCell(rowId, columnId) {
      active();
      const focusedCell = freeze({ rowId, columnId });
      store.change(
        (snapshot) => {
          if (
            !identities.get(snapshot.rows)?.has(rowId) ||
            !columnLookup.has(columnId)
          )
            throw new GridConfigError(
              'focusedCell',
              'expected an existing row and column',
            );
          return { ...snapshot, focusedCell };
        },
        () => events.emit('cellFocused', focusedCell),
      );
    },
    on(name, listener, config = {}) {
      active();
      return events.register(name, listener, config, false);
    },
    once(name, listener, config = {}) {
      active();
      return events.register(name, listener, config, true);
    },
    off(name, listener) {
      active();
      events.off(name, listener);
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
      store.change(
        (snapshot) => {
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
          return {
            ...snapshot,
            query: freeze({ ...snapshot.query, sort: next }),
          };
        },
        () => events.emit('sortChanged', { sort: next }),
      );
    },
    setSelection(rowIds) {
      active();
      const next = freeze([...new Set(rowIds)]);
      store.change(
        (snapshot) => {
          const previous = snapshot.selection.rowIds;
          if (
            next.length === previous.length &&
            next.every((id, i) => id === previous[i])
          )
            return snapshot;
          return { ...snapshot, selection: freeze({ rowIds: next }) };
        },
        () => events.emit('selectionChanged', { rowIds: next }),
      );
    },
    batch(work) {
      active();
      return store.batch(work);
    },
    select: (selector) => selector(active()),
    subscribe: (selector, listener, config = {}) =>
      store.subscribe(selector, listener, config, active()),
    getLifecyclePhase: lifecycle.phase,
    attach: lifecycle.attach,
    detach: lifecycle.detach,
    whenReady: lifecycle.whenReady,
    isDisposed: () => lifecycle.phase() === 'disposed',
    onDispose: lifecycle.onDispose,
    dispose() {
      lifecycle.dispose(() => {
        store.clear();
        columnLookup.clear();
        pipeline.clear();
        events.clear();
      });
    },
  };
}
