import { getText } from './numeric-state.js';
import 'lit';
import type { NumericStats } from './numeric-types.js';
import type { NumericTextBoxHost } from './numeric-host.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';

/** Executes setCustomValidity for WarNumericTextBox. */
export function setCustomValidity(host: NumericTextBoxHost, message: string): void {
  host.error = message;
}

/** Executes checkValidity for WarNumericTextBox. */
export function checkValidity(host: NumericTextBoxHost): boolean {
  const ok = host.validate();
  if (!ok) host.dispatchEvent(new Event('invalid', { cancelable: true }));
  return ok;
}

/** Executes reportValidity for WarNumericTextBox. */
export function reportValidity(host: NumericTextBoxHost): boolean {
  const ok = host.checkValidity();
  if (!ok) host.focus();
  return ok;
}

/** Computes validity for WarNumericTextBox. */
export function validity(host: NumericTextBoxHost) {
  const value = host.value;
  return {
    valueMissing: host.required && value === null,
    badInput: host.badInput,
    rangeUnderflow:
      value !== null && typeof host.min === 'number' && value < host.min,
    rangeOverflow:
      value !== null && typeof host.max === 'number' && value > host.max,
    customError: host.customMessage() !== '',
  };
}

/** Executes customMessage for WarNumericTextBox. */
export function customMessage(host: NumericTextBoxHost): string {
  if (host.error) return host.error;
  for (const validator of host.validators ?? []) {
    const result = host.guard(() => validator(host.value), null);
    if (result) return result;
  }
  return host.asyncError || host.linkMessage();
}

/** Executes validationMessage for WarNumericTextBox. */
export function getValidationMessage(host: NumericTextBoxHost): string {
  const v = host.validity;
  if (v.valueMissing) return getText(host, 'required');
  if (v.badInput) return getText(host, 'badInput');
  if (v.rangeUnderflow)
    return getText(host, 'rangeUnderflow', { value: host.min! });
  if (v.rangeOverflow)
    return getText(host, 'rangeOverflow', { value: host.max! });
  return host.customMessage();
}

/** Executes warningMessage for WarNumericTextBox. */
export function getWarningMessage(host: NumericTextBoxHost): string {
  const value = host.value;
  if (value === null) return '';
  if (typeof host.warnAbove === 'number' && value > host.warnAbove)
    return getText(host, 'warnAbove', { value: host.warnAbove });
  if (typeof host.warnBelow === 'number' && value < host.warnBelow)
    return getText(host, 'warnBelow', { value: host.warnBelow });
  return '';
}

/** Executes validate for WarNumericTextBox. */
export function validate(host: NumericTextBoxHost): boolean {
  host.requestUpdate();
  return host.validationMessage() === '';
}

/** Computes validationText for WarNumericTextBox. */
export function validationText(host: NumericTextBoxHost): string {
  return host.validationMessage();
}

/** Computes formValue for WarNumericTextBox. */
export function formValue(host: NumericTextBoxHost): string {
  const value = host.value;
  if (value === null) return '';
  if (host.submitFormat === 'display') return host.display(value);
  if (host.submitFormat === 'minor')
    return String(Math.round(value * 10 ** (host.decimals ?? 2)));
  return host.exact ?? String(value);
}

/** Executes count for WarNumericTextBox. */
export function count(host: NumericTextBoxHost, key: keyof NumericStats): void {
  if (host.interaction) host.counts[key]++;
}

/** Executes getStats for WarNumericTextBox. */
export function getStats(host: NumericTextBoxHost): Readonly<NumericStats> {
  return { ...host.counts };
}

/** Executes resetStats for WarNumericTextBox. */
export function resetStats(host: NumericTextBoxHost): void {
  for (const key of Object.keys(host.counts) as (keyof typeof host.counts)[])
    host.counts[key] = 0;
}

/** Executes save for WarNumericTextBox. */
export function save(host: NumericTextBoxHost, draft?: string | null): void {
  if (!host.persistKey) return;
  try {
    localStorage.setItem(
      host.persistKey,
      JSON.stringify({
        value: host.value,
        draft: draft === undefined ? host.draft : draft,
      }),
    );
  } catch {
    // Storage is unavailable: nothing is kept.
  }
}

/** Executes restore for WarNumericTextBox. */
export function restore(host: NumericTextBoxHost): void {
  if (!host.persistKey) return;
  try {
    const saved = JSON.parse(
      localStorage.getItem(host.persistKey) ?? 'null',
    ) as {
      value: number | null;
      draft: string | null;
    } | null;
    if (!saved) return;
    host.value = saved.value;
    host.draft = saved.draft;
  } catch {
    // Unreadable data is ignored.
  }
}

/** Executes forget for WarNumericTextBox. */
export function forget(host: NumericTextBoxHost): void {
  if (host.persistKey) localStorage.removeItem(host.persistKey);
}

/** Executes syncForm for WarNumericTextBox. */
export function syncForm(host: NumericTextBoxHost): void {
  const off = host.disabled || host.formDisabled || host.value === null;
  setInternalsFormValue(host.internals, off ? null : host.formValue);
}

/** Executes formResetCallback for WarNumericTextBox. */
export function formResetCallback(host: NumericTextBoxHost): void {
  host.draft = null;
  host.value = host.initialValue;
  host.requestUpdate();
}

/** Executes formDisabledCallback for WarNumericTextBox. */
export function formDisabledCallback(host: NumericTextBoxHost, disabled: boolean): void {
  host.formDisabled = disabled;
  host.requestUpdate();
}

// Former names, kept for deep imports.
export { getValidationMessage as validationMessage, getWarningMessage as warningMessage };
