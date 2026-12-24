/** Form association, loaded when the picker has a `name` or is `required`. */
import type { MonthYearPickerHost } from '../month-year-picker-host.js';
import { formatErrorMessage } from '../month-year-picker-notify.js';
import { mypFormatYearMonth } from '../month-year-picker-nav.js';
import { setInternalsFormValue } from '../../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../../functions/form/set-internals-validity.js';
import { multiItemKey } from '../month-year-picker-multi-values.js';
import { normalizeValueInput } from '../month-year-picker-model.js';
import { _isControlledValue } from '../month-year-picker-mode-storage.js';
import { _syncInputTextFromValue } from '../month-year-picker-linked-bounds.js';

/**
 * What a form receives under `name`: the period key (`YYYY-MM` for a month),
 * `start/end` for a range, or one entry per key for several periods.
 */
export function getFormValue(host: MonthYearPickerHost): string | FormData | null {
  if (host.selectionMode === 'multiple') {
    const items = host._activeMultiList();
    if (!items.length || !host.name) return null;
    const data = new FormData();
    for (const item of items) data.append(host.name, multiItemKey(item, host.granularity));
    return data;
  }
  if (host.selectionMode === 'range') {
    const range = host._activeRange();
    const points = [range?.start, range?.end].map((point) =>
      point ? mypFormatYearMonth(point.year, point.month ?? 1) : '',
    );
    return points.some(Boolean) ? points.join('/') : null;
  }
  return host._activeValue()?.key ?? null;
}

/** The native validity flag of a constraint code. */
function getValidityFlags(code: string | null): ValidityStateFlags {
  if (code === 'valueMissing') return { valueMissing: true };
  if (code === 'beforeMin' || code === 'past') return { rangeUnderflow: true };
  if (code === 'afterMax' || code === 'future') return { rangeOverflow: true };
  return { customError: true };
}

/** The flags of the current value against `required` and the constraints. */
export function getConstraintFlags(host: MonthYearPickerHost): {
  flags: ValidityStateFlags;
  reason: string;
} {
  if (host.selectionMode === 'multiple') {
    const { valueMissing, rangeUnderflow, rangeOverflow } = host.validity;
    const isValid = !valueMissing && !rangeUnderflow && !rangeOverflow;
    const flags = isValid ? {} : { valueMissing, rangeUnderflow, rangeOverflow };
    return { flags, reason: isValid ? '' : 'Please check the selected periods' };
  }
  if (host.selectionMode === 'range') {
    const isMissing = host.required && !host._activeRange()?.start;
    return isMissing
      ? { flags: { valueMissing: true }, reason: 'Please select a period' }
      : { flags: {}, reason: '' };
  }
  const result = host.validate();
  return result.valid
    ? { flags: {}, reason: '' }
    : { flags: getValidityFlags(result.code), reason: result.reason ?? 'Invalid value' };
}

/** Gives the owning form the value and validity of the picker. */
export function syncFormState(host: MonthYearPickerHost): void {
  const internals = host._internals;
  if (!internals?.form) return;
  setInternalsFormValue(internals, host.disabled ? null : getFormValue(host));
  const { flags, reason } = getConstraintFlags(host);
  const anchor =
    host.shadowRoot?.querySelector<HTMLElement>('.myp-input, .myp-cell[tabindex="0"]') ?? undefined;
  setInternalsValidity(internals, flags, reason, anchor);
}

/** Shows the error when the form reports this picker as invalid. */
export function handleFormInvalid(host: MonthYearPickerHost): void {
  const result = host.validate();
  if (result.valid) return;
  host._validationCode = result.code;
  host._invalidMessage = result.reason ?? 'Invalid value';
  host._inputInvalid = true;
  host._emit('war-validation-error', result);
  host.onValidationError?.(result);
  if (host.announce) host._liveAnnouncement = formatErrorMessage(host);
}

/** Sets the value back to `defaultValue`, with no event, as a native reset does. */
function loadDefaultValue(host: MonthYearPickerHost): void {
  const initial = host.defaultValue ?? null;
  if (_isControlledValue(host)) host.value = initial;
  const result =
    initial === null
      ? null
      : normalizeValueInput(initial, host._internalMode, host._fiscalConfig(), host.rangeEndInclusive);
  host._internalValue = result?.value ?? null;
  _syncInputTextFromValue(host);
}

/** Puts back the default value and clears the errors when the form is reset. */
export function handleFormReset(host: MonthYearPickerHost): void {
  if (host.selectionMode === 'multiple') host.resetForm();
  else loadDefaultValue(host);
  host._validationCode = null;
  host._validationReason = null;
  host._inputInvalid = false;
  host._invalidMessage = '';
  host.requestUpdate();
}
