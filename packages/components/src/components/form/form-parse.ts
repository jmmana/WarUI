/** Runs the `parse` of a field: its answer, or that it failed. */
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { isThenable } from '../../functions/misc/is-thenable.js';
import { isSameFormData } from './form-data.js';
import type {
  WarFormFieldOptions,
  WarFormParseContext,
} from './form-option-types.js';

export interface FormRead {
  value: unknown;
  /** `parse` could not read the text: the form keeps what it held. */
  isFailed?: boolean;
  /** Not a number or a date: the value is held as NaN, with a field error. */
  isInvalid?: boolean;
}

/** In development, warns when `parse` cannot read back what `format` wrote. */
export function isRoundTripWarned(
  path: string,
  rule: WarFormFieldOptions,
  value: unknown,
  shown: unknown,
): void {
  if (!isDevMode()) return;
  const context = { path, previous: value };
  if (!isSameFormData(createParsedValue(rule, shown, context).value, value))
    devWarn('war-form', `parse of "${path}" does not read back its format.`);
}

/** What a field's text stands for, or the error of its `parse`. */
export function createParsedValue(
  rule: WarFormFieldOptions,
  raw: unknown,
  context: WarFormParseContext,
): FormRead {
  let value: unknown;
  try {
    value = rule.parse!(raw, context);
  } catch {
    return { value: context.previous, isFailed: true };
  }
  if (isThenable(value)) {
    devWarn('war-form', `parse of "${context.path}" must not be async.`);
    return { value: context.previous, isFailed: true };
  }
  const isFailed = (value === undefined && raw !== '') || Number.isNaN(value);
  return { value, isFailed };
}
