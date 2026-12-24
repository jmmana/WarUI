import type { MonthYearPickerHost } from './month-year-picker-host.js';
import type { WarMonthYearPickerValidationResult } from './month-year-picker-constraints.js';

/** Sends a validation error to the `war-validation-error` event and `onValidationError`. */
export function emitValidationError(
  host: MonthYearPickerHost,
  error: WarMonthYearPickerValidationResult,
): void {
  host._emit('war-validation-error', error);
  host.onValidationError?.(error);
}

/** The message shown under the input, after `errorText`. */
export function formatErrorMessage(host: MonthYearPickerHost): string {
  const reason = host._invalidMessage;
  const own = host.errorText;
  if (!reason || !own) return reason;
  return typeof own === 'function' ? own({ code: host._validationCode, reason }) : own;
}
