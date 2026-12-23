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

/** All synchronous errors for the given values, including item rules. */
function getValueErrors(
  host: ValHost,
  item: Item,
  fields: string[],
): WarDataViewValidationError[] {
  const errors: WarDataViewValidationError[] = [];
  const check = createCheck(host);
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
async function loadAsyncError(host: ValHost, item: Item, field: string): Promise<string | undefined> {
  const check = checks.get(host);
  try {
    const result = await check?.answers.get(field);
    if (typeof result === 'string') return result;
    const late = await host.editing?.asyncValidator?.(item[field], item, field, check?.controller.signal);
    return typeof late === 'string' ? late : undefined;
  } catch {
    return host.editing?.validationMessages?.['asyncValidator'] ?? 'Could not check the value';
  }
}

/** Runs every rule including async ones; stale runs resolve to null. */
async function loadAllErrors(
  host: ValHost,
  item: Item,
  fields: string[],
): Promise<WarDataViewValidationError[] | null> {
  const token = (tokens.get(host) ?? 0) + 1;
  tokens.set(host, token);
  const errors = getValueErrors(host, item, fields);
  await Promise.all(
    fields.map(async (field) => {
      if (errors.some((entry) => entry.field === field)) return;
      const late = await loadAsyncError(host, item, field);
      if (late !== undefined) errors.push({ field, message: late });
    }),
  );
  if (tokens.get(host) === token) emitValidationChange(host, errors);
  return tokens.get(host) === token ? errors : null;
}

registerDataViewFeatures({
  validateValues: getValueErrors,
  validateAll: loadAllErrors,
  hasAsyncRule: hasAsyncRule,
});

export { getFieldError as checkField };

export { getValueErrors as validateValues };

export { loadAllErrors as validateAll };
