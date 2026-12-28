import { setLive } from './announcement.js';
import { getSelectionMode } from './date-time-picker-multi-select.js';
import { devWarn } from '../../base/dev-warn.js';
import { addUnits } from '@warlockcode/warui-core/datetime/period';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { handleRangeRules } from './date-time-picker-range-validation.js';
import { dayWall, isoDay } from './day-rules.js';
import { rangeViolation } from './range-selection.js';

/** The limits in use: the `…Days` names win over the `…Length` ones. */
export function getRangeLimits(host: DateTimePickerHost): {
  minLength: number | undefined;
  maxLength: number | undefined;
  unit: 'days' | 'nights';
} {
  const min = host.minRangeDays ?? host.minRangeLength;
  const max = host.maxRangeDays ?? host.maxRangeLength;
  if (min !== undefined && max !== undefined && min > max)
    devWarn(
      'war-date-time-picker',
      `the fewest days of a range (${min}) is more than the most (${max})`,
    );
  const counted =
    host.rangeInclusive === undefined
      ? (host.rangeUnit ?? 'days')
      : host.rangeInclusive
        ? 'days'
        : 'nights';
  return { minLength: min, maxLength: max, unit: counted };
}

/** What to say about a range that is too short or too long. */
export function getLengthMessage(host: DateTimePickerHost, violation: string): string | undefined {
  const { minLength, maxLength, unit } = getRangeLimits(host);
  const nights = unit === 'nights';
  if (violation === 'min-length') {
    const text = `Choose at least ${minLength} ${unit}.`;
    const values = { n: minLength ?? 0 };
    return nights
      ? host.getUi('minNights', text, values)
      : host.getUi('minDays', text, values);
  }
  if (violation === 'max-length') {
    const text = `Choose at most ${maxLength} ${unit}.`;
    const values = { n: maxLength ?? 0 };
    return nights
      ? host.getUi('maxNights', text, values)
      : host.getUi('maxDays', text, values);
  }
  return undefined;
}

/** Whether a range may go over disabled days. */
export function isDisabledInsideAllowed(host: DateTimePickerHost): boolean {
  if (host.rangeDisabledPolicy)
    return host.rangeDisabledPolicy === 'allow';
  return !host.contiguousOnly && (host.allowDisabledInRange ?? false);
}

/** The disabled days inside a range, its ends included. */
export function getDisabledDays(
  host: DateTimePickerHost,
  start: string,
  end: string,
): string[] {
  const { blocked } = handleRangeRules(host);
  const found: string[] = [];
  let wall = dayWall(start) ?? 0;
  const last = dayWall(end) ?? 0;
  for (; wall <= last; wall = addUnits(wall, 1, 'day'))
    if (blocked(wall)) found.push(isoDay(wall));
  return found;
}

/** With `rangeDisabledPolicy="truncate"`: the end cut to the day before the first disabled one. */
export function getTruncatedDay(
  host: DateTimePickerHost,
  start: string,
  day: string,
): string {
  if (host.rangeDisabledPolicy !== 'truncate' || day <= start) return day;
  const first = getDisabledDays(host, start, day).find((at) => at > start);
  if (!first) return day;
  const end = isoDay(addUnits(dayWall(first) ?? 0, -1, 'day'));
  host.emit('range-adjusted', { requested: day, end, disabled: first });
  setLive(host, 'error', host.getUi(
    'rangeAdjusted',
    `The end was moved to ${end}: ${first} is not available`,
    { end, first },
  ));
  return end;
}

/**
 * Whether a day cannot end the range being picked. Only with the options that
 * ask for it, so ranges limited the old way look as before.
 */
export function isEndRefused(host: DateTimePickerHost, day: string): boolean {
  const asked =
    host.minRangeDays !== undefined ||
    host.maxRangeDays !== undefined ||
    host.rangeDisabledPolicy !== undefined;
  const range = host.rangeValue;
  if (!asked || getSelectionMode(host) !== 'range' || !range?.start || range.end)
    return false;
  if (day < range.start) return false;
  if (host.rangeDisabledPolicy === 'truncate') return false;
  return (
    rangeViolation(
      { start: range.start, end: day },
      handleRangeRules(host),
    ) !== undefined
  );
}
