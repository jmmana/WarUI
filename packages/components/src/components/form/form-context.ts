/** What a validator is given to read: the values, frozen. */
import { isPlainObject } from '../../functions/layout/is-plain-object.js';
import { getFormPathValue, parseCanonicalPath } from './form-path.js';
import type { WarFormValidatorContext } from './form-types.js';
import type { FormCheck } from './form-validation.js';

/** A frozen copy, so that a validator cannot change what the next one reads. */
export function setFrozen<T>(value: T, done = new WeakSet()): T {
  if (Array.isArray(value) || isPlainObject(value)) {
    if (done.has(value as object)) return value;
    done.add(value as object);
    for (const item of Object.values(value as object)) setFrozen(item, done);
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
