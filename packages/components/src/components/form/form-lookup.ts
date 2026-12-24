/** What war-form answers before the form code is here. */
import type { WarFormPath } from './form-option-types.js';
import type { WarFormValues } from './form-types.js';

export const EMPTY_STATE = {
  errors: {},
  dirtyFields: {},
  touchedFields: {},
  isDirty: false,
  isPristine: true,
  isTouched: false,
  isUntouched: true,
  isValid: true,
  isValidating: false,
  isSubmitting: false,
  isLoadingInitial: false,
  hasInitialError: false,
  errorCount: 0,
  submitCount: 0,
};

/** A path given as keys, as one text: dots and brackets in a key are escaped. */
export const getPathText = (path: WarFormPath): string =>
  typeof path === 'string'
    ? path
    : path.map((key) => key.replace(/[.[\]\\]/g, '\\$&')).join('.');

/** A copy of the value at a simple path; undefined when there is none. */
export function getFormValue(source: unknown, path: string): unknown {
  let value = source;
  for (const part of path.replace(/\[(\d+)\]/g, '.$1').split(/(?<!\\)\./)) {
    const key = part.replace(/\\(.)/g, '$1');
    value =
      typeof value === 'object' && value !== null && Object.hasOwn(value, key)
        ? (value as WarFormValues)[key]
        : undefined;
  }
  return value === undefined ? undefined : structuredClone(value);
}
