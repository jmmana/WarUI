import { handleClampWall } from './date-time-picker-time-limits.js';
import { periodBounds, representative, startOfDay } from '@warlockcode/warui-core/datetime/period';
import type { PickerMode, ViewName } from '@warlockcode/warui-core/datetime/period';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { DAY_MS, dayProblem, dayWall } from './day-rules.js';
import type { WarDateTimePickerSelectionSource } from './multi-selection.js';
import { periodsIn } from './range-granularity.js';
import { EMPTY_RANGE } from './range-selection.js';
import type { WarDateTimePickerRange } from './range-selection.js';
import { handleRules } from './date-time-picker-constraints.js';
import { handlePeriodOfDay, getPeriodOptions, handlePeriodKey } from './date-time-picker-periods.js';

/** Executes pickPeriodDay for WarDateTimePicker. */
export function handlePickPeriodDay(host: DateTimePickerHost, day: string, source: WarDateTimePickerSelectionSource,): boolean {
  const p = handlePeriodOfDay(host, day);
  if (!p) return false;
  const current = host.rangeValue ?? EMPTY_RANGE;
  const pending = !!current.start && !current.end && !host.singlePeriod;
  const first = pending ? handlePeriodOfDay(host, current.start!) : undefined;
  const range =
    pending && first
      ? {
          start: p.start < first.start ? p.start : first.start,
          end: p.end > first.end ? p.end : first.end,
        }
      : host.singlePeriod
        ? { start: p.start, end: p.end }
        : { start: p.start, end: null };
  const count = periodsIn(range, (d) => handlePeriodOfDay(host, d)).length;
  const limits = host.model?.limits;
  const outside = (d: string): boolean => {
    const w = dayWall(d) ?? 0;
    return (
      dayProblem(w, handleRules(host)) !== undefined ||
      (limits?.min !== undefined &&
        w < startOfDay(host.model!.toWall(limits.min))) ||
      (limits?.max !== undefined && w > host.model!.toWall(limits.max))
    );
  };
  const problem = [p.start, p.end].some(outside)
    ? 'disabled-inside'
    : host.minPeriods !== undefined && range.end && count < host.minPeriods
      ? 'min-length'
      : host.maxPeriods !== undefined && range.end && count > host.maxPeriods
        ? 'max-length'
        : undefined;
  if (problem) {
    host.rangeProblem = problem;
    host.emit('range-invalid', { reason: problem, day });
    host.requestUpdate();
    return true;
  }
  const checked = host.handleVetted(range, source, 'range');
  if (!checked) return true;
  host.hoverWall = undefined;
  host.activeEnd = undefined;
  host.applyRange(checked.value as WarDateTimePickerRange);
  if (range.end && (host.closeOnSelect || host.closeOnComplete)) host.hide();
  return true;
}

/** Executes unitMode for WarDateTimePicker. */
export function handleUnitMode(host: DateTimePickerHost, view: ViewName): PickerMode {
  return view === 'day' ? 'date' : view;
}

/** Executes sameUnit for WarDateTimePicker. */
export function handleSameUnit(host: DateTimePickerHost, view: ViewName, a: number, b: number): boolean {
  const unit =
    host.mode === 'week' && view === 'day' ? 'week' : handleUnitMode(host, view);
  return (
    periodBounds(unit, a, getPeriodOptions(host)).start ===
    periodBounds(unit, b, getPeriodOptions(host)).start
  );
}

/** Executes periodSpan for WarDateTimePicker. */
export function handlePeriodSpan(host: DateTimePickerHost, from: string, to: string): string[] {
  const [first, last] = [from, to].sort() as [string, string];
  const keys: string[] = [];
  let key = first;
  while (key <= last) {
    keys.push(key);
    const end = periodBounds(
      host.mode,
      dayWall(key) ?? 0,
      getPeriodOptions(host),
    ).end;
    key = handlePeriodKey(host, startOfDay(end) + DAY_MS);
  }
  return keys;
}

/** The day a picked period stands for, as its `monthValueAnchor` and the like say. */
export function getPeriodAnchorWall(host: DateTimePickerHost, unit: PickerMode, wall: number): number {
  const own =
    unit === 'month'
      ? host.monthValueAnchor
      : unit === 'year'
        ? host.yearValueAnchor
        : unit === 'decade'
          ? host.decadeValueAnchor
          : undefined;
  return representative(unit, wall, own ?? host.periodValue, getPeriodOptions(host));
}

/** With `partialPeriodPolicy="disable"`: the anchor of this period is outside `min`/`max`. */
export function isAnchorOutside(host: DateTimePickerHost, view: ViewName, wall: number): boolean {
  if (host.partialPeriodPolicy !== 'disable' || view === 'day' || view !== host.mode) return false;
  const anchor = startOfDay(getPeriodAnchorWall(host, view, wall));
  return handleClampWall(host, anchor) !== anchor;
}
