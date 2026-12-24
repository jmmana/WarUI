import { formatWall } from '@warlockcode/warui-core/datetime/codec';
import { instantToWall, resolveZone } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { cleanDays } from './multi-selection.js';
import { EMPTY_RANGE } from './range-selection.js';
import { getMultiple, getSelectionMode } from './date-time-picker-multi-select.js';
import { getMultiplePeriods, handlePeriodText } from './date-time-picker-periods.js';
import { handleProblem, handleReportValidation } from './date-time-picker-validation.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

/** Computes off for WarDateTimePicker. */
export function getOff(host: DateTimePickerHost): boolean {
  return host.disabled || host.formDisabled;
}

/** Computes locked for WarDateTimePicker. */
export function getLocked(host: DateTimePickerHost): boolean {
  return host.off || host.readonly;
}

/** True when the popup may not open: disabled, or readonly without `openWhenReadonly`. */
export function isOpenBlocked(host: DateTimePickerHost): boolean {
  return host.off || (host.readonly && !host.openWhenReadonly);
}

/** Executes refresh for WarDateTimePicker. */
export function syncRefresh(host: DateTimePickerHost): void {
  host.tick++;
  syncForm(host);
}

/** Executes formStateRestoreCallback for WarDateTimePicker. */
export function handleFormStateRestoreCallback(host: DateTimePickerHost, state: unknown): void {
  if (typeof state !== 'string') return;
  if (getSelectionMode(host) === 'range') {
    const [start, end] = state.split('/');
    host.rangeValue = { start: start || null, end: end || null };
  } else host.value = state;
}

/** Executes markDirty for WarDateTimePicker. */
export function handleMarkDirty(host: DateTimePickerHost): void {
  const first = !host.isDirty;
  host.isDirty = true;
  host.toggleAttribute('data-dirty', true);
  if (first) host.emit('dirty-change', { dirty: true });
}

/** Executes formResetCallback for WarDateTimePicker. */
export function handleFormResetCallback(host: DateTimePickerHost): void {
  host.model?.reset();
  host.editing = undefined;
  if (getSelectionMode(host) === 'range')
    host.rangeValue = host.defaultRangeValue
      ? { ...host.defaultRangeValue }
      : { ...EMPTY_RANGE };
  if (getSelectionMode(host) === 'multiple')
    host.selectedDates = cleanDays(host.defaultSelectedDates);
  host.anchorDay = undefined;
  host.rangeProblem = undefined;
  host.typedRangeBad = false;
  host.isDirty = host.isTouched = host.submitted = false;
  host.removeAttribute('data-dirty');
  host.removeAttribute('data-touched');
  syncRefresh(host);
}

/** Executes formDisabledCallback for WarDateTimePicker. */
export function handleFormDisabledCallback(host: DateTimePickerHost, disabled: boolean): void {
  // Kept apart from `disabled`: reflecting it would keep the control disabled for good.
  host.formDisabled = disabled;
  host.requestUpdate();
  syncForm(host);
}

type FormInternals = NonNullable<DateTimePickerHost['internals']>;
type FormModel = NonNullable<DateTimePickerHost['model']>;

/** Formats the single value as the configured submit text. */
function formatSubmitText(host: DateTimePickerHost, model: FormModel): string {
  const ms = model.ms ?? 0;
  const value = model.value;
  // A week or quarter value is an object: the form gets the text that names it.
  const named = value as { week?: string; quarter?: string } | null;
  const period = named?.week ?? named?.quarter;
  const text =
    host.submitFormat === 'epoch'
      ? String(ms)
      : host.submitFormat === 'date'
        ? formatWall(
            model.plain
              ? ms
              : instantToWall(ms, resolveZone(host.timeZone)),
            'date',
          )
        : host.submitFormat === 'iso'
          ? new Date(ms).toISOString()
          : value instanceof Date
            ? value.toISOString()
            : (period ?? String(value));
  return text;
}

/** The two field names of a range, or undefined when it is sent as one. */
function getSplitFields(host: DateTimePickerHost): [string, string] | undefined {
  const { name, startName, endName, formFieldNaming: naming } = host;
  if (!startName && !endName && !naming) return undefined;
  const get = (end: 'start' | 'end'): string =>
    naming === 'brackets' ? `${name}[${end}]` : `${name}-${end}`;
  return [startName ?? get('start'), endName ?? get('end')];
}

/** Sets the form value for the current selection. */
function syncFormValue(
  host: DateTimePickerHost,
  internals: FormInternals,
  model: FormModel,
  range: ReturnType<typeof getFormRange>,
  days: string[] | undefined,
): void {
  const empty = days ? !days.length : range ? !range.start : model.isEmpty;
  if (host.off || host.name === '' || (empty && host.emptySubmit === 'omit'))
    setInternalsFormValue(internals, null);
  else if (range && getSplitFields(host)) {
    const data = new FormData();
    const [start, end] = getSplitFields(host)!;
    data.append(start, range.start ?? '');
    data.append(end, range.end ?? '');
    setInternalsFormValue(internals, data);
  } else if (host.relativeValue) setInternalsFormValue(internals, host.relativeValue);
  else if (host.serializeForm)
    setInternalsFormValue(
      internals,
      host.serializeForm(days ?? range ?? (empty ? null : model.value)),
    );
  else if (empty) setInternalsFormValue(internals, '');
  else if (days) {
    const chosen = host.sortOnSubmit === false ? days : [...days].sort();
    const sent = getMultiplePeriods(host)
      ? chosen.map((key) => handlePeriodText(host, key))
      : chosen;
    if (host.multiSerialization === 'joined')
      setInternalsFormValue(internals, sent.join(host.multiSeparator ?? ','));
    else {
      const data = new FormData();
      for (const day of sent) data.append(host.name, day);
      setInternalsFormValue(internals, data);
    }
  } else if (range)
    setInternalsFormValue(internals, `${range.start}/${range.end ?? ''}`);
  else setInternalsFormValue(internals, formatSubmitText(host, model));
}

/** Returns the default message for an invalid model state. */
function getDefaultValidityMessage(v: FormModel['validity']): string {
  return v.valueMissing
    ? 'Please fill in this field.'
    : v.badInput
      ? 'Enter a valid date.'
      : 'The value is out of range.';
}

/** Sets the form validity from the model and the host problem. */
function syncFormValidity(
  host: DateTimePickerHost,
  internals: FormInternals,
  model: FormModel,
  hasSelectionValue: boolean,
): void {
  const v =
    hasSelectionValue
      ? {
          valueMissing: false,
          badInput: false,
          rangeUnderflow: false,
          rangeOverflow: false,
          valid: true,
        }
      : model.validity;
  const problem = handleProblem(host);
  const anchor = host.input ?? undefined;
  if (v.valid && !problem) setInternalsValidity(internals, {});
  else if (v.valid && problem)
    setInternalsValidity(
      internals,
      problem.reason === 'required'
        ? { valueMissing: true }
        : problem.reason === 'bad-input'
          ? { badInput: true }
          : { customError: true },
      problem.message,
      anchor,
    );
  else {
    const reason = v.valueMissing
      ? 'required'
      : v.badInput
        ? 'bad-input'
        : 'out-of-range';
    setInternalsValidity(
      internals,
      {
        valueMissing: v.valueMissing,
        badInput: v.badInput,
        rangeUnderflow: v.rangeUnderflow,
        rangeOverflow: v.rangeOverflow,
      },
      host.errorMessages?.[reason] ?? getDefaultValidityMessage(v),
      anchor,
    );
  }
}

/** Returns the range value when the picker selects a range. */
function getFormRange(host: DateTimePickerHost) {
  return getSelectionMode(host) === 'range' ? (host.rangeValue ?? EMPTY_RANGE) : undefined;
}

/** Executes syncForm for WarDateTimePicker. */
export function syncForm(host: DateTimePickerHost): void {
  const internals = host.internals;
  const model = host.model;
  if (!internals || !model) return;
  const range = getFormRange(host);
  const days = getMultiple(host) ? host.getSelectedDates() : undefined;
  syncFormValue(host, internals, model, range, days);
  syncFormValidity(host, internals, model, !!(range || days));
  handleReportValidation(host);
}

/** Computes pristine for WarDateTimePicker. */
export function getPristine(host: DateTimePickerHost): boolean {
  return !host.isDirty;
}

/** Computes effectiveDisabled for WarDateTimePicker. */
export function getEffectiveDisabled(host: DateTimePickerHost): boolean {
  return !!host.disabled || host.formDisabled;
}

/** Executes markPristine for WarDateTimePicker. */
export function handleMarkPristine(host: DateTimePickerHost): void {
  if (!host.isDirty) return;
  host.isDirty = false;
  host.removeAttribute('data-dirty');
  host.emit('dirty-change', { dirty: false });
}

/** Executes markUntouched for WarDateTimePicker. */
export function handleMarkUntouched(host: DateTimePickerHost): void {
  if (!host.isTouched) return;
  host.isTouched = false;
  host.removeAttribute('data-touched');
  host.emit('touched-change', { touched: false });
  host.requestUpdate();
}

/** Executes registerOnChange for WarDateTimePicker. */
export function syncRegisterOnChange(host: DateTimePickerHost, fn: (value: unknown) => void): void {
  host.changeCallback = fn;
}

/** Executes registerOnTouched for WarDateTimePicker. */
export function syncRegisterOnTouched(host: DateTimePickerHost, fn: () => void): void {
  host.touchedCallback = fn;
}

/** Executes setDisabledState for WarDateTimePicker. */
export function setDisabledState(host: DateTimePickerHost, disabled: boolean): void {
  host.disabled = disabled;
}

/** Computes touched for WarDateTimePicker. */
export function getTouched(host: DateTimePickerHost): boolean {
  return host.isTouched;
}

/** Computes dirty for WarDateTimePicker. */
export function getDirty(host: DateTimePickerHost): boolean {
  return host.isDirty;
}
