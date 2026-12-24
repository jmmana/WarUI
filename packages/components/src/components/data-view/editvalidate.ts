import { registerDataViewFeatures } from './features.js';
import type { WarDataViewEditing } from './edit.js';

type Key = string | number;
type Item = Record<string, unknown>;

export interface WarDataViewValidationError {
  field: string;
  message: string;
}

export interface WarDataViewFieldRules {
  required?: boolean | string;
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  /** Return a message to fail; may be async. `signal` aborts when a newer check starts. */
  validate?: (
    value: unknown,
    item: Item,
    signal?: AbortSignal,
  ) => string | undefined | Promise<string | undefined>;
  message?: string;
}

declare module './edit.js' {
  interface WarDataViewEditing {
    validators?: Record<string, WarDataViewFieldRules>;
    /** Cross-field rules; returns field -> message. */
    validateItem?: (item: Item) => Record<string, string> | undefined;
    validateOn?: 'input' | 'blur' | 'commit';
    /** Default texts per rule (`required`, `min`, ...); `{min}` takes the rule's value. */
    validationMessages?: Record<string, string>;
    /** Checked after the rules; a commit waits for it. A returned text fails. */
    asyncValidator?: (value: unknown, item: Item, field: string, signal?: AbortSignal) => Promise<string | undefined>;
  }
}

interface ValHost extends HTMLElement {
  editing?: WarDataViewEditing;
  getItemByKey?(key: Key): unknown;
}

/** The check under way per host: its signal and the answers `validate` promised. */
const checks = new WeakMap<object, { controller: AbortController; answers: Map<string, Promise<string | undefined>> }>();

/** Aborts the check before and starts one. */
function createCheck(host: object) {
  checks.get(host)?.controller.abort();
  const check = { controller: new AbortController(), answers: new Map<string, Promise<string | undefined>>() };
  checks.set(host, check);
  return check;
}

/** True when the last synchronous run met a rule that answers later. */
export const hasAsyncRule = (host: object): boolean => !!checks.get(host)?.answers.size;

const empty = (value: unknown): boolean =>
  value === undefined || value === null || value === '';

/** Synchronous rules for one field; the first failure wins. */
function getFieldError(
  rules: WarDataViewFieldRules | undefined,
  value: unknown,
  item: Item,
  messages?: Record<string, string>,
  signal?: AbortSignal,
  onAnswer?: (answer: Promise<string | undefined>) => void,
): string | undefined {
  if (!rules) return undefined;
  const fail = (text: string, rule: keyof WarDataViewFieldRules): string =>
    rules.message ??
    messages?.[rule]?.replace(/\{(\w+)\}/g, (_, name: string) =>
      String(rules[name as keyof WarDataViewFieldRules]),
    ) ??
    text;
  if (empty(value))
    return rules.required
      ? typeof rules.required === 'string'
        ? rules.required
        : fail('Required', 'required')
      : undefined;
  const text = String(value);
  if (rules.minLength !== undefined && text.length < rules.minLength)
    return fail(`At least ${rules.minLength} characters`, 'minLength');
  if (rules.maxLength !== undefined && text.length > rules.maxLength)
    return fail(`At most ${rules.maxLength} characters`, 'maxLength');
  if (
    typeof value === 'number' ||
    rules.min !== undefined ||
    rules.max !== undefined
  ) {
    const number = Number(value);
    if (rules.min !== undefined && number < rules.min)
      return fail(`Must be at least ${rules.min}`, 'min');
    if (rules.max !== undefined && number > rules.max)
      return fail(`Must be at most ${rules.max}`, 'max');
  }
  if (rules.pattern && !rules.pattern.test(text)) return fail('Invalid format', 'pattern');
  const custom = rules.validate?.(value, item, signal);
  // An async rule answers in loadAllErrors, which reports its failure.
  // Only a thenable answers later: null, from a JavaScript rule, means no error.
  if (typeof (custom as { then?: unknown } | null | undefined)?.then === 'function') {
    const answer = Promise.resolve(custom);
    answer.catch(() => undefined);
    onAnswer?.(answer);
  }
  return typeof custom === 'string' ? custom : undefined;
}

type Check = ReturnType<typeof createCheck>;

/** The synchronous errors of one item; promises `validate` gives are kept in the check. */
function getItemErrors(host: ValHost, item: Item, fields: string[], check: Check): WarDataViewValidationError[] {
  const errors: WarDataViewValidationError[] = [];
  for (const field of fields) {
    const message = getFieldError(
      host.editing?.validators?.[field],
      item[field],
      item,
      host.editing?.validationMessages,
      check.controller.signal,
      (answer) => check.answers.set(field, answer),
    );
    if (message) errors.push({ field, message });
  }
  const cross = host.editing?.validateItem?.(item) ?? {};
  for (const [field, message] of Object.entries(cross))
    if (!errors.some((entry) => entry.field === field))
      errors.push({ field, message });
  return errors;
}

/** All synchronous errors for the given values, including item rules. */
function getValueErrors(
  host: ValHost,
  item: Item,
  fields: string[],
): WarDataViewValidationError[] {
  const errors = getItemErrors(host, item, fields, createCheck(host));
  emitValidationChange(host, errors);
  return errors;
}

const reported = new WeakMap<object, string>();

/** Says when the errors differ from the last ones said. */
function emitValidationChange(host: ValHost, errors: WarDataViewValidationError[]): void {
  const next = JSON.stringify(errors);
  if ((reported.get(host) ?? '[]') === next) return;
  reported.set(host, next);
  host.dispatchEvent(
    new CustomEvent('war-validation-change', { detail: { errors: [...errors] }, bubbles: true, composed: true }),
  );
}

const tokens = new WeakMap<object, number>();

/** The async rule, then the async validator; a check that fails is an error too. */
async function loadAsyncError(host: ValHost, item: Item, field: string, check: Check | undefined): Promise<string | undefined> {
  try {
    const result = await check?.answers.get(field);
    if (typeof result === 'string') return result;
    const late = await host.editing?.asyncValidator?.(item[field], item, field, check?.controller.signal);
    return typeof late === 'string' ? late : undefined;
  } catch {
    return host.editing?.validationMessages?.['asyncValidator'] ?? 'Could not check the value';
  }
}

/** Adds to `errors` what the later answers say about the fields that have none. */
async function loadLateErrors(host: ValHost, item: Item, fields: string[], errors: WarDataViewValidationError[], check: Check | undefined): Promise<void> {
  await Promise.all(
    fields.map(async (field) => {
      if (errors.some((entry) => entry.field === field)) return;
      const late = await loadAsyncError(host, item, field, check);
      if (late !== undefined) errors.push({ field, message: late });
    }),
  );
}

/** Takes the next turn of a host; false later means a newer run started. */
function createTurn(host: object): () => boolean {
  const token = (tokens.get(host) ?? 0) + 1;
  tokens.set(host, token);
  return () => tokens.get(host) === token;
}

/** Runs every rule including async ones; stale runs resolve to null. */
async function loadAllErrors(
  host: ValHost,
  item: Item,
  fields: string[],
): Promise<WarDataViewValidationError[] | null> {
  const isLatest = createTurn(host);
  const errors = getValueErrors(host, item, fields);
  await loadLateErrors(host, item, fields, errors, checks.get(host));
  if (isLatest()) emitValidationChange(host, errors);
  return isLatest() ? errors : null;
}

/**
 * The same for many items, calling each rule once: `errors` holds what is known
 * now, per item; `finish`, set when some rule answers later, adds the rest.
 */
function createBatchCheck(host: ValHost, items: Item[], fields: string[]) {
  const first = createCheck(host);
  const runs = items.map((item) => {
    const check = { controller: first.controller, answers: new Map<string, Promise<string | undefined>>() };
    return { item, check, errors: getItemErrors(host, item, fields, check) };
  });
  const errors = runs.map((run) => run.errors);
  const report = (): void => errors.forEach((own) => emitValidationChange(host, own));
  if (!host.editing?.asyncValidator && !runs.some((run) => run.check.answers.size)) {
    report();
    return { errors, finish: undefined };
  }
  const isLatest = createTurn(host);
  /** Null when a newer check started meanwhile. */
  const finish = async (): Promise<WarDataViewValidationError[][] | null> => {
    for (const run of runs) await loadLateErrors(host, run.item, fields, run.errors, run.check);
    if (!isLatest() || first.controller.signal.aborted) return null;
    report();
    return errors;
  };
  return { errors, finish };
}

registerDataViewFeatures({
  validateValues: getValueErrors,
  validateAll: loadAllErrors,
  createBatchCheck: createBatchCheck,
  hasAsyncRule: hasAsyncRule,
});

export { getFieldError as checkField };

export { getValueErrors as validateValues };

export { loadAllErrors as validateAll };

export { createBatchCheck };
