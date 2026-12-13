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
  /** Return a message to fail; may be async. */
  validate?: (
    value: unknown,
    item: Item,
  ) => string | undefined | Promise<string | undefined>;
  message?: string;
}

declare module './edit.js' {
  interface WarDataViewEditing {
    validators?: Record<string, WarDataViewFieldRules>;
    /** Cross-field rules; returns field -> message. */
    validateItem?: (item: Item) => Record<string, string> | undefined;
    validateOn?: 'input' | 'blur' | 'commit';
  }
}

interface ValHost extends HTMLElement {
  editing?: WarDataViewEditing;
  getItemByKey?(key: Key): unknown;
}

const empty = (value: unknown): boolean =>
  value === undefined || value === null || value === '';

/** Synchronous rules for one field; the first failure wins. */
export function checkField(
  rules: WarDataViewFieldRules | undefined,
  value: unknown,
  item: Item,
): string | undefined {
  if (!rules) return undefined;
  const fail = (text: string): string => rules.message ?? text;
  if (empty(value))
    return rules.required
      ? typeof rules.required === 'string'
        ? rules.required
        : fail('Required')
      : undefined;
  const text = String(value);
  if (rules.minLength !== undefined && text.length < rules.minLength)
    return fail(`At least ${rules.minLength} characters`);
  if (rules.maxLength !== undefined && text.length > rules.maxLength)
    return fail(`At most ${rules.maxLength} characters`);
  if (
    typeof value === 'number' ||
    rules.min !== undefined ||
    rules.max !== undefined
  ) {
    const number = Number(value);
    if (rules.min !== undefined && number < rules.min)
      return fail(`Must be at least ${rules.min}`);
    if (rules.max !== undefined && number > rules.max)
      return fail(`Must be at most ${rules.max}`);
  }
  if (rules.pattern && !rules.pattern.test(text)) return fail('Invalid format');
  const custom = rules.validate?.(value, item);
  return typeof custom === 'string' ? custom : undefined;
}

/** All synchronous errors for the given values, including item rules. */
export function validateValues(
  host: ValHost,
  item: Item,
  fields: string[],
): WarDataViewValidationError[] {
  const errors: WarDataViewValidationError[] = [];
  for (const field of fields) {
    const message = checkField(
      host.editing?.validators?.[field],
      item[field],
      item,
    );
    if (message) errors.push({ field, message });
  }
  const cross = host.editing?.validateItem?.(item) ?? {};
  for (const [field, message] of Object.entries(cross))
    if (!errors.some((entry) => entry.field === field))
      errors.push({ field, message });
  return errors;
}

const tokens = new WeakMap<object, number>();

/** Runs every rule including async ones; stale runs resolve to null. */
export async function validateAll(
  host: ValHost,
  item: Item,
  fields: string[],
): Promise<WarDataViewValidationError[] | null> {
  const token = (tokens.get(host) ?? 0) + 1;
  tokens.set(host, token);
  const errors = validateValues(host, item, fields);
  await Promise.all(
    fields.map(async (field) => {
      if (errors.some((entry) => entry.field === field)) return;
      const result = await host.editing?.validators?.[field]?.validate?.(
        item[field],
        item,
      );
      if (typeof result === 'string') errors.push({ field, message: result });
    }),
  );
  return tokens.get(host) === token ? errors : null;
}

registerDataViewFeatures({
  validateValues: validateValues as never,
  validateAll: validateAll as never,
});
