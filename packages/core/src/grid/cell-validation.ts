import { GridConfigError, type GridApi } from './create-grid.js';
import { resolveDirection } from '../i18n/locale.js';
import { formatValidatorMessage } from './safe-error.js';
import {
  compileRule,
  resolveRuleMessage,
  type ValidationRule,
} from './validation-rules.js';

/** A validation failure. `key` is a stable machine name such as `min`. */
export interface ValidationError {
  readonly key: string;
  readonly message: string;
  /** Rule parameters. Present on built-in rule errors, whose message resolves lazily. */
  readonly params?: Readonly<Record<string, unknown>>;
}

export interface ValidatorContext<TRow extends object> {
  readonly rowId: string;
  readonly field: string;
  readonly row: TRow;
}

/** Synchronous validator. Returns null when the value is valid. */
export type ValidatorFn<TRow extends object = object> = (
  value: unknown,
  context: ValidatorContext<TRow>,
) => ValidationError | null;

export interface ValidatedColumn<TRow extends object> {
  readonly id: string;
  readonly validators?: ValidatorFn<TRow> | readonly ValidatorFn<TRow>[];
  /** Built-in declarative rules. They run before function validators and errors are merged. */
  readonly rules?: readonly ValidationRule[];
}

/** Payload of `cellValidationChange`. */
export interface CellValidationChange {
  readonly rowId: string;
  readonly field: string;
  readonly value: unknown;
  readonly errors: readonly ValidationError[];
}

export interface CellValidationOptions<TRow extends object> {
  readonly columns: readonly ValidatedColumn<TRow>[];
  /** Must match the grid's getRowId. */
  readonly getRowId: (row: TRow, index: number) => string | number;
  /** Defaults to true. */
  readonly enabled?: boolean;
  /** When true an invalid commit is not stored. Defaults to false (keep the invalid value). */
  readonly revertOnInvalid?: boolean;
  readonly onCellValidationChange?: (event: CellValidationChange) => void;
  /** Grid-level message templates by rule key. */
  readonly validationMessages?: Readonly<Record<string, string>>;
  /** Locale of default rule messages. Defaults to 'en'. */
  readonly locale?: string;
}

export interface CommitResult {
  readonly committed: boolean;
  readonly errors: readonly ValidationError[];
}

export interface CellAria {
  readonly invalid: boolean;
  /** Id of the error message element, or undefined when valid. */
  readonly describedBy: string | undefined;
  readonly message: string;
}

export interface CellValidation {
  /** Writes a value, running the validators exactly once. */
  commit(rowId: string, field: string, value: unknown): CommitResult;
  /** Validates the current value of a cell. */
  validateCell(rowId: string, field: string): readonly ValidationError[];
  getCellErrors(rowId: string, field: string): readonly ValidationError[];
  /** Re-validates every cell of the validated columns. */
  revalidate(): void;
  isEnabled(): boolean;
  /** Disabling clears all errors. Enabling re-validates. */
  setEnabled(enabled: boolean): void;
  setRevertOnInvalid(revert: boolean): void;
  /** Changes the message locale and re-resolves stored messages without re-running validators. */
  setLocale(locale: string): void;
  getLocale(): string;
  /** Text direction of the locale, for rendering messages. */
  getDirection(): 'ltr' | 'rtl';
  getInvalidCount(): number;
  getErrorId(rowId: string, field: string): string;
  getCellAria(rowId: string, field: string): CellAria;
  onCellValidationChange(
    listener: (event: CellValidationChange) => void,
  ): () => void;
  dispose(): void;
}

const none: readonly ValidationError[] = Object.freeze([]);
const sep = '\u0000';

/** Synchronous per-column cell validation. Errors are keyed by row id, so they survive virtualization. */
export function createCellValidation<TRow extends object>(
  api: GridApi<TRow>,
  options: CellValidationOptions<TRow>,
): CellValidation {
  const isArray: (value: unknown) => boolean = Array.isArray;
  if (!isArray(options?.columns))
    throw new GridConfigError('columns', 'expected an array');
  if (typeof options.getRowId !== 'function')
    throw new GridConfigError('getRowId', 'expected a function');
  const known = new Map(api.getColumns().map((c) => [c.id, c]));
  const validators = new Map<string, readonly ValidatorFn<TRow>[]>();
  const overrides = new Map<string, Map<string, string>>();
  const gridMessages = options.validationMessages;
  let locale = options.locale ?? 'en';
  options.columns.forEach((def, i) => {
    if (!known.has(def.id))
      throw new GridConfigError(
        `columns[${i}].id`,
        `unknown column "${def.id}"`,
      );
    const raw = def.validators;
    const rules = def.rules ?? [];
    if (!isArray(rules))
      throw new GridConfigError(`columns[${i}].rules`, 'expected an array');
    if (raw === undefined && !rules.length) return;
    const own = new Map<string, string>();
    const compiled = rules.map((rule, r) => {
      if (typeof rule.message === 'string') own.set(rule.rule, rule.message);
      return compileRule(rule, `columns[${i}].rules[${r}]`);
    });
    if (own.size) overrides.set(def.id, own);
    const list: ValidatorFn<TRow>[] = [
      ...compiled,
      ...(raw === undefined
        ? []
        : typeof raw === 'function'
          ? [raw]
          : [...raw]),
    ];
    if (list.some((fn) => typeof fn !== 'function'))
      throw new GridConfigError(
        `columns[${i}].validators`,
        'expected functions',
      );
    validators.set(def.id, list);
  });
  let enabled = options.enabled !== false;
  let revert = options.revertOnInvalid === true;
  let disposed = false;
  const store = new Map<string, readonly ValidationError[]>();
  const listeners = new Set<(event: CellValidationChange) => void>();
  if (options.onCellValidationChange)
    listeners.add(options.onCellValidationChange);
  const key = (rowId: string, field: string) => `${rowId}${sep}${field}`;
  const localize = (field: string, error: ValidationError): ValidationError => {
    const message = error.params
      ? resolveRuleMessage(error.key, error.params, error.message, {
          override: overrides.get(field)?.get(error.key),
          messages: gridMessages,
          locale,
        })
      : error.message;
    return Object.freeze({
      key: error.key,
      message: formatValidatorMessage(message),
      ...(error.params && { params: error.params }),
    });
  };

  const emit = (event: CellValidationChange) => {
    for (const l of [...listeners]) {
      try {
        l(event);
      } catch (error) {
        console.error(error);
      }
    }
  };
  const node = (rowId: string, field: string) => {
    const found = api.getRowNode(rowId);
    if (!found) throw new GridConfigError('rowId', `unknown row "${rowId}"`);
    if (!known.has(field))
      throw new GridConfigError('field', `unknown column "${field}"`);
    return found;
  };
  const run = (
    rowId: string,
    field: string,
    value: unknown,
    row: TRow,
  ): readonly ValidationError[] => {
    const defs = validators.get(field);
    if (!enabled || !defs) return none;
    const errors: ValidationError[] = [];
    for (const fn of defs) {
      try {
        const result = fn(value, { rowId, field, row });
        if (result) errors.push(localize(field, result));
      } catch (error) {
        console.error(`validator for "${field}" threw:`, error);
        errors.push(
          Object.freeze({
            key: 'validatorException',
            message: error instanceof Error ? error.message : String(error),
          }),
        );
      }
    }
    return errors.length ? Object.freeze(errors) : none;
  };
  const keep = (
    rowId: string,
    field: string,
    value: unknown,
    errors: readonly ValidationError[],
    always: boolean,
  ) => {
    const k = key(rowId, field);
    const before = JSON.stringify(store.get(k) ?? none);
    if (errors.length) store.set(k, errors);
    else store.delete(k);
    if (always || before !== JSON.stringify(errors))
      emit({ rowId, field, value, errors });
  };
  const all = (visit: (rowId: string, field: string, row: TRow) => void) => {
    api.getState().rows.forEach((row, i) => {
      const rowId = String(options.getRowId(row, i));
      for (const field of validators.keys()) visit(rowId, field, row);
    });
  };

  const controller: CellValidation = {
    commit(rowId, field, value) {
      const found = node(rowId, field);
      const errors = run(rowId, field, value, found.data);
      if (errors.length && revert) {
        emit({ rowId, field, value, errors });
        return { committed: false, errors };
      }
      const column = known.get(field);
      const target = column?.field ?? field;
      if (target.includes('.'))
        throw new GridConfigError(
          'field',
          'expected a column bound to a top-level field',
        );
      const rows = api.getState().rows.slice();
      rows[found.index] = { ...found.data, [target]: value };
      api.setRows(rows);
      api.flush();
      keep(rowId, field, value, errors, true);
      return { committed: true, errors };
    },
    validateCell(rowId, field) {
      const found = node(rowId, field);
      const value = api.getCellValue(found.data, field);
      const errors = run(rowId, field, value, found.data);
      keep(rowId, field, value, errors, false);
      return errors;
    },
    getCellErrors: (rowId, field) => store.get(key(rowId, field)) ?? none,
    revalidate() {
      if (disposed) return;
      all((rowId, field, row) => {
        const value = api.getCellValue(row, field);
        keep(rowId, field, value, run(rowId, field, value, row), false);
      });
    },
    isEnabled: () => enabled,
    setEnabled(value) {
      enabled = value;
      controller.revalidate();
    },
    setRevertOnInvalid(value) {
      revert = value;
    },
    setLocale(next) {
      if (typeof next !== 'string' || !next.trim())
        throw new GridConfigError('locale', 'expected a non-empty string');
      locale = next;
      for (const [k, errs] of [...store]) {
        const at = k.indexOf(sep);
        const rowId = k.slice(0, at);
        const field = k.slice(at + 1);
        const updated = errs.map((e) => localize(field, e));
        if (updated.every((e, n) => e.message === errs[n]?.message)) continue;
        store.set(k, Object.freeze(updated));
        const node = api.getRowNode(rowId);
        if (node)
          emit({
            rowId,
            field,
            value: api.getCellValue(node.data, field),
            errors: updated,
          });
      }
    },
    getLocale: () => locale,
    getDirection: () => resolveDirection(locale),
    getInvalidCount: () => store.size,
    getErrorId: (rowId, field) => `war-grid-error-${rowId}-${field}`,
    getCellAria(rowId, field) {
      const errors = store.get(key(rowId, field)) ?? none;
      return {
        invalid: errors.length > 0,
        describedBy: errors.length
          ? controller.getErrorId(rowId, field)
          : undefined,
        message: errors.map((e) => e.message).join('. '),
      };
    },
    onCellValidationChange(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose() {
      disposed = true;
      listeners.clear();
      store.clear();
    },
  };
  api.onDispose(() => controller.dispose());
  controller.revalidate();
  return controller;
}
