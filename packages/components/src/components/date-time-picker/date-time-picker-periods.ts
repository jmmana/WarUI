import { periodBounds, representative, resolveViews, startOfDay, viewLadder, weekNumber } from '@warlockcode/warui-core/datetime/period';
import type { PeriodOptions, PickerMode, ViewName } from '@warlockcode/warui-core/datetime/period';
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { DAY_MS, dayProblem, dayWall, isoDay } from './day-rules.js';
import type { WarDateTimePickerSelectionSource } from './multi-selection.js';
import { addIsoDays, customPeriod, periodsIn, retailPeriod } from './range-granularity.js';
import type { WarDateTimePickerPeriod } from './range-granularity.js';
import { EMPTY_RANGE } from './range-selection.js';
import type { WarDateTimePickerRange } from './range-selection.js';
import { handleRules, handleViewConfig } from './date-time-picker-constraints.js';
import { handleWarnOnce } from './date-time-picker-validation.js';
import { handleApi, handleSystem } from './date-time-picker-api-events.js';
import { syncRefresh } from './date-time-picker-form-state.js';
import { getMultiple } from './date-time-picker-multi-select.js';
import { handleNowWall, handleSelectedWall } from './date-time-picker-formatting.js';
import { handleClampWall } from './date-time-picker-time-limits.js';

/** Executes periodOfDay for WarDateTimePicker. */
export function handlePeriodOfDay(host: DateTimePickerHost, day: string): WarDateTimePickerPeriod | undefined {
  const g = host.rangeGranularity;
  if (!g || g === 'day') return undefined;
  if (g === 'custom') {
    const c = host.customPeriods;
    return typeof c === 'function' ? c(day) : customPeriod(day, c ?? []);
  }
  if (g === 'retail')
    return host.retailCalendar
      ? retailPeriod(day, host.retailCalendar)
      : undefined;
  if (g === 'year' && host.fiscalYearStartMonth > 1) {
    const w = wallParts(dayWall(day) ?? 0);
    const year = w.month >= host.fiscalYearStartMonth ? w.year : w.year - 1;
    const pad = (n: number) => String(n).padStart(2, '0');
    const from = `${year}-${pad(host.fiscalYearStartMonth)}-01`;
    return {
      start: from,
      end: addIsoDays(`${year + 1}-${pad(host.fiscalYearStartMonth)}-01`, -1),
    };
  }
  const b = periodBounds(g, dayWall(day) ?? 0, getPeriodOptions(host));
  return { start: isoDay(b.start), end: isoDay(startOfDay(b.end)) };
}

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

/** Executes toggle for WarDateTimePicker. */
export function toggle(host: DateTimePickerHost): void {
  if (host.open) host.hide();
  else host.show();
}

/** Executes setMode for WarDateTimePicker. */
export function setMode(host: DateTimePickerHost, mode: PickerMode): boolean {
  if (host.allowedModes && !host.allowedModes.includes(mode)) {
    handleWarnOnce(host, `mode:${mode}`, `war-date-time-picker: mode "${mode}" is not in allowedModes (${host.allowedModes.join(', ')}).`);
    return false;
  }
  if (mode === host.mode) return true;
  host.mode = mode;
  return true;
}

/** Computes periodMode for WarDateTimePicker. */
export function getPeriodMode(host: DateTimePickerHost): boolean {
  return !['date', 'time', 'datetime'].includes(host.mode);
}

/** Computes periodOptions for WarDateTimePicker. */
export function getPeriodOptions(host: DateTimePickerHost): PeriodOptions {
  return {
    weekStartsOn: handleSystem(host).weekStartsOn,
    fiscalYearStartMonth: host.fiscalYearStartMonth,
  };
}

/** Executes selectPeriod for WarDateTimePicker. */
export function handleSelectPeriod(host: DateTimePickerHost, instant: Date | number): boolean {
  const model = handleApi(host, 'selectPeriod');
  const ms = instant instanceof Date ? instant.getTime() : instant;
  const target = representative(
    host.mode,
    model.toWall(ms),
    host.periodValue,
    getPeriodOptions(host),
  );
  const changed = host.applyWall(target, 'selection');
  host.editing = undefined;
  syncRefresh(host);
  return changed;
}

/** Executes getView for WarDateTimePicker. */
export function getView(host: DateTimePickerHost): ViewName {
  return host.view;
}

/** Computes currentView for WarDateTimePicker. */
export function getCurrentView(host: DateTimePickerHost): ViewName {
  return host.view;
}

/** Executes setView for WarDateTimePicker. */
export function setView(host: DateTimePickerHost, view: ViewName): boolean {
  const views = resolveViews(host.mode, handleViewConfig(host));
  const ladder = viewLadder(host.mode);
  if (
    !ladder.includes(view) ||
    ladder.indexOf(view) < ladder.indexOf(views.minView) ||
    ladder.indexOf(view) > ladder.indexOf(views.maxView)
  )
    return false;
  handleChangeView(host, view, 'api');
  return true;
}

/** Executes changeView for WarDateTimePicker. */
export function handleChangeView(host: DateTimePickerHost, view: ViewName, reason: string): void {
  if (view === host.view) return;
  const previous = host.view;
  host.view = view;
  host.emit('view-change', { view, previousView: previous, reason });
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

/** Computes multiplePeriods for WarDateTimePicker. */
export function getMultiplePeriods(host: DateTimePickerHost): boolean {
  return getMultiple(host) && host.mode !== 'date';
}

/** Executes periodKey for WarDateTimePicker. */
export function handlePeriodKey(host: DateTimePickerHost, wall: number): string {
  return isoDay(periodBounds(host.mode, wall, getPeriodOptions(host)).start);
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

/** Executes periodText for WarDateTimePicker. */
export function handlePeriodText(host: DateTimePickerHost, key: string): string {
  const wall = dayWall(key) ?? 0;
  const p = wallParts(wall);
  if (host.mode === 'year') return String(p.year);
  if (host.mode === 'month') return key.slice(0, 7);
  if (host.mode === 'week') {
    const n = weekNumber(wall, handleSystem(host));
    return `${n.weekYear}-W${String(n.week).padStart(2, '0')}`;
  }
  const offset = (p.month - host.fiscalYearStartMonth + 12) % 12;
  const year = p.month >= host.fiscalYearStartMonth ? p.year : p.year - 1;
  return `${year}-Q${Math.floor(offset / 3) + 1}`;
}

/** Executes coerceToMode for WarDateTimePicker. */
export function handleCoerceToMode(host: DateTimePickerHost, previous: PickerMode): void {
  const model = host.model;
  if (!model) return;
  const ms = model.displayMs;
  host.draft = undefined;
  if (ms === null) {
    host.emit('mode-change', {
      mode: host.mode,
      previousMode: previous,
      value: model.getValue(),
    });
    return;
  }
  if (host.coerceOnModeChange === 'clear') {
    model.clear();
    host.emit('mode-change', {
      mode: host.mode,
      previousMode: previous,
      value: model.getValue(),
    });
    return;
  }
  if (host.coerceOnModeChange === 'keep') {
    host.emit('mode-change', {
      mode: host.mode,
      previousMode: previous,
      value: model.getValue(),
    });
    return;
  }
  const wall = model.toWall(ms);
  const next = representative(
    host.mode,
    wall,
    host.periodValue,
    getPeriodOptions(host),
  );
  if (next !== wall) {
    const p = wallParts(next);
    const target = model.completeParts(p);
    if (target !== undefined) model.input(target, { source: 'mode-change' });
  }
  host.emit('mode-change', {
    mode: host.mode,
    previousMode: previous,
    value: model.getValue(),
  });
}

/** Executes resetView for WarDateTimePicker. */
export function handleResetView(host: DateTimePickerHost): void {
  const views = resolveViews(host.mode, handleViewConfig(host));
  host.view = views.startView;
  host.cursor = handleSelectedWall(host) ?? handleNowWall(host);
  host.tab = 'date';
  host.cursor = handleClampWall(host, host.cursor);
}
