/**
 * The `validation` property of `<war-grid>`: cell, row and grid validators over
 * `createValidationEngine`, warnings, pending state, a summary panel, a save
 * policy and server errors mapped to cells.
 */
import type { WarGridTexts } from './element-texts.js';
import { formatCellText } from './local-data.js';
import {
  compileRule,
  resolveRuleMessage,
  type ValidationRule,
} from './validation-rules.js';
import {
  createValidationEngine,
  type GridValidationError,
  type RowValidator,
  type Validator,
} from './validation-engine.js';

type Row = Record<string, unknown>;

export interface WarGridValidationIssue {
  readonly rowId: string;
  /** Omitted for a row or grid level issue. */
  readonly columnId?: string;
  readonly message: string;
  readonly severity: 'error' | 'warning';
}

export interface WarGridValidationOptions<TRow extends object = Row> {
  /** Declarative rules per column id: required, min, max, pattern, email... */
  readonly rules?: Readonly<Record<string, readonly ValidationRule[]>>;
  /** Validators per column id; return a message to reject. May be async. */
  readonly validators?: Readonly<Record<string, readonly Validator<TRow>[]>>;
  /** Like `validators`, but a message is only a warning and never blocks. */
  readonly warnings?: Readonly<Record<string, readonly Validator<TRow>[]>>;
  /** Cross-field checks of one row. */
  readonly rowValidators?: readonly RowValidator<TRow>[];
  /** Checks across all rows, such as unique values. */
  readonly gridValidators?: readonly ((
    rows: readonly { readonly id: string; readonly row: TRow }[],
  ) => readonly Omit<WarGridValidationIssue, 'severity'>[])[];
  /** `edit` (default) checks an edited cell, `load` also checks every row on show, `manual` only on `validate()`. */
  readonly trigger?: 'edit' | 'load' | 'manual';
  /** What an invalid edit does: `block` (default) never writes it, `keep` writes it and marks it. */
  readonly invalidEdit?: 'block' | 'keep';
  /** What `save()` does with errors: `block` (default), `warn` (asks `confirmSave`) or `allow`. */
  readonly savePolicy?: 'block' | 'warn' | 'allow';
  readonly confirmSave?: (
    issues: readonly WarGridValidationIssue[],
  ) => boolean | Promise<boolean>;
  /** Shows the list of issues under the grid; choosing one focuses its cell. */
  readonly summary?: boolean;
  readonly onChange?: (issues: readonly WarGridValidationIssue[]) => void;
}

export interface WarGridSaveResult {
  readonly saved: boolean;
  readonly issues: readonly WarGridValidationIssue[];
}

/** `element.validationApi`. It keeps its issues while the element redraws. */
export interface WarGridValidation<TRow extends object = Row> {
  getIssues(): readonly WarGridValidationIssue[];
  isPending(rowId: string, columnId: string): boolean;
  /** Checks every row and resolves with the issues. */
  validate(): Promise<readonly WarGridValidationIssue[]>;
  /**
   * Validates, applies the save policy and calls `send`. Errors it resolves
   * with (`{ errors }`) are shown on their cells.
   */
  save(send: (rows: readonly TRow[]) => unknown): Promise<WarGridSaveResult>;
  /** Marks cells with errors reported by a server; an edit of the cell clears them. */
  setServerErrors(
    errors: readonly Omit<WarGridValidationIssue, 'severity'>[],
  ): void;
  clear(): void;
}

export interface ValidationHost<TRow extends object> {
  rows(): readonly { readonly id: string; readonly row: TRow }[];
  /** Language of the built-in rule messages. */
  locale(): string;
  /** Header shown for a column, used as `{field}` in messages. */
  header(columnId: string): string;
  /** Row field a column writes. */
  field(columnId: string): string;
  redraw(): void;
  changed(issues: readonly WarGridValidationIssue[]): void;
}

const keyOf = (rowId: string, columnId = '') => `${rowId}\u0000${columnId}`;

export function createElementValidation<TRow extends object>(
  options: WarGridValidationOptions<TRow>,
  host: ValidationHost<TRow>,
) {
  const validators: Record<string, Validator<TRow>[]> = {};
  for (const [columnId, rules] of Object.entries(options.rules ?? {}))
    validators[columnId] = rules.map((rule) => {
      const check = compileRule(rule);
      return (value, { row, rowId }) => {
        const field = host.header(columnId);
        const error = check(value, { row, rowId, field });
        return (
          error &&
          resolveRuleMessage(
            error.key,
            { field, ...error.params },
            error.message,
            { locale: host.locale(), override: rule.message },
          )
        );
      };
    });
  for (const [columnId, list] of Object.entries(options.validators ?? {}))
    validators[columnId] = [...(validators[columnId] ?? []), ...list];
  const errors = createValidationEngine<TRow>({
    validators,
    ...(options.rowValidators && { rowValidators: options.rowValidators }),
    policy: 'block',
  });
  const warnings = createValidationEngine<TRow>({
    validators: options.warnings ?? {},
    policy: 'warn',
  });
  const server = new Map<string, WarGridValidationIssue>();
  const whole = new Map<string, WarGridValidationIssue>();
  // A refused value is gone from the cell, but its message stays until the next edit.
  const refused = new Map<string, WarGridValidationIssue>();
  const pending = new Set<string>();

  const getIssues = (): WarGridValidationIssue[] => {
    const all = new Map<string, WarGridValidationIssue>();
    const add = (error: GridValidationError, severity: 'error' | 'warning') =>
      all.set(keyOf(error.rowId, error.columnId), { ...error, severity });
    for (const error of warnings.getValidationErrors()) add(error, 'warning');
    for (const error of errors.getValidationErrors()) add(error, 'error');
    for (const map of [whole, refused, server])
      for (const [key, issue] of map) all.set(key, issue);
    return [...all.values()];
  };
  const publish = () => {
    const issues = getIssues();
    options.onChange?.(issues);
    host.changed(issues);
    host.redraw();
  };

  const checkGrid = (
    rows: readonly { readonly id: string; readonly row: TRow }[],
  ) => {
    whole.clear();
    for (const validator of options.gridValidators ?? [])
      for (const issue of validator(rows))
        whole.set(keyOf(issue.rowId, issue.columnId), {
          ...issue,
          severity: 'error',
        });
  };

  const validate = async () => {
    const rows = host.rows();
    await errors.validate(rows);
    await warnings.validate(rows);
    checkGrid(rows);
    refused.clear();
    publish();
    return getIssues();
  };

  // The newest edit of a cell owns the outcome of its checks.
  const attempts = new Map<string, AbortController>();

  const failed = (error: unknown) =>
    error instanceof Error && error.message
      ? `Validator failed: ${error.message}`
      : 'Validator failed';

  /**
   * The first message of a new value, running the column and row validators in
   * order. Synchronous validators answer at once.
   */
  const check = (
    rowId: string,
    columnId: string,
    value: unknown,
    next: TRow,
    signal = new AbortController().signal,
  ): string | undefined | Promise<string | undefined> => {
    const row = host.rows().find((item) => item.id === rowId)?.row ?? next;
    const checks = [
      ...(validators[columnId] ?? []).map(
        (validate) => () => validate(value, { rowId, columnId, row, signal }),
      ),
      ...(options.rowValidators ?? []).map(
        (validate) => () => validate(next, { rowId, signal }),
      ),
    ];
    const run = (
      from: number,
    ): string | undefined | Promise<string | undefined> => {
      for (let index = from; index < checks.length; index++) {
        let result: unknown;
        try {
          result = checks[index]!();
        } catch (error) {
          return failed(error);
        }
        if (result instanceof Promise)
          return result.then(
            (message: unknown) =>
              message ? (message as string) : run(index + 1),
            failed,
          );
        if (result) return result as string;
      }
      return undefined;
    };
    return run(0);
  };

  /**
   * Runs the checks of a new value before it is written. `apply` is called only
   * when they pass: at once for synchronous validators, later for async ones.
   */
  const gate = (
    rowId: string,
    columnId: string,
    value: unknown,
    apply: () => void,
  ): void => {
    const key = keyOf(rowId, columnId);
    attempts.get(key)?.abort();
    const attempt = new AbortController();
    attempts.set(key, attempt);
    const row = host.rows().find((item) => item.id === rowId)?.row;
    if (!row) return apply();
    const settle = (message: string | undefined) => {
      if (attempt.signal.aborted) return;
      pending.delete(key);
      server.delete(key);
      refused.delete(key);
      if (!message) return apply();
      refused.set(key, { rowId, columnId, message, severity: 'error' });
      publish();
    };
    const next = { ...row, [host.field(columnId)]: value };
    const result = check(rowId, columnId, value, next, attempt.signal);
    if (!(result instanceof Promise)) return settle(result);
    pending.add(key);
    host.redraw();
    void result.then(settle);
  };

  const edited = async (rowId: string, columnId: string, value: unknown) => {
    const key = keyOf(rowId, columnId);
    server.delete(key);
    refused.delete(key);
    if (options.trigger === 'manual') return publish();
    const row = host.rows().find((item) => item.id === rowId)?.row;
    if (!row) return;
    pending.add(key);
    host.redraw();
    const [result] = await Promise.all([
      errors.validateCell(rowId, columnId, value, row),
      warnings.validateCell(rowId, columnId, value, row),
    ]);
    // A newer edit of the same cell owns the outcome now.
    if (result.superseded) return;
    pending.delete(key);
    checkGrid(host.rows());
    publish();
  };

  const api: WarGridValidation<TRow> = {
    getIssues,
    isPending: (rowId, columnId) => pending.has(keyOf(rowId, columnId)),
    validate,
    async save(send) {
      refused.clear();
      server.clear();
      const issues = await validate();
      const blocking = issues.filter((issue) => issue.severity === 'error');
      const policy = options.savePolicy ?? 'block';
      if (blocking.length && policy === 'block')
        return { saved: false, issues };
      if (
        issues.length &&
        policy === 'warn' &&
        !(await options.confirmSave?.(issues))
      )
        return { saved: false, issues };
      const reply = (await send(host.rows().map((item) => item.row))) as
        | {
            readonly errors?: readonly Omit<
              WarGridValidationIssue,
              'severity'
            >[];
          }
        | undefined;
      if (reply?.errors?.length) {
        api.setServerErrors(reply.errors);
        return { saved: false, issues: getIssues() };
      }
      return { saved: true, issues };
    },
    setServerErrors(list) {
      server.clear();
      for (const issue of list)
        server.set(keyOf(issue.rowId, issue.columnId), {
          ...issue,
          severity: 'error',
        });
      publish();
    },
    clear() {
      for (const issue of getIssues()) {
        errors.removeRow(issue.rowId);
        warnings.removeRow(issue.rowId);
      }
      server.clear();
      whole.clear();
      refused.clear();
      publish();
    },
  };

  return {
    api,
    /** True when an invalid value must not be written at all. */
    blocks:
      (options.invalidEdit ?? 'block') === 'block' &&
      options.trigger !== 'manual',
    gate,
    check,
    edited,
    validate,
    issueOf(rowId: string, columnId: string) {
      const issues = getIssues().filter((issue) => issue.rowId === rowId);
      return (
        issues.find((issue) => issue.columnId === columnId) ??
        issues.find((issue) => issue.columnId === undefined)
      );
    },
  };
}

export type ElementValidation<TRow extends object> = ReturnType<
  typeof createElementValidation<TRow>
>;

/** Draws a cell with an issue: the value plus the message for screen readers and on hover. */
export function drawIssue(
  host: HTMLElement,
  value: unknown,
  issue: WarGridValidationIssue,
  texts: Pick<WarGridTexts, 'validationError' | 'validationWarning'>,
): void {
  const text = host.ownerDocument.createElement('span');
  text.textContent = formatCellText(value);
  const note = host.ownerDocument.createElement('span');
  note.className = 'wg-sr-only';
  note.textContent = ` ${issue.severity === 'error' ? texts.validationError : texts.validationWarning}: ${issue.message}`;
  host.title = issue.message;
  host.append(text, note);
}
