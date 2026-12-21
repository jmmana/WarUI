import { DAY_MS, isoDay } from './day-rules.js';

export interface WarDateTimePickerDisabledTime {
  /** `HH:mm`, inclusive. */
  start: string;
  /** `HH:mm`, exclusive. */
  end: string;
  date?: string;
  weekdays?: number[];
  reason?: string;
}

export type WarDateTimePickerTimeUnit = 'hour' | 'minute' | 'second';

export interface ConstraintSet {
  minTime?: string | undefined;
  maxTime?: string | undefined;
  minDateTime?: string | undefined;
  maxDateTime?: string | undefined;
  disabledTimes?: readonly WarDateTimePickerDisabledTime[] | undefined;
  isTimeDisabled?:
    | ((unit: WarDateTimePickerTimeUnit, value: number, date: Date) => boolean)
    | undefined;
  disablePast?: boolean | undefined;
  disableFuture?: boolean | undefined;
  enabledDates?: readonly string[] | undefined;
  /** A minTime after maxTime means the window crosses midnight. */
  allowOvernight?: boolean | undefined;
}

export interface ConstraintProblem {
  code: 'min-time' | 'max-time' | 'time' | 'min-datetime' | 'max-datetime';
  message: string;
}

const minutes = (text: string): number => {
  const [h = 0, m = 0] = text.split(':').map(Number);
  return h * 60 + m;
};

const dateTime = (text: string | undefined): number | undefined => {
  if (!text) return undefined;
  const wall = Date.parse(`${text.length === 10 ? `${text}T00:00` : text}Z`);
  return Number.isNaN(wall) ? undefined : wall;
};

/** Adds past, future, whitelist and date-time boundaries to the day predicate. */
export function dayPredicate(
  rules: ConstraintSet,
  today: number,
  own: ((date: Date) => boolean | string) | undefined,
): ((date: Date) => boolean | string) | undefined {
  const { disablePast, disableFuture, enabledDates } = rules;
  const min = dateTime(rules.minDateTime);
  const max = dateTime(rules.maxDateTime);
  if (
    !disablePast &&
    !disableFuture &&
    !enabledDates &&
    min === undefined &&
    max === undefined
  )
    return own;
  return (date) => {
    const wall = date.getTime();
    if (disablePast && wall < today) return 'Past dates are not available.';
    if (disableFuture && wall > today) return 'Future dates are not available.';
    if (min !== undefined && wall + DAY_MS <= min)
      return 'This date is before the earliest moment.';
    if (max !== undefined && wall > max)
      return 'This date is after the latest moment.';
    if (enabledDates && !enabledDates.includes(isoDay(wall)))
      return 'This date is not on the allowed list.';
    return own?.(date) ?? false;
  };
}

/** Why a minute of the day falls outside the allowed time window. */
function getClockProblem(rules: ConstraintSet, at: number): ConstraintProblem | undefined {
  const overnight =
    rules.allowOvernight &&
    rules.minTime &&
    rules.maxTime &&
    minutes(rules.minTime) > minutes(rules.maxTime);
  if (overnight) {
    if (at < minutes(rules.minTime!) && at > minutes(rules.maxTime!))
      return {
        code: 'min-time',
        message: `Only ${rules.minTime} to ${rules.maxTime}.`,
      };
  } else {
    if (rules.minTime && at < minutes(rules.minTime))
      return { code: 'min-time', message: `Not before ${rules.minTime}.` };
    if (rules.maxTime && at > minutes(rules.maxTime))
      return { code: 'max-time', message: `Not after ${rules.maxTime}.` };
  }
  return undefined;
}

/** Why the time of day of a wall time cannot be chosen. */
export function getTimeProblem(
  wall: number,
  rules: ConstraintSet,
): ConstraintProblem | undefined {
  const date = new Date(wall);
  const at = date.getUTCHours() * 60 + date.getUTCMinutes();
  const min = dateTime(rules.minDateTime);
  const max = dateTime(rules.maxDateTime);
  if (min !== undefined && wall < min)
    return {
      code: 'min-datetime',
      message: `Not before ${rules.minDateTime}.`,
    };
  if (max !== undefined && wall > max)
    return { code: 'max-datetime', message: `Not after ${rules.maxDateTime}.` };
  const clock = getClockProblem(rules, at);
  if (clock) return clock;
  const iso = isoDay(wall);
  const block = rules.disabledTimes?.find(
    (r) =>
      (!r.date || r.date === iso) &&
      (!r.weekdays || r.weekdays.includes(date.getUTCDay())) &&
      (minutes(r.start) <= minutes(r.end)
        ? at >= minutes(r.start) && at < minutes(r.end)
        : at >= minutes(r.start) || at < minutes(r.end)),
  );
  if (block)
    return {
      code: 'time',
      message: block.reason ?? 'This time is not available.',
    };
  const units = [
    ['hour', date.getUTCHours()],
    ['minute', date.getUTCMinutes()],
    ['second', date.getUTCSeconds()],
  ] as const;
  if (units.some(([u, v]) => rules.isTimeDisabled?.(u, v, date)))
    return { code: 'time', message: 'This time is not available.' };
  return undefined;
}

/** True when no minute of the hour, or no second-0 of the minute, is allowed. */
export function isTimeOptionBlocked(
  wall: number,
  unit: WarDateTimePickerTimeUnit,
  rules: ConstraintSet,
): boolean {
  if (unit === 'second') return getTimeProblem(wall, rules) !== undefined;
  if (unit === 'minute') return getTimeProblem(wall, rules) !== undefined;
  const start = wall - (wall % 3_600_000);
  for (let m = 0; m < 60; m++)
    if (!getTimeProblem(start + m * 60_000, rules)) return false;
  return true;
}

/** The closest wall time, in steps, that passes; later wins a tie. */
export function nearestAllowed(
  wall: number,
  step: number,
  allowed: (wall: number) => boolean,
): number | undefined {
  for (let i = 0; i <= 1500; i++) {
    if (allowed(wall + i * step)) return wall + i * step;
    if (allowed(wall - i * step)) return wall - i * step;
  }
  return undefined;
}

/** Configurations that can never be satisfied. */
export function constraintConflicts(
  rules: ConstraintSet & {
    min?: unknown;
    max?: unknown;
    disabledWeekdays?: readonly number[] | undefined;
  },
): string[] {
  const found: string[] = [];
  if (
    typeof rules.min === 'string' &&
    typeof rules.max === 'string' &&
    rules.min > rules.max
  )
    found.push('min is after max.');
  if (
    rules.minTime &&
    rules.maxTime &&
    rules.minTime > rules.maxTime &&
    !rules.allowOvernight
  )
    found.push('minTime is after maxTime.');
  if (
    rules.minDateTime &&
    rules.maxDateTime &&
    rules.minDateTime > rules.maxDateTime
  )
    found.push('minDateTime is after maxDateTime.');
  if (rules.disablePast && rules.disableFuture)
    found.push('disablePast and disableFuture leave only today.');
  if (new Set(rules.disabledWeekdays).size === 7)
    found.push('Every weekday is disabled.');
  if (rules.enabledDates?.length === 0) found.push('enabledDates is empty.');
  return found;
}
export { getTimeProblem as timeProblem };
export { isTimeOptionBlocked as timeOptionBlocked };
