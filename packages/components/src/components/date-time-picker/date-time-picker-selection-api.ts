import { getPickedRange } from './range-picking.js';
import { handleRangeRules } from './date-time-picker-range-validation.js';
import { handleSpanProblem } from './date-time-picker-span-check.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { dayWall, isoDay } from './day-rules.js';
import { cleanDays } from './multi-selection.js';
import { EMPTY_RANGE } from './range-selection.js';
import type { WarDateTimePickerRange } from './range-selection.js';
import {
  getMultiple,
  getSelectionMode,
} from './date-time-picker-multi-select.js';
import {
  handleDayAllowed,
  handlePickDates,
  handleWriteDates,
} from './date-time-picker-day-selection.js';
import {
  periodBounds,
  representative,
} from '@warlockcode/warui-core/datetime/period';
import {
  getMultiplePeriods,
  getPeriodOptions,
  handlePeriodKey,
} from './date-time-picker-periods.js';
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import { handleMarkDirty, syncRefresh } from './date-time-picker-form-state.js';

/**
 * A day as `YYYY-MM-DD` or a `Date`, or the two ends of a range. A `Date` is read
 * as its day on this machine, also when the picker has another `timeZone`.
 */
export type WarDateTimePickerSelectable =
  string | Date | { start: string; end: string };

export interface WarDateTimePickerSelectOptions {
  /** No `war-value-change`, `war-dates-change` or `war-range-change`. */
  silent?: boolean | undefined;
}

const VALUE_EVENTS = new Set(['value-change', 'dates-change', 'range-change']);

type Emit = (name: string, ...rest: unknown[]) => boolean;

/** Runs a change: its range event says `api`, and silence keeps values back. */
function handleChange(
  host: DateTimePickerHost,
  options: WarDateTimePickerSelectOptions | undefined,
  run: () => boolean,
): boolean {
  const target = host as unknown as { emit?: Emit };
  const emit = target.emit!;
  // A listener may call another method: put back what was there, not the class's.
  const own = Object.getOwnPropertyDescriptor(target, 'emit');
  target.emit = (name, ...rest) => {
    if (options?.silent && VALUE_EVENTS.has(name)) return true;
    if (name === 'range-change')
      rest[0] = { ...(rest[0] as object), source: 'api' };
    return emit.call(host, name, ...rest);
  };
  try {
    return run();
  } finally {
    if (own) Object.defineProperty(target, 'emit', own);
    else delete target.emit;
  }
}

/** The day a value names, or undefined when it is not one. */
function getDay(value: unknown): string | undefined {
  const two = (n: number): string => String(n).padStart(2, '0');
  const day =
    value instanceof Date
      ? `${value.getFullYear()}-${two(value.getMonth() + 1)}-${two(value.getDate())}`
      : value;
  return typeof day === 'string' && dayWall(day) !== undefined
    ? day
    : undefined;
}

/** The day a value stands for in this mode: several periods list first days. */
function getKey(host: DateTimePickerHost, value: unknown): string | undefined {
  const day = getDay(value);
  return day && getMultiplePeriods(host)
    ? handlePeriodKey(host, dayWall(day)!)
    : day;
}

/** The day of the single value of the picker. */
export function getHeldDay(host: DateTimePickerHost): string | undefined {
  const model = host.model;
  const ms = model?.displayMs ?? null;
  return ms === null ? undefined : isoDay(model!.toWall(ms));
}

/** Whether a day is what the single value, or its period, holds. */
function isHeld(host: DateTimePickerHost, day: string): boolean {
  const held = getHeldDay(host);
  if (!held) return false;
  if (!['week', 'month', 'quarter', 'year'].includes(host.mode))
    return held === day;
  const options = getPeriodOptions(host);
  const { start, end } = periodBounds(host.mode, dayWall(held)!, options);
  return dayWall(day)! >= start && dayWall(day)! <= end;
}

/** Whether a day, or either end of a range, is selected. */
function isSelected(host: DateTimePickerHost, value: unknown): boolean {
  const day = getKey(host, value);
  if (!day) return false;
  if (getMultiple(host)) return host.getSelectedDates().includes(day);
  if (getSelectionMode(host) !== 'range') return isHeld(host, day);
  return host.rangeValue?.start === day || host.rangeValue?.end === day;
}

/** The range a selected value asks for: given whole, or one click more. */
function getNextRange(
  host: DateTimePickerHost,
  value: unknown,
): WarDateTimePickerRange | undefined {
  if (typeof value === 'object' && value && !(value instanceof Date)) {
    const ends = value as { start?: unknown; end?: unknown };
    const [start, end] = [getDay(ends.start), getDay(ends.end)];
    return start && end && start <= end ? { start, end } : undefined;
  }
  const day = getDay(value);
  if (!day) return undefined;
  const { start, end } = host.rangeValue ?? EMPTY_RANGE;
  return start && !end && day >= start
    ? { start, end: day }
    : { start: day, end: null };
}

/** Whether picking a range by hand would have been accepted. */
export function isRangeAllowed(
  host: DateTimePickerHost,
  { start, end }: WarDateTimePickerRange,
): boolean {
  const days = [start, end].filter((day) => day !== null);
  if (!days.every((day) => handleDayAllowed(host, day))) return false;
  if (!start || !end) return true;
  if (host.noSameDay && start === end) return false;
  const rules = handleRangeRules(host);
  const { violation } = getPickedRange({ start, end: null }, end, rules);
  return !violation && !handleSpanProblem(host, { start, end });
}

/** Writes a range and says whether it is now another one. */
function hasChangedRange(
  host: DateTimePickerHost,
  range: WarDateTimePickerRange,
): boolean {
  const before = JSON.stringify(host.rangeValue ?? EMPTY_RANGE);
  host.applyRange(range);
  return JSON.stringify(host.rangeValue ?? EMPTY_RANGE) !== before;
}

/** Puts a range in place after the same checks and veto as picking it. */
function handleRange(
  host: DateTimePickerHost,
  range: WarDateTimePickerRange,
): boolean {
  if (!isRangeAllowed(host, range)) return false;
  const checked = host.handleVetted(range, 'api', 'range');
  return (
    !!checked && hasChangedRange(host, checked.value as WarDateTimePickerRange)
  );
}

/** Runs a change of several dates and says whether it changed them. */
function hasChangedDates(host: DateTimePickerHost, run: () => void): boolean {
  const before = host.getSelectedDates().join();
  run();
  return host.getSelectedDates().join() !== before;
}

/** Selects one day: the value, its period, a date more or an end of a range. */
function handleSelectDay(host: DateTimePickerHost, value: unknown): boolean {
  if (getSelectionMode(host) === 'range') {
    const range = getNextRange(host, value);
    return !!range && handleRange(host, range);
  }
  const day = getKey(host, value);
  if (!day || !handleDayAllowed(host, day)) return false;
  if (getMultiple(host))
    return hasChangedDates(host, () =>
      handlePickDates(host, [day], 'api', false),
    );
  if (!host.handleVetted(day, 'api', 'single')) return false;
  // A period takes the day a click on it would give.
  const wall = representative(
    host.mode,
    dayWall(day)!,
    host.periodValue,
    getPeriodOptions(host),
  );
  const { year, month, day: date } = wallParts(wall);
  return !!host.model?.selectDate({ year, month, day: date }, 'api');
}

/** Empties the single value; unlike `clear()` it reports `api`. */
function handleEmptyValue(host: DateTimePickerHost): boolean {
  const model = host.model!;
  if (model.displayMs === null) return false;
  host.draft = undefined;
  handleMarkDirty(host);
  if (!model.input(null, { source: 'api' })) model.commit('api');
  return model.displayMs === null;
}

/** Takes one day out of the selection, asking first as a click does. */
function handleDeselectDay(host: DateTimePickerHost, value: unknown): boolean {
  if (!isSelected(host, value)) return false;
  const day = getKey(host, value)!;
  if (getMultiple(host))
    return hasChangedDates(host, () =>
      handlePickDates(host, [day], 'api', true),
    );
  if (getSelectionMode(host) !== 'range')
    return !!host.handleVetted(null, 'api', 'single') && handleEmptyValue(host);
  // An end of a range goes like the clear button takes it, without asking.
  const { start } = host.rangeValue ?? EMPTY_RANGE;
  const left = start === day ? EMPTY_RANGE : { start, end: null };
  return hasChangedRange(host, left);
}

/** Empties the selection like the clear button, which nothing can veto. */
function handleEmpty(host: DateTimePickerHost): boolean {
  if (getMultiple(host)) {
    const had = cleanDays(host.selectedDates).length > 0;
    handleWriteDates(host, [], 'api');
    return had;
  }
  if (getSelectionMode(host) !== 'range') return handleEmptyValue(host);
  return hasChangedRange(host, EMPTY_RANGE);
}

/** `select`, `deselect` and `toggle` of a value, and `clearSelection`. */
export function handleSelection(
  host: DateTimePickerHost,
  action: 'select' | 'deselect' | 'toggle' | 'clear',
  value: unknown,
  options?: WarDateTimePickerSelectOptions,
): boolean {
  if (!host.model || host.locked) return false;
  const changed = handleChange(host, options, () => {
    if (action === 'clear') return handleEmpty(host);
    const out =
      action === 'deselect' || (action === 'toggle' && isSelected(host, value));
    return out ? handleDeselectDay(host, value) : handleSelectDay(host, value);
  });
  // A refused call keeps what the user is typing.
  if (changed) host.editing = undefined;
  syncRefresh(host);
  return changed;
}
