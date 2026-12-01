import { GridConfigError, type GridApi } from './create-grid.js';
import type { CellValidation } from './cell-validation.js';

/** A row-level error. `fields` lists the cells it targets. Without it only the row is marked. */
export interface RowValidationError {
  readonly key: string;
  readonly message: string;
  readonly fields?: readonly string[];
}

export interface RowValidatorContext {
  readonly rowId: string;
}

/** Receives the whole row. Returns null, one error or a list of errors. */
export type RowValidatorFn<TRow extends object = object> = (
  row: TRow,
  context: RowValidatorContext,
) => RowValidationError | readonly RowValidationError[] | null | undefined;

/** Payload of `rowValidationChange`. */
export interface RowValidationChange {
  readonly rowId: string;
  readonly errors: readonly RowValidationError[];
}

export interface RowValidationOptions<TRow extends object> {
  readonly rowValidators: readonly RowValidatorFn<TRow>[];
  /** Must match the grid's getRowId. */
  readonly getRowId: (row: TRow, index: number) => string | number;
  /** Defaults to true. */
  readonly enabled?: boolean;
  readonly onRowValidationChange?: (event: RowValidationChange) => void;
}

export interface RowAria {
  readonly invalid: boolean;
  /** Id of the row error description, or undefined when valid. */
  readonly describedBy: string | undefined;
  /** Messages followed by the affected field header names. */
  readonly description: string;
}

export interface RowValidation {
  getRowErrors(rowId: string): readonly RowValidationError[];
  /** Row errors that mark a cell. Hidden columns never mark a cell. */
  getCellRowErrors(rowId: string, field: string): readonly RowValidationError[];
  getRowAria(rowId: string): RowAria;
  getErrorId(rowId: string): string;
  getInvalidRowCount(): number;
  revalidateRow(rowId: string): readonly RowValidationError[];
  revalidate(): void;
  setRowValidators(validators: readonly RowValidatorFn<TRowAny>[]): void;
  setEnabled(enabled: boolean): void;
  onRowValidationChange(
    listener: (event: RowValidationChange) => void,
  ): () => void;
  dispose(): void;
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type TRowAny = any;

const none: readonly RowValidationError[] = Object.freeze([]);

/**
 * Row-level cross-field validation layered on a cell validation controller.
 * Row validators run after the cell validators, whenever a cell of the row commits.
 */
export function createRowValidation<TRow extends object>(
  api: GridApi<TRow>,
  validation: CellValidation,
  options: RowValidationOptions<TRow>,
): RowValidation {
  const isArray: (value: unknown) => boolean = Array.isArray;
  if (!isArray(options?.rowValidators))
    throw new GridConfigError('rowValidators', 'expected an array');
  if (typeof options.getRowId !== 'function')
    throw new GridConfigError('getRowId', 'expected a function');
  const check = (list: readonly unknown[]) => {
    if (list.some((fn) => typeof fn !== 'function'))
      throw new GridConfigError('rowValidators', 'expected functions');
  };
  check(options.rowValidators);
  let validators: readonly RowValidatorFn<TRow>[] = [...options.rowValidators];
  let enabled = options.enabled !== false;
  let disposed = false;
  const store = new Map<string, readonly RowValidationError[]>();
  const listeners = new Set<(event: RowValidationChange) => void>();
  if (options.onRowValidationChange)
    listeners.add(options.onRowValidationChange);

  const emit = (event: RowValidationChange) => {
    for (const l of [...listeners]) {
      try {
        l(event);
      } catch (error) {
        console.error(error);
      }
    }
  };
  const run = (rowId: string): readonly RowValidationError[] => {
    if (disposed || api.isDisposed()) return none;
    const node = api.getRowNode(rowId);
    if (!node) {
      if (store.delete(rowId)) emit({ rowId, errors: none });
      return none;
    }
    const errors: RowValidationError[] = [];
    if (enabled)
      for (const fn of validators) {
        try {
          const result = fn(node.data, { rowId });
          if (!result) continue;
          const list = isArray(result)
            ? (result as readonly RowValidationError[])
            : [result as RowValidationError];
          for (const e of list) errors.push(Object.freeze({ ...e }));
        } catch (error) {
          console.error('row validator threw:', error);
          errors.push(
            Object.freeze({
              key: 'validatorException',
              message: error instanceof Error ? error.message : String(error),
            }),
          );
        }
      }
    const next = errors.length ? Object.freeze(errors) : none;
    const before = JSON.stringify(store.get(rowId) ?? none);
    if (next.length) store.set(rowId, next);
    else store.delete(rowId);
    if (before !== JSON.stringify(next)) emit({ rowId, errors: next });
    return next;
  };
  const headerOf = (field: string) => {
    const column = api.getColumns().find((c) => c.id === field);
    return column?.header ?? field;
  };

  const controller: RowValidation = {
    getRowErrors: (rowId) => store.get(rowId) ?? none,
    getCellRowErrors(rowId, field) {
      const column = api.getColumns().find((c) => c.id === field);
      if (!column || column.hidden) return none;
      return (store.get(rowId) ?? none).filter((e) =>
        e.fields?.includes(field),
      );
    },
    getErrorId: (rowId) => `war-grid-row-error-${rowId}`,
    getRowAria(rowId) {
      const errors = store.get(rowId) ?? none;
      if (!errors.length)
        return { invalid: false, describedBy: undefined, description: '' };
      const fields = [...new Set(errors.flatMap((e) => e.fields ?? []))];
      const text = errors.map((e) => e.message).join('. ');
      return {
        invalid: true,
        describedBy: controller.getErrorId(rowId),
        description: fields.length
          ? `${text}. Affected: ${fields.map(headerOf).join(', ')}`
          : text,
      };
    },
    getInvalidRowCount: () => store.size,
    revalidateRow: run,
    revalidate() {
      if (disposed) return;
      api.getState().rows.forEach((row, i) => {
        run(String(options.getRowId(row, i)));
      });
    },
    setRowValidators(next) {
      check(next);
      validators = [...next] as readonly RowValidatorFn<TRow>[];
      controller.revalidate();
    },
    setEnabled(value) {
      enabled = value;
      controller.revalidate();
    },
    onRowValidationChange(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      off();
      listeners.clear();
      store.clear();
    },
  };
  const off = validation.onCellValidationChange((event) => {
    run(event.rowId);
  });
  api.onDispose(() => controller.dispose());
  controller.revalidate();
  return controller;
}
