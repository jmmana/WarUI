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
  submitCount: 0,
};

/** A copy of the value at a simple path; undefined when there is none. */
export function readFormValue(source: unknown, path: WarFormPath): unknown {
  const parts =
    typeof path === 'string'
      ? path.replace(/\[(\d+)\]/g, '.$1').split(/(?<!\\)\./)
      : path;
  let value = source;
  for (const part of parts) {
    const key = part.replaceAll('\\.', '.');
    value =
      typeof value === 'object' && value !== null && Object.hasOwn(value, key)
        ? (value as WarFormValues)[key]
        : undefined;
  }
  return value === undefined ? undefined : structuredClone(value);
}
