import type * as Counter from './features/counter.js';
import type * as Timing from './features/timing.js';
import type * as Validation from './features/validation.js';
import type { WarTextBoxMessage } from './text-box-validation.js';
import type { WarTextBoxValidity } from './text-box-types.js';
import { graphemes } from './text-box-constants.js';
import type { TextBoxHost } from './text-box-host.js';
import type { WarTextBox } from './war-text-box.js';
import { handleInternalsReport } from '../../functions/form/handle-internals-report.js';
import { isInternalsValid } from '../../functions/form/is-internals-valid.js';

/** Computes form for WarTextBox. */
export function form(host: TextBoxHost): HTMLFormElement | null {
  return host.internals?.form ?? null;
}

/** Validity flags computed from required, validator and custom errors. */
export function validity(host: TextBoxHost): WarTextBoxValidity {
  const input = host.inputElement;
  const native = input?.validity;
  // Segmenting is only paid for when a length limit needs it.
  const length =
    host.minLength === undefined && host.maxLength === undefined
      ? host.text.length
      : graphemes(host.text).length;
  const words =
    host.maxWords !== undefined &&
    (host.feature<typeof Counter>('counter')?.words(host.text) ?? 0) >
      host.maxWords;
  const flags = {
    valueMissing: host.required && !host.text,
    typeMismatch: Boolean(native?.typeMismatch),
    patternMismatch:
      Boolean(native?.patternMismatch) || (length > 0 && !host.maskComplete),
    tooShort: length > 0 && length < (host.minLength ?? 0),
    tooLong: length > (host.maxLength ?? Infinity) || words,
    customError: Boolean(host.errorText || host.customMessage),
  };
  return { ...flags, valid: !Object.values(flags).some(Boolean) };
}

/** Computes messagesBySeverity for WarTextBox. */
export function messagesBySeverity(host: TextBoxHost): WarTextBoxMessage[] {
  return host.feature<typeof Validation>('validation')?.messages(host as unknown as WarTextBox) ?? [];
}

/** Computes errors for WarTextBox. */
export function errors(host: TextBoxHost): string[] {
  const own = host.messagesBySeverity
    .filter((item) => item.severity === 'error')
    .map((item) => item.message);
  return [
    host.validate?.(host.text),
    ...own,
    host.feature<typeof Validation>('validation')?.error(host as unknown as WarTextBox),
  ].filter((item): item is string => Boolean(item));
}

/** Computes pending for WarTextBox. */
export function pending(host: TextBoxHost): boolean {
  return (
    host.feature<typeof Validation>('validation')?.pending(host as unknown as WarTextBox) ?? false
  );
}

/** Computes validationState for WarTextBox. */
export function validationState(host: TextBoxHost): 'error' | 'warning' | 'info' | 'success' | 'pending' | 'none' {
  if (!host.validity.valid) return 'error';
  if (host.pending) return 'pending';
  return host.messagesBySeverity[0]?.severity ?? 'none';
}

/** Computes customMessage for WarTextBox. */
export function customMessage(host: TextBoxHost): string {
  return host.errors[0] ?? '';
}

/** Executes checkValidity for WarTextBox. */
export function checkValidity(host: TextBoxHost): boolean {
  host.sync();
  return isInternalsValid(host.internals) ?? host.validity.valid;
}

/** Executes reportValidity for WarTextBox. */
export function reportValidity(host: TextBoxHost): boolean {
  host.sync();
  host.showErrors = true;
  return handleInternalsReport(host.internals) ?? host.validity.valid;
}

/** Computes blocked for WarTextBox. */
export function blocked(host: TextBoxHost): boolean {
  return host.disabled || host.formDisabled;
}

/** Computes hasPending for WarTextBox. */
export function hasPending(host: TextBoxHost): boolean {
  return host.feature<typeof Timing>('timing')?.pending(host as unknown as WarTextBox) ?? false;
}
