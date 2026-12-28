import { getLengthMessage } from './range-limits.js';
import { summarizeValidity } from './api.js';
import type { ValidationResult } from './api.js';
import { timeProblem } from './constraints.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { dayProblem, dayWall } from './day-rules.js';
import type { DayProblem } from './day-rules.js';
import { EMPTY_RANGE, rangeViolation } from './range-selection.js';
import type { WarDateTimePickerRange } from './range-selection.js';
import type { WarDateTimePickerTimeError } from './time-rules.js';
import { syncForm } from './date-time-picker-form-state.js';
import { handlePatternText } from './date-time-picker-text-parsing.js';
import { handleSelectedWall } from './date-time-picker-formatting.js';
import { handleSelectedDay } from './date-time-picker-day-selection.js';
import { getMultiple, getSelectionMode } from './date-time-picker-multi-select.js';
import { handleRangeRules } from './date-time-picker-range-validation.js';
import { handleRules } from './date-time-picker-constraints.js';
import { handleLinkedStart } from './date-time-picker-linked-ranges.js';
import { handleTimeErrors } from './date-time-picker-time-limits.js';
import { handleInternalsReport } from '../../functions/form/handle-internals-report.js';
import { isInternalsValid } from '../../functions/form/is-internals-valid.js';

/** Executes checkValidity for WarDateTimePicker. */
export function handleCheckValidity(host: DateTimePickerHost): boolean {
  syncForm(host);
  return isInternalsValid(host.internals) ?? true;
}

/** Executes reportValidity for WarDateTimePicker. */
export function handleReportValidity(host: DateTimePickerHost): boolean {
  syncForm(host);
  return handleInternalsReport(host.internals) ?? true;
}

/** Executes warnOnce for WarDateTimePicker. */
export function handleWarnOnce(host: DateTimePickerHost, key: string, message: string): void {
  if (!host.devWarnings || host.warned.has(key)) return;
  host.warned.add(key);
  console.warn(message);
}

/** Executes problem for WarDateTimePicker. */
export function handleProblem(host: DateTimePickerHost): { reason: string; message: string } | undefined {
  const found = handleFindProblem(host);
  if (!found) return undefined;
  const template = host.errorMessages?.[found.reason];
  if (template === undefined)
    return { reason: found.reason, message: found.message };
  const clock = (hhmm: string | undefined): string => {
    const [h, m] = (hhmm ?? '').split(':').map(Number);
    return h === undefined || m === undefined || Number.isNaN(h + m)
      ? ''
      : handlePatternText(host, Date.UTC(1970, 0, 1, h, m));
  };
  const wall = handleSelectedWall(host);
  return {
    reason: found.reason,
    message: template.replace(/\{(\w+)\}/g, (all, key: string) => {
      if (key === 'min') return clock(host.minTime);
      if (key === 'max') return clock(host.maxTime);
      if (key === 'time')
        return wall === undefined ? '' : handlePatternText(host, wall);
      return all;
    }),
  };
}

type Problem = { reason: string; message: string } | undefined;

/** Finds a problem with the required and minimum multi-select counts. */
function resolveMultipleProblem(host: DateTimePickerHost, days: readonly string[]): Problem {
  if (host.required && !days.length)
    return { reason: 'required', message: host.getUi('fillField', 'Please fill in this field.') };
  const min = host.minSelections ?? 0;
  if (days.length && days.length < min)
    return {
      reason: 'min-selections',
      message: host.getUi('minDates', `Choose at least ${min} dates.`, { n: min }),
    };
  return undefined;
}

/** Builds the message for a range length or availability violation. */
function getRangeViolationMessage(host: DateTimePickerHost, violation: string): string {
  const length = getLengthMessage(host, violation);
  if (length) return length;
  if (violation === 'disabled-inside')
    return host.getUi('rangeUnavailable', 'The range includes unavailable dates.');
  return host.getUi('rangeBothDates', 'Choose both dates of the range.');
}

/** Finds a problem with the typed, picked or required range. */
function resolveRangeProblem(host: DateTimePickerHost, range: WarDateTimePickerRange): Problem {
  if (host.typedRangeBad)
    return { reason: 'bad-input', message: host.getUi('rangeInvalid', 'Enter a valid date range.') };
  const violation =
    host.rangeProblem ?? rangeViolation(range, handleRangeRules(host));
  if (violation && !(violation === 'incomplete' && host.allowOpenRange))
    return { reason: violation, message: getRangeViolationMessage(host, violation) };
  if (host.required && !range.start)
    return { reason: 'required', message: host.getUi('fillField', 'Please fill in this field.') };
  return undefined;
}

/** Finds a problem with the time part or the custom time errors. */
function resolveTimeProblem(host: DateTimePickerHost): Problem {
  const wall = handleSelectedWall(host);
  const late =
    wall === undefined ? undefined : timeProblem(wall, host.getConstraints());
  if (late)
    return {
      reason: handleLinkedStart(host) ? 'range-mismatch' : late.code,
      message: late.message,
    };
  const custom = handleTimeErrors(host)[0];
  return custom ? { reason: custom.key, message: custom.message } : undefined;
}

/** Finds a problem reported by the async or pending checks. */
function resolveAsyncProblem(host: DateTimePickerHost): Problem {
  if (host.asyncCheck.message)
    return { reason: 'async', message: host.asyncCheck.message };
  const check = host.timeCheck;
  if (check.message && (!check.failed || host.asyncFailure === 'block'))
    return { reason: 'async', message: check.message };
  if (check.pending && host.submitWhilePending === 'block')
    return { reason: 'pending', message: host.getUi('checkingTime', 'Checking host time…') };
  return undefined;
}

/** Finds the problem of the selected values and ranges. */
function resolveSelectionProblem(host: DateTimePickerHost): { day: string | null; problem: Problem } {
  let day = handleSelectedDay(host);
  if (getMultiple(host)) {
    const days = host.getSelectedDates();
    day = days[0] ?? null;
    const problem = resolveMultipleProblem(host, days);
    if (problem) return { day, problem };
  }
  if (getSelectionMode(host) === 'range') {
    const range = host.rangeValue ?? EMPTY_RANGE;
    day = range.start;
    const problem = resolveRangeProblem(host, range);
    if (problem) return { day, problem };
  }
  return { day, problem: undefined };
}

/** Executes findProblem for WarDateTimePicker. */
export function handleFindProblem(host: DateTimePickerHost): Problem {
  if (host.customMessage)
    return { reason: 'custom', message: host.customMessage };
  const { day, problem } = resolveSelectionProblem(host);
  if (problem) return problem;
  if (day && (host.mode === 'date' || host.mode === 'datetime')) {
    const wall = dayWall(day);
    const found: DayProblem | undefined =
      wall === undefined ? undefined : dayProblem(wall, handleRules(host));
    if (found) return { reason: found.code, message: found.message };
  }
  if (getSelectionMode(host) === 'range') {
    const { start, end } = host.rangeValue ?? EMPTY_RANGE;
    const message =
      start && end ? host.rangeValidator?.({ start, end }) : undefined;
    if (message) return { reason: 'range-validator', message };
  } else if (host.mode === 'datetime' || host.mode === 'time') {
    const timed = resolveTimeProblem(host);
    if (timed) return timed;
  }
  for (const validator of host.validators ?? []) {
    const message = validator(day);
    if (message) return { reason: 'validator', message };
  }
  return resolveAsyncProblem(host);
}

/** Computes showsProblem for WarDateTimePicker. */
export function getShowsProblem(host: DateTimePickerHost): boolean {
  const when = host.showValidationOn ?? 'immediate';
  return (
    when === 'immediate' ||
    host.submitted ||
    (when === 'blur' && host.isTouched)
  );
}

/** Executes reportValidation for WarDateTimePicker. */
export function handleReportValidation(host: DateTimePickerHost): void {
  const validity = host.internals?.validity;
  const problem = handleProblem(host);
  const valid = validity ? validity.valid : !problem;
  const reason = valid
    ? ''
    : (problem?.reason ??
      (validity?.valueMissing
        ? 'required'
        : validity?.badInput
          ? 'bad-input'
          : 'out-of-range'));
  const message = valid
    ? ''
    : (problem?.message ?? host.internals?.validationMessage ?? '');
  const key = `${reason}|${message}`;
  host.toggleAttribute('data-invalid', !valid);
  if (key === host.validationKey) return;
  const first = host.validationKey === '';
  host.validationKey = key;
  if (first && valid) return;
  host.emit('validation', { valid, reason, message });
  host.emit('validity-change', { valid, reason, message });
}

/** Handles onHostInvalid callback for WarDateTimePicker. */
export function handleHostInvalid(host: DateTimePickerHost): void {
  host.submitted = true;
  host.requestUpdate();
}

/** Computes validity for WarDateTimePicker. */
export function getValidity(host: DateTimePickerHost): ValidityState | undefined {
  return host.internals?.validity;
}

/** Executes validate for WarDateTimePicker. */
export function handleValidate(host: DateTimePickerHost, options: { reveal?: boolean } = {}): ValidationResult {
  syncForm(host);
  if (options.reveal) {
    host.isTouched = true;
    host.submitted = true;
    host.requestUpdate();
  }
  const model = host.model?.validity;
  const message = handleProblem(host)?.message ?? host.validationMessage;
  return summarizeValidity(
    model
      ? {
          ...model,
          customError:
            host.customMessage !== '' && host.customMessage !== undefined,
        }
      : host.validity,
    message,
  );
}

/** Computes validationPending for WarDateTimePicker. */
export function getValidationPending(host: DateTimePickerHost): boolean {
  return host.timeCheck.pending;
}

/** Executes retryValidation for WarDateTimePicker. */
export function handleRetryValidation(host: DateTimePickerHost): void {
  host.timeCheck.retry();
  host.requestUpdate();
}

/** Executes getErrors for WarDateTimePicker. */
export function getErrors(host: DateTimePickerHost): WarDateTimePickerTimeError[] {
  const wall = handleSelectedWall(host);
  const late =
    wall === undefined ? undefined : timeProblem(wall, host.getConstraints());
  const own = late
    ? [{ key: late.code, message: late.message }]
    : handleTimeErrors(host);
  return [
    ...own,
    ...host.serverErrors.map((message) => ({ key: 'server', message })),
  ];
}

/** Executes getErrorMessages for WarDateTimePicker. */
export function getErrorMessages(host: DateTimePickerHost): string[] {
  const errors = host.getErrors();
  return host.mapErrors
    ? host.mapErrors(errors)
    : errors.map((e) => e.message);
}

/** Executes setServerErrors for WarDateTimePicker. */
export function setServerErrors(host: DateTimePickerHost, messages: string[]): void {
  host.serverErrors = [...messages];
  host.setCustomValidity(messages[0] ?? '');
  host.emit('server-errors-change', { errors: host.getErrors() });
}

/** Executes setCustomValidity for WarDateTimePicker. */
export function setCustomValidity(host: DateTimePickerHost, message: string): void {
  host.customMessage = message;
  syncForm(host);
  host.requestUpdate();
}

/** Computes validationMessage for WarDateTimePicker. */
export function getValidationMessage(host: DateTimePickerHost): string {
  return host.internals?.validationMessage ?? '';
}
/** Computes willValidate for WarDateTimePicker. */
export function getWillValidate(host: DateTimePickerHost): boolean {
  return host.internals?.willValidate ?? false;
}
