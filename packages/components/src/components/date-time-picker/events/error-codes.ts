import type { DateTimePickerHost } from '../date-time-picker-host.js';
import type { WarDateTimeErrorCode } from './types.js';
import { handleFindProblem } from '../date-time-picker-validation.js';

const CODES: Record<string, WarDateTimeErrorCode> = {
  required: 'required', 'bad-input': 'invalidDate', 'min-time': 'minTime', 'max-time': 'maxTime',
  'min-datetime': 'minDate', 'max-datetime': 'maxDate', time: 'disabledDate', weekday: 'disabledDate',
  date: 'disabledDate', range: 'disabledDate', predicate: 'disabledDate', unavailable: 'disabledDate',
  'disabled-inside': 'disabledDate',
};

/** Highest first: the code `error` reports when several apply. */
export const ERROR_PRIORITY: readonly WarDateTimeErrorCode[] = ['required', 'invalidDate', 'minDate', 'maxDate', 'disabledDate', 'minTime', 'maxTime', 'custom'];

/** The catalogue code of a validation reason of the picker. */
export function computeErrorCode(host: DateTimePickerHost, reason: string): WarDateTimeErrorCode {
  if (CODES[reason]) return CODES[reason];
  if (host.model?.validity.rangeUnderflow) return 'minDate';
  return host.model?.validity.rangeOverflow ? 'maxDate' : 'custom';
}

/** Every violation of the current value, by code, with its message. */
export function computeViolations(host: DateTimePickerHost): Map<WarDateTimeErrorCode, string> {
  const found = new Map<WarDateTimeErrorCode, string>();
  if (!host.model) return found;
  const message = host.validationMessage ?? '';
  // A range or a list of dates has its own rules, not those of the single value.
  const single = !host.rangeValue?.start && !host.getSelectedDates().length ? host.model.validity : undefined;
  if (single?.valueMissing) found.set('required', message);
  if (single?.badInput) found.set('invalidDate', message);
  if (single?.rangeUnderflow) found.set('minDate', message);
  if (single?.rangeOverflow) found.set('maxDate', message);
  if (host.customMessage) found.set('custom', host.customMessage);
  const problem = handleFindProblem(host);
  // A half-picked range or a running check is not an error yet.
  if (problem && problem.reason !== 'pending' && problem.reason !== 'incomplete') found.set(computeErrorCode(host, problem.reason), problem.message);
  return found;
}

/** The highest-priority code of the violations, or null. */
export function computeTopError(found: Map<WarDateTimeErrorCode, string>): WarDateTimeErrorCode | null {
  return ERROR_PRIORITY.find((code) => found.has(code)) ?? null;
}
