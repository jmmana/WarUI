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

type Errors = readonly WarPropertyValidationError[];

interface Check {
  readonly core: Core;
  /** Rows this code marked as invalid. */
  readonly marked: Set<string>;
  errors: Errors;
  running?: AbortController | undefined;
}

const getRows = (core: Core): PropertyRow[] =>
  core.rows().filter((row): row is PropertyRow => row.kind === 'property');

const hasNoError = (errors: Errors): boolean =>
  errors.every((error) => error.severity !== 'error');

async function getError(
  core: Core,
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
    const [target] = getState(core.grid).targets;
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

function setErrors(check: Check, next: Errors): void {
  if (JSON.stringify(next) === JSON.stringify(check.errors)) return;
  check.errors = next;
  const detail = { valid: hasNoError(next), source: 'api' };
  check.core.emitter.emit('validationChange', detail);
}

/** The setMarks of a row goes when its value is edited. */
function setMarks(
  { core, marked }: Check,
  rows: readonly PropertyRow[],
  found: Errors,
): void {
  const { drafts } = getState(core.grid);
  for (const row of rows) {
    const path = core.format(row.path);
    const error = found.find((one) => one.path === path);
    if (error?.severity !== 'error' || row.message) continue;
    const text = formatScalar(row.value);
    drafts.set(row.id, { text, message: error.message });
    marked.add(row.id);
  }
  core.grid.requestUpdate();
}

/** Nothing when a newer call took its place. */
async function handleRun(
  check: Check,
  pick: (row: PropertyRow) => boolean,
): Promise<Errors | undefined> {
  const { core, marked } = check;
  check.running?.abort();
  const controller = (check.running = new AbortController());
  const { drafts } = getState(core.grid);
  for (const { id } of getRows(core).filter(pick))
    if (marked.delete(id)) drafts.delete(id);
  const rows = getRows(core).filter(pick);
  const found = await Promise.all(
    rows.map((row) => getError(core, row, controller.signal)),
  );
  if (controller.signal.aborted) return undefined;
  const list = found.filter((one) => one !== undefined);
  setMarks(check, rows, list);
  return list;
}

/** A value that was fixed leaves the list. */
function handleFixes(check: Check): void {
  check.core.grid.addEventListener('war-value-change', (event) => {
    const { key } = (event as CustomEvent<{ key: string }>).detail;
    setErrors(
      check,
      check.errors.filter(
        (error) => check.core.getKeys(error.path)?.join('.') !== key,
      ),
    );
  });
}

/** The validation methods of the API. */
export function createValidation(
  core: Core,
  { focusProperty }: ReturnType<typeof createNavigation>,
) {
  const check: Check = { core, marked: new Set(), errors: [] };
  handleFixes(check);
  return {
    /** A call made while this one waits cancels it: nothing is then valid. */
    async validate({ focusFirstInvalid = false } = {}) {
      const errors = await handleRun(check, () => true);
      if (!errors) return { valid: false, errors: [] };
      setErrors(check, errors);
      await core.draw();
      const first = errors.find((error) => error.severity === 'error');
      if (focusFirstInvalid && first) await focusProperty(first.path);
      return { valid: hasNoError(errors), errors };
    },
    async validateProperty(path: string): Promise<ValidationResult> {
      const id = JSON.stringify(core.getKeys(path));
      const errors = await handleRun(check, (row) => row.id === id);
      if (!errors) return { valid: false, errors: [] };
      const others = check.errors.filter((error) => error.path !== path);
      setErrors(check, [...others, ...errors]);
      await core.draw();
      return { valid: hasNoError(errors), errors };
    },
    isValid: (): boolean => hasNoError(check.errors),
    getErrors: (): Errors => [...check.errors],
  };
}
