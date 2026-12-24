/** What a validator is given to read: the values, frozen. */
import { isPlainData } from './form-identity.js';
import { getFormPathValue, parseCanonicalPath } from './form-path.js';
import type { WarFormValidatorContext } from './form-types.js';
import type { FormCheck } from './form-validation.js';

/**
 * A frozen copy, so that a validator cannot change what the next one reads.
 * A file or other object of the app is the app's own: never frozen.
 */
export function setFrozen<T>(value: T, done = new WeakSet()): T {
  if (
    Array.isArray(value) ||
    (typeof value === 'object' && value !== null && isPlainData(value))
  ) {
    if (done.has(value)) return value;
    done.add(value);
    for (const item of Object.values(value)) setFrozen(item, done);
    Object.freeze(value);
  }
  return value;
}

/** The context of the validators of one path. */
export function createContext(
  check: FormCheck,
  path: string,
): WarFormValidatorContext {
  const values = setFrozen(check.values);
  return {
    values,
    path,
    field: path,
    signal: check.signal,
    getValue: (name) =>
      getFormPathValue(values, parseCanonicalPath(name) ?? name),
  };
}
