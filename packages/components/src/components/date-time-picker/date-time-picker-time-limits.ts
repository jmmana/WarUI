import { addUnits, periodBounds, startOfDay } from '@warlockcode/warui-core/datetime/period';
import { getShownHourCycle } from './date-time-picker-time-entry.js';
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import { nearestAllowed, timeOptionBlocked, timeProblem } from './constraints.js';
import type { WarDateTimePickerTimeUnit } from './constraints.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { DAY_MS, dayProblem, spanBlocked } from './day-rules.js';
import { clockText, runTimeValidators } from './time-rules.js';
import type { WarDateTimePickerTimeError } from './time-rules.js';
import { handleRules } from './date-time-picker-constraints.js';
import { handleYearPage } from './date-time-picker-month-navigation.js';
import { getPeriodOptions } from './date-time-picker-periods.js';
import { formatTodayWall, handleSelectedWall } from './date-time-picker-formatting.js';
import { handlePresetValues } from './date-time-picker-presets.js';
import { getFormatLocale } from './date-time-picker-locale.js';

/** Executes blocked for WarDateTimePicker. */
export function handleBlocked(host: DateTimePickerHost, start: number, end: number): boolean {
  const model = host.model;
  if (!model) return false;
  const { min, max } = model.limits;
  return (
    (min !== undefined && end < model.toWall(min)) ||
    (max !== undefined && start > model.toWall(max)) ||
    (end - start > DAY_MS && spanBlocked(start, end, handleRules(host)))
  );
}

/** Executes clampWall for WarDateTimePicker. */
export function handleClampWall(host: DateTimePickerHost, wall: number): number {
  const model = host.model;
  if (!model) return wall;
  const { min, max } = model.limits;
  if (min !== undefined && wall < startOfDay(model.toWall(min)))
    return startOfDay(model.toWall(min));
  if (max !== undefined && wall > startOfDay(model.toWall(max)))
    return startOfDay(model.toWall(max));
  return wall;
}

/** Executes shiftCursor for WarDateTimePicker. */
export function handleShiftCursor(host: DateTimePickerHost, amount: number): void {
  const unit = host.view === 'day' ? 'month' : 'year';
  const years =
    host.view === 'year'
      ? handleYearPage(host, wallParts(host.cursor).year).last -
        handleYearPage(host, wallParts(host.cursor).year).first +
        1
      : host.view === 'decade'
        ? 100
        : 1;
  host.cursor = addUnits(
    host.cursor,
    host.view === 'day' ? amount : amount * years,
    unit,
  );
  if (host.view === 'day') {
    const month = periodBounds('month', host.cursor, getPeriodOptions(host));
    if (!host.blocked(month.start, month.end))
      host.cursor = handleClampWall(host, host.cursor);
  }
}

/** Executes getTimeMinutes for WarDateTimePicker. */
export function getTimeMinutes(host: DateTimePickerHost): number | undefined {
  const wall = handleSelectedWall(host);
  if (wall === undefined) return undefined;
  const t = wallParts(wall);
  return t.hour * 60 + t.minute;
}

/** Computes stepMinutes for WarDateTimePicker. */
export function getStepMinutes(host: DateTimePickerHost): number | undefined {
  return (
    host.minuteStep ??
    host.presetOverrides?.minuteStep ??
    handlePresetValues(host)?.minuteStep
  );
}

/** Executes allowedWall for WarDateTimePicker. */
export function handleAllowedWall(host: DateTimePickerHost, wall: number): number {
  const day = (w: number) =>
    !dayProblem(startOfDay(w), handleRules(host)) && !host.blocked(w, w);
  const timed = host.mode === 'datetime' || host.mode === 'time';
  let next = day(wall) ? wall : (nearestAllowed(wall, DAY_MS, day) ?? wall);
  if (timed)
    next =
      nearestAllowed(
        next,
        60_000,
        // Never another day: a time rule moves the time only.
        (w) => startOfDay(w) === startOfDay(next) && !timeProblem(w, host.getConstraints()),
      ) ?? next;
  return next;
}

/** Executes blockedReason for WarDateTimePicker. */
export function handleBlockedReason(host: DateTimePickerHost, unit: WarDateTimePickerTimeUnit | undefined, value: number,): string {
  if (!unit) return '';
  const base = host.draft ?? handleSelectedWall(host) ?? formatTodayWall(host);
  const at = new Date(base);
  const h12 = getShownHourCycle(host) === 'h12';
  if (unit === 'hour')
    at.setUTCHours(
      h12 ? (value % 12) + (at.getUTCHours() >= 12 ? 12 : 0) : value,
    );
  else if (unit === 'minute') at.setUTCMinutes(value);
  else at.setUTCSeconds(value);
  const rules = host.getConstraints();
  const probe =
    unit === 'hour'
      ? at.getTime() - (at.getTime() % 3_600_000)
      : at.getTime();
  return timeProblem(probe, rules)?.message ?? '';
}

/** Executes timeBlocked for WarDateTimePicker. */
export function handleTimeBlocked(host: DateTimePickerHost, unit: WarDateTimePickerTimeUnit | undefined, value: number,): boolean {
  if (!unit) return false;
  const base = host.draft ?? handleSelectedWall(host) ?? formatTodayWall(host);
  const at = new Date(base);
  const h12 = getShownHourCycle(host) === 'h12';
  if (unit === 'hour')
    at.setUTCHours(
      h12 ? (value % 12) + (at.getUTCHours() >= 12 ? 12 : 0) : value,
    );
  else if (unit === 'minute') at.setUTCMinutes(value);
  else at.setUTCSeconds(value);
  return timeOptionBlocked(at.getTime(), unit, host.getConstraints());
}

/** Executes timeCheckKey for WarDateTimePicker. */
export function handleTimeCheckKey(host: DateTimePickerHost): string | null {
  const value = handleTimeValue(host);
  return value === null
    ? null
    : `${value.time}:${String(value.second).padStart(2, '0')}`;
}

/** Executes timeValue for WarDateTimePicker. */
export function handleTimeValue(host: DateTimePickerHost) {
  const wall = handleSelectedWall(host);
  if (wall === undefined) return null;
  const t = wallParts(wall);
  return {
    hour: t.hour,
    minute: t.minute,
    second: t.second,
    time: clockText(t.hour * 60 + t.minute),
  };
}

/** Executes timeErrors for WarDateTimePicker. */
export function handleTimeErrors(host: DateTimePickerHost): WarDateTimePickerTimeError[] {
  const validators = host.timeValidators;
  if (!validators?.length) return [];
  const wall = handleSelectedWall(host);
  if (wall !== undefined && timeProblem(wall, host.getConstraints())) return [];
  return runTimeValidators(
    validators,
    handleTimeValue(host),
    getFormatLocale(host),
    !!host.stopOnFirstError,
  );
}
