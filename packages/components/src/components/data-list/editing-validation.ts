import { toText } from './text.js';

/**
 * Pure editing, history, reorder, transfer and sync helpers for WarDataList (area A07).
 * Nothing here touches the DOM.
 */

export type WarDataListValidationResult = string | null | undefined | false;

export type WarDataListValidator = (
  value: unknown,
  item: unknown,
  context: { signal: AbortSignal },
) => WarDataListValidationResult | Promise<WarDataListValidationResult>;

export type WarDataListValidators = Record<
  string,
  WarDataListValidator | WarDataListValidator[]
>;

export type WarDataListValidationErrors = Record<string, string>;


const asList = (
  validator: WarDataListValidator | WarDataListValidator[],
): WarDataListValidator[] =>
  Array.isArray(validator) ? validator : [validator];


export function readPath(item: unknown, path: string): unknown {
  let value: unknown = item;
  for (const part of path.split('.')) {
    if (value === null || typeof value !== 'object') return undefined;
    value = (value as Record<string, unknown>)[part];
  }
  return value;
}


export function writePath<T>(item: T, path: string, value: unknown): T {
  const parts = path.split('.');
  const copy = { ...(item as Record<string, unknown>) };
  let cursor = copy;
  for (let i = 0; i < parts.length - 1; i++) {
    const next = cursor[parts[i]!];
    cursor[parts[i]!] = { ...(next as Record<string, unknown> | undefined) };
    cursor = cursor[parts[i]!] as Record<string, unknown>;
  }
  cursor[parts[parts.length - 1]!] = value;
  return copy as T;
}


/** Runs only the synchronous part: promise-returning validators are skipped and reported. */
export function validateSync(
  item: unknown,
  validators: WarDataListValidators | undefined,
  fields?: string[],
): { errors: WarDataListValidationErrors; asyncFields: string[] } {
  const errors: WarDataListValidationErrors = {};
  const asyncFields: string[] = [];
  if (!validators) return { errors, asyncFields };
  const signal = new AbortController().signal;
  for (const [field, validator] of Object.entries(validators)) {
    if (fields && !fields.includes(field)) continue;
    for (const run of asList(validator)) {
      let outcome: ReturnType<WarDataListValidator>;
      try {
        outcome = run(readPath(item, field), item, { signal });
      } catch (error) {
        errors[field] =
          error instanceof Error ? error.message : 'Invalid value';
        break;
      }
      if (outcome instanceof Promise) {
        void outcome.catch(() => undefined);
        asyncFields.push(field);
        continue;
      }
      if (typeof outcome === 'string' && outcome) {
        errors[field] = outcome;
        break;
      }
    }
  }
  return { errors, asyncFields };
}


/** Runs every validator including asynchronous ones; aborts when the signal fires. */
export async function validateAll(
  item: unknown,
  validators: WarDataListValidators | undefined,
  signal: AbortSignal,
): Promise<WarDataListValidationErrors> {
  const errors: WarDataListValidationErrors = {};
  if (!validators) return errors;
  for (const [field, validator] of Object.entries(validators)) {
    for (const run of asList(validator)) {
      if (signal.aborted) return errors;
      try {
        const outcome = await run(readPath(item, field), item, { signal });
        if (signal.aborted) return errors;
        if (typeof outcome === 'string' && outcome) {
          errors[field] = outcome;
          break;
        }
      } catch (error) {
        if (signal.aborted) return errors;
        errors[field] =
          error instanceof Error ? error.message : 'Invalid value';
        break;
      }
    }
  }
  return errors;
}


export const required =
  (message = 'Required'): WarDataListValidator =>
  (value) =>
    value === undefined || value === null || toText(value).trim() === ''
      ? message
      : undefined;
