import type { ParsedParts } from '@warlockcode/warui-core/datetime/format';
import type { DateTimeChangeSource } from '@warlockcode/warui-core/datetime/model';
import { representative, weekStartOf } from '@warlockcode/warui-core/datetime/period';
import { partsToWall, wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { getPeriodOptions } from './date-time-picker-periods.js';
import { handleApi, handleSystem } from './date-time-picker-api-events.js';
import { handleAllowedWall } from './date-time-picker-time-limits.js';
import { parseText } from './date-time-picker-text-parsing.js';

type WallResult = number | undefined | 'bad';

/** Reads the wall time of a date or datetime from parsed parts. */
function getDateWall(host: DateTimePickerHost, p: ParsedParts): WallResult {
  if (p.year === undefined || p.month === undefined || p.day === undefined)
    return 'bad';
  if (host.mode === 'date') {
    if (p.hour !== undefined) return 'bad';
    return partsToWall({ year: p.year, month: p.month, day: p.day });
  }
  if (p.hour === undefined) return 'bad';
  return partsToWall({ ...p, minute: p.minute ?? 0 });
}

/** Reads the wall time of a time-only value from parsed parts. */
function getTimeWall(p: ParsedParts): WallResult {
  if (p.hour === undefined || p.year !== undefined) return 'bad';
  return partsToWall({
    year: 1970,
    month: 1,
    day: 1,
    hour: p.hour,
    minute: p.minute ?? 0,
    second: p.second ?? 0,
    millisecond: p.millisecond ?? 0,
  });
}

/** Reads the representative wall time of a month, quarter, year or decade. */
function getPeriodWall(host: DateTimePickerHost, p: ParsedParts, unit: 'month' | 'quarter' | 'year' | 'decade'): WallResult {
  if (p.year === undefined) return 'bad';
  if (unit === 'month' && p.month === undefined) return 'bad';
  let year = p.year;
  let month = unit === 'year' || unit === 'decade' ? 1 : p.month;
  if (unit === 'quarter' && month === undefined && p.quarter !== undefined) {
    const m0 = host.fiscalYearStartMonth - 1 + (p.quarter - 1) * 3;
    month = (m0 % 12) + 1;
    year = p.year + Math.floor(m0 / 12);
  }
  if (month === undefined) return 'bad';
  const wall = partsToWall({ year, month, day: 1 });
  return wall === undefined
    ? undefined
    : representative(unit, wall, host.periodValue, getPeriodOptions(host));
}

/** Reads the representative wall time of a week from parsed parts. */
function getWeekWall(host: DateTimePickerHost, p: ParsedParts): WallResult {
  let wall: number | undefined;
  if (p.weekYear !== undefined && p.week !== undefined) {
    if (p.week < 1 || p.week > 53) return undefined;
    wall = weekStartOf(p.weekYear, p.week, handleSystem(host));
  } else if (p.year !== undefined && p.month !== undefined && p.day !== undefined)
    wall = partsToWall({ year: p.year, month: p.month, day: p.day });
  else return 'bad';
  return wall === undefined
    ? undefined
    : representative('week', wall, host.periodValue, getPeriodOptions(host));
}

/** Executes wallFromParts for WarDateTimePicker. */
export function handleWallFromParts(host: DateTimePickerHost, p: ParsedParts): WallResult {
  switch (host.mode) {
    case 'date':
    case 'datetime':
      return getDateWall(host, p);
    case 'time':
      return getTimeWall(p);
    case 'month':
    case 'quarter':
    case 'year':
    case 'decade':
      return getPeriodWall(host, p, host.mode);
    case 'week':
      return getWeekWall(host, p);
  }
}

/** Executes applyWall for WarDateTimePicker. */
export function applyWall(host: DateTimePickerHost, wall: number, source: DateTimeChangeSource, text?: string,): boolean {
  const model = handleApi(host, 'input');
  if (host.clampDisabled) {
    const next = handleAllowedWall(host, wall);
    if (next !== wall) host.emit('clamped', { from: wall, to: next });
    wall = next;
  }
  const p = wallParts(wall);
  if (host.mode === 'date')
    return model.selectDate(
      { year: p.year, month: p.month, day: p.day },
      source,
    );
  const ms =
    host.mode === 'time'
      ? model.completeParts({
          hour: p.hour,
          minute: p.minute,
          second: p.second,
          millisecond: p.millisecond,
        })
      : model.completeParts(p);
  if (ms === undefined) return false;
  return model.input(ms, text === undefined ? { source } : { source, text });
}

/** Executes triggers for WarDateTimePicker. */
export function handleTriggers(host: DateTimePickerHost): readonly string[] | undefined {
  return host.commitTriggers;
}

/** Executes applyText for WarDateTimePicker. */
export function applyText(host: DateTimePickerHost, text: string, source: DateTimeChangeSource, final: boolean,): boolean {
  const model = handleApi(host, 'input');
  const parsed = parseText(host, text);
  if (parsed === 'empty') {
    if (final || model.ms !== null) model.input(null, { source, text });
    return true;
  }
  if ('reason' in parsed) {
    if (final) {
      model.inputInvalid(text, parsed.reason);
      host.emit('parse-error', { text, reason: parsed.reason });
      host.say('error', { text });
    }
    return false;
  }
  host.applyWall(parsed.wall, source, text);
  if (host.parsedWith !== undefined)
    host.emit('parsed', { text, format: host.parsedWith });
  return true;
}
