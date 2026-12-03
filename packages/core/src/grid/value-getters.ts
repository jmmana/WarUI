import { isDevelopment } from '../listbox/dev.js';
import {
  GridConfigError,
  type ColumnDef,
  type GridApi,
} from './create-grid.js';
import { formatCellText } from './local-data.js';

/** Minimal row node passed to a getter. */
export interface ValueGetterNode<TRow extends object> {
  readonly data: TRow;
  readonly index: number;
}

export interface CellValueGetterParams<
  TRow extends object,
  TContext = unknown,
> {
  readonly data: TRow;
  /** Source position of the row, resolved lazily. Undefined before attach. */
  readonly node: ValueGetterNode<TRow> | undefined;
  readonly colDef: ValueGetterColumnDef<TRow, TContext>;
  /** Value of another column for the same row. Cycles are detected. */
  readonly getValue: (columnId: string) => unknown;
  readonly context: TContext;
}

export interface ValueGetterColumnDef<TRow extends object, TContext = unknown> {
  readonly id: string;
  readonly valueGetter: (
    params: CellValueGetterParams<TRow, TContext>,
  ) => unknown;
}

export interface ValueGetterOptions<TRow extends object, TContext = unknown> {
  readonly columns: readonly ValueGetterColumnDef<TRow, TContext>[];
  readonly context?: TContext;
  readonly development?: boolean;
  readonly onWarning?: (message: string) => void;
  readonly onError?: (event: {
    readonly columnId: string;
    readonly error: unknown;
  }) => void;
}

export interface CellState {
  readonly value: unknown;
  /** Display and accessible text. `#ERROR` for a failed getter. */
  readonly text: string;
  /** Maps to aria-invalid. */
  readonly invalid: boolean;
  /** Accessible description of an error, otherwise empty. */
  readonly description: string;
}

export interface ValueGetters<TRow extends object, TContext = unknown> {
  /** Column definitions for createGrid. Sort, filter and getCellValue use the getters. */
  columnDefs(): ColumnDef<TRow>[];
  /** Binds the grid so refreshCells can rebind rows and getters can read other fields. */
  attach(api: GridApi<TRow>): void;
  getValue(row: TRow, columnId: string): unknown;
  getCellState(row: TRow, columnId: string): CellState;
  getContext(): TContext | undefined;
  setContext(context: TContext): void;
  /** Recomputes values (re-sorts and re-filters) after a context change. */
  refreshCells(): void;
  /** Rows as column id to computed value, for export. */
  exportRows(columnIds?: readonly string[]): Record<string, unknown>[];
  /** Number of getter invocations so far. */
  getInvocationCount(): number;
}

export const valueGetterErrorText = '#ERROR';

/** Computes cell values from whole rows with error isolation and cycle detection. */
export function createValueGetters<TRow extends object, TContext = unknown>(
  options: ValueGetterOptions<TRow, TContext>,
): ValueGetters<TRow, TContext> {
  const isArray: (value: unknown) => boolean = Array.isArray;
  if (!isArray(options.columns))
    throw new GridConfigError('columns', 'expected an array');
  const development = options.development ?? isDevelopment();
  const warn =
    options.onWarning ?? ((message: string) => console.warn(message));
  const defs = new Map<string, ValueGetterColumnDef<TRow, TContext>>();
  options.columns.forEach((def, i) => {
    if (typeof def?.id !== 'string' || !def.id.trim())
      throw new GridConfigError(
        `columns[${i}].id`,
        'expected a non-empty string',
      );
    if (typeof def.valueGetter !== 'function')
      throw new GridConfigError(
        `columns[${i}].valueGetter`,
        'expected a function',
      );
    if (defs.has(def.id))
      throw new GridConfigError(
        `columns[${i}].id`,
        `duplicate column id "${def.id}"`,
      );
    defs.set(def.id, def);
  });
  let context = options.context;
  let api: GridApi<TRow> | undefined;
  let invocations = 0;
  const stack: { row: TRow; id: string }[] = [];

  const fail = (columnId: string, error: unknown) => {
    if (development) console.error(`valueGetter "${columnId}" failed:`, error);
    try {
      options.onError?.({ columnId, error });
    } catch (e) {
      console.error(e);
    }
  };

  function evaluate(
    row: TRow,
    id: string,
  ): { value: unknown; error?: unknown } {
    const def = defs.get(id);
    if (!def) {
      const value = api
        ? api.getCellValue(row, id)
        : (row as Record<string, unknown>)[id];
      return { value };
    }
    if (stack.some((s) => s.row === row && s.id === id)) {
      const error = new Error(
        `Circular getValue reference: ${[...stack.map((s) => s.id), id].join(' -> ')}`,
      );
      fail(id, error);
      return { value: undefined, error };
    }
    stack.push({ row, id });
    invocations++;
    try {
      const params: CellValueGetterParams<TRow, TContext> = {
        data: row,
        get node() {
          if (!api) return undefined;
          const index = api.getState().rows.indexOf(row);
          return index < 0 ? undefined : { data: row, index };
        },
        colDef: def,
        context: context as TContext,
        getValue: (other) => evaluate(row, other).value,
      };
      const result = def.valueGetter(params);
      if (
        typeof result === 'object' &&
        result !== null &&
        typeof (result as { then?: unknown }).then === 'function'
      ) {
        void Promise.resolve(result).catch(() => undefined);
        if (development)
          warn(
            `valueGetter "${id}" returned a Promise, which is not supported.`,
          );
        return {
          value: undefined,
          error: new TypeError('A valueGetter must not return a Promise'),
        };
      }
      return { value: result };
    } catch (error) {
      fail(id, error);
      return { value: undefined, error };
    } finally {
      stack.pop();
    }
  }

  const controller: ValueGetters<TRow, TContext> = {
    columnDefs: () =>
      [...defs.keys()].map((id) => ({
        id,
        valueGetter: (row: TRow) => evaluate(row, id).value,
      })),
    attach(next) {
      api = next;
    },
    getValue: (row, id) => evaluate(row, id).value,
    getCellState(row, id) {
      const { value, error } = evaluate(row, id);
      if (error !== undefined)
        return {
          value: undefined,
          text: valueGetterErrorText,
          invalid: true,
          description:
            error instanceof Error ? error.message : formatCellText(error),
        };
      return {
        value,
        text: formatCellText(value),
        invalid: false,
        description: '',
      };
    },
    getContext: () => context,
    setContext(next) {
      context = next;
    },
    refreshCells() {
      if (!api || api.isDisposed()) return;
      api.setRows([...api.getState().rows]);
      api.flush();
    },
    exportRows(columnIds) {
      const ids =
        columnIds ??
        (api ? api.getColumns().map((c) => c.id) : [...defs.keys()]);
      const rows = api ? api.getRowModel().sort : [];
      return rows.map((row) => {
        const out: Record<string, unknown> = {};
        for (const id of ids) out[id] = evaluate(row, id).value;
        return out;
      });
    },
    getInvocationCount: () => invocations,
  };
  return controller;
}
