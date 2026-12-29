/** `validate` with a structured result and checks that may be slow (F18). */
import type { Core } from './api-core.js';
import type { createNavigation } from './api-navigate.js';
import type { WarPropertyValidationError } from './api-types.js';
import { getState } from './grid-state.js';
import { getPath } from './object-path.js';
import { formatScalar } from './property-infer.js';
import type { PropertyRow } from './property-row.js';

export interface ValidationResult {
  readonly valid: boolean;
  readonly errors: readonly WarPropertyValidationError[];
}

export function createValidation(
  core: Core,
  { focusProperty }: ReturnType<typeof createNavigation>,
) {
  const { grid, emitter } = core;
  /** Rows this code marked as invalid. */
  const marked = new Set<string>();
  let errors: readonly WarPropertyValidationError[] = [];
  let running: AbortController | undefined;

  const getRows = (): PropertyRow[] =>
    core.rows().filter((row): row is PropertyRow => row.kind === 'property');

  async function ask(
    row: PropertyRow,
    signal: AbortSignal,
  ): Promise<WarPropertyValidationError | undefined> {
    const path = core.format(row.path);
    const failed = (message: string, severity: 'error' | 'warning' = 'error') =>
      ({ path, message, severity }) as const;
    if (row.message) return failed(row.message);
    const validator = core.options.validators?.[path];
    if (!validator) return undefined;
    try {
      const [target] = getState(grid).targets;
      const value = getPath(target, row.path);
      const answer = await validator(value, target!, { signal });
      if (!answer) return undefined;
      return typeof answer === 'string'
        ? failed(answer)
        : failed(answer.message, answer.severity);
    } catch {
      return failed(core.context().text('propertyGridInvalid'));
    }
  }

  function setErrors(next: readonly WarPropertyValidationError[]): void {
    if (JSON.stringify(next) === JSON.stringify(errors)) return;
    errors = next;
    emitter.emit('validationChange', { valid: isValid(), source: 'api' });
  }

  /** The mark of a row goes when its value is edited. */
  function mark(
    rows: readonly PropertyRow[],
    found: readonly WarPropertyValidationError[],
  ): void {
    const { drafts } = getState(grid);
    for (const row of rows) {
      const path = core.format(row.path);
      const error = found.find((one) => one.path === path);
      if (error?.severity !== 'error' || row.message) continue;
      drafts.set(row.id, {
        text: formatScalar(row.value),
        message: error.message,
      });
      marked.add(row.id);
    }
    grid.requestUpdate();
  }

  function unmark(rows: readonly PropertyRow[]): void {
    const { drafts } = getState(grid);
    for (const { id } of rows) if (marked.delete(id)) drafts.delete(id);
  }

  async function run(
    pick: (row: PropertyRow) => boolean,
  ): Promise<readonly WarPropertyValidationError[] | undefined> {
    running?.abort();
    const controller = (running = new AbortController());
    unmark(getRows().filter(pick));
    const rows = getRows().filter(pick);
    const found = await Promise.all(
      rows.map((row) => ask(row, controller.signal)),
    );
    if (controller.signal.aborted) return undefined;
    const list = found.filter((one) => one !== undefined);
    mark(rows, list);
    return list;
  }

  const isValid = (): boolean =>
    errors.every((error) => error.severity !== 'error');

  /** A call made while this one waits cancels it: nothing is then valid. */
  async function validate({
    focusFirstInvalid = false,
  } = {}): Promise<ValidationResult> {
    const found = await run(() => true);
    if (!found) return { valid: false, errors: [] };
    setErrors(found);
    await core.draw();
    const first = found.find((error) => error.severity === 'error');
    if (focusFirstInvalid && first) await focusProperty(first.path);
    return { valid: isValid(), errors: found };
  }

  async function validateProperty(path: string): Promise<ValidationResult> {
    const id = JSON.stringify(core.getKeys(path));
    const found = await run((row) => row.id === id);
    if (!found) return { valid: false, errors: [] };
    setErrors([...errors.filter((error) => error.path !== path), ...found]);
    await core.draw();
    return {
      valid: found.every((error) => error.severity !== 'error'),
      errors: found,
    };
  }

  // A value that was fixed leaves the list.
  grid.addEventListener('war-value-change', (event) => {
    const { key } = (event as CustomEvent<{ key: string }>).detail;
    setErrors(
      errors.filter((error) => core.getKeys(error.path)?.join('.') !== key),
    );
  });

  return {
    validate,
    validateProperty,
    isValid,
    getErrors: (): readonly WarPropertyValidationError[] => [...errors],
  };
}
