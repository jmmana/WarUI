export type ValidationPolicy = 'block' | 'commit-with-error' | 'warn';

export interface GridValidatorContext<TRow extends object = object> {
  readonly rowId: string;
  readonly columnId: string;
  readonly row: TRow;
  /** Aborted when a newer edit supersedes this validation or the row is removed. */
  readonly signal: AbortSignal;
}

/** Returns an error message, or nothing when the value is valid. */
export type Validator<TRow extends object = object> = (
  value: unknown,
  context: GridValidatorContext<TRow>,
) => string | null | undefined | PromiseLike<string | null | undefined>;

export type RowValidator<TRow extends object = object> = (
  row: TRow,
  context: { readonly rowId: string; readonly signal: AbortSignal },
) => string | null | undefined | PromiseLike<string | null | undefined>;

export interface GridValidationError {
  readonly rowId: string;
  /** Absent for row-level errors. */
  readonly columnId?: string;
  readonly message: string;
}

export interface CellValidationResult {
  readonly valid: boolean;
  /** Whether the edit may commit under the active policy. */
  readonly commit: boolean;
  readonly errors: readonly GridValidationError[];
  /** True when a newer validation of the same cell replaced this one. */
  readonly superseded: boolean;
}

export interface ValidationSummary {
  readonly total: number;
  readonly invalid: number;
  readonly errors: readonly GridValidationError[];
  /** Text for a role=status region. */
  readonly message: string;
}

export interface ValidationEngineOptions<TRow extends object = object> {
  readonly validators?: Readonly<Record<string, readonly Validator<TRow>[]>>;
  readonly rowValidators?: readonly RowValidator<TRow>[];
  readonly policy?: ValidationPolicy;
  /** Rows validated per slice by validateAll. Defaults to 500. */
  readonly chunkSize?: number;
  /** Awaited between chunks so the UI stays responsive. Defaults to a macrotask. */
  readonly yieldControl?: () => Promise<void>;
}

const key = (rowId: string, columnId?: string) =>
  `${rowId}\u0000${columnId ?? ''}`;
const defaultYield = () =>
  new Promise<void>((resolve) => setTimeout(resolve, 0));

export interface ValidationEngine<TRow extends object = object> {
  setPolicy(policy: ValidationPolicy): void;
  validateCell(
    rowId: string,
    columnId: string,
    value: unknown,
    row: TRow,
  ): Promise<CellValidationResult>;
  /** Validates all rows in chunks and resolves with a summary. */
  validate(
    rows: readonly { readonly id: string; readonly row: TRow }[],
  ): Promise<ValidationSummary>;
  getValidationErrors(): readonly GridValidationError[];
  isPending(rowId: string, columnId: string): boolean;
  /** Forgets results and aborts pending work for a removed row. */
  removeRow(rowId: string): void;
  /** ARIA attributes for a cell. `describedBy` is the id of the error text element. */
  getCellAria(
    rowId: string,
    columnId: string,
    errorElementId: string,
  ): Record<string, string>;
  on(listener: (errors: readonly GridValidationError[]) => void): () => void;
}

/** Headless validation engine: proposes decide-to-commit and stores results by row and column id. */
export function createValidationEngine<TRow extends object = object>(
  options: ValidationEngineOptions<TRow> = {},
): ValidationEngine<TRow> {
  let policy = options.policy ?? 'block';
  const chunkSize = Math.max(1, options.chunkSize ?? 500);
  const yieldControl = options.yieldControl ?? defaultYield;
  const results = new Map<string, GridValidationError>();
  const controllers = new Map<string, AbortController>();
  const listeners = new Set<(errors: readonly GridValidationError[]) => void>();
  const emit = () => {
    const errors = [...results.values()];
    for (const listener of [...listeners]) listener(errors);
  };
  const messageOf = (error: unknown) =>
    error instanceof Error && error.message
      ? `Validator failed: ${error.message}`
      : 'Validator failed';

  const runCell = async (
    rowId: string,
    columnId: string,
    value: unknown,
    row: TRow,
    signal: AbortSignal,
  ): Promise<string | undefined> => {
    for (const validator of options.validators?.[columnId] ?? []) {
      if (signal.aborted) return undefined;
      try {
        const message = await validator(value, {
          rowId,
          columnId,
          row,
          signal,
        });
        if (message) return message;
      } catch (error) {
        return messageOf(error);
      }
    }
    return undefined;
  };
  const runRow = async (
    rowId: string,
    row: TRow,
    signal: AbortSignal,
  ): Promise<string | undefined> => {
    for (const validator of options.rowValidators ?? []) {
      if (signal.aborted) return undefined;
      try {
        const message = await validator(row, { rowId, signal });
        if (message) return message;
      } catch (error) {
        return messageOf(error);
      }
    }
    return undefined;
  };

  const engine: ValidationEngine<TRow> = {
    setPolicy(next) {
      policy = next;
    },
    async validateCell(rowId, columnId, value, row) {
      const id = key(rowId, columnId);
      controllers.get(id)?.abort();
      const controller = new AbortController();
      controllers.set(id, controller);
      // Cell-level validators run first, then row-level ones.
      let message = await runCell(
        rowId,
        columnId,
        value,
        row,
        controller.signal,
      );
      if (!message && !controller.signal.aborted)
        message = await runRow(rowId, row, controller.signal);
      if (controller.signal.aborted)
        return { valid: true, commit: false, errors: [], superseded: true };
      controllers.delete(id);
      const error: GridValidationError | undefined = message
        ? { rowId, columnId, message }
        : undefined;
      if (error) results.set(id, error);
      else results.delete(id);
      emit();
      return {
        valid: !error,
        commit: !error || policy !== 'block',
        errors: error ? [error] : [],
        superseded: false,
      };
    },
    async validate(rows) {
      const found: GridValidationError[] = [];
      const invalidRows = new Set<string>();
      let sinceYield = 0;
      for (const { id, row } of rows) {
        const controller = new AbortController();
        controllers.set(key(id), controller);
        for (const columnId of Object.keys(options.validators ?? {})) {
          const message = await runCell(
            id,
            columnId,
            (row as Record<string, unknown>)[columnId],
            row,
            controller.signal,
          );
          const cellKey = key(id, columnId);
          if (message) {
            const error = { rowId: id, columnId, message };
            results.set(cellKey, error);
            found.push(error);
            invalidRows.add(id);
          } else results.delete(cellKey);
        }
        const rowMessage = await runRow(id, row, controller.signal);
        const rowKey = key(id);
        if (rowMessage) {
          const error = { rowId: id, message: rowMessage };
          results.set(rowKey, error);
          found.push(error);
          invalidRows.add(id);
        } else results.delete(rowKey);
        controllers.delete(rowKey);
        if (++sinceYield >= chunkSize) {
          sinceYield = 0;
          await yieldControl();
        }
      }
      emit();
      return {
        total: rows.length,
        invalid: invalidRows.size,
        errors: found,
        message:
          invalidRows.size === 0
            ? 'No validation errors'
            : `${invalidRows.size} of ${rows.length} rows have validation errors`,
      };
    },
    getValidationErrors() {
      return [...results.values()];
    },
    isPending(rowId, columnId) {
      return controllers.has(key(rowId, columnId));
    },
    removeRow(rowId) {
      let changed = false;
      for (const [id, controller] of controllers)
        if (id.startsWith(`${rowId}\u0000`)) {
          controller.abort();
          controllers.delete(id);
        }
      for (const id of [...results.keys()])
        if (id.startsWith(`${rowId}\u0000`)) {
          results.delete(id);
          changed = true;
        }
      if (changed) emit();
    },
    getCellAria(rowId, columnId, errorElementId) {
      const aria: Record<string, string> = {};
      if (results.has(key(rowId, columnId))) {
        aria['aria-invalid'] = 'true';
        aria['aria-describedby'] = errorElementId;
      }
      return aria;
    },
    on(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  return engine;
}
