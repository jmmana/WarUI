import { periodBounds, representative, resolveViews, startOfDay, viewLadder, weekNumber } from '@warlockcode/warui-core/datetime/period';
import type { PeriodOptions, PickerMode, ViewName } from '@warlockcode/warui-core/datetime/period';
import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { dayWall, isoDay } from './day-rules.js';

import { addIsoDays, customPeriod, retailPeriod } from './range-granularity.js';
import type { WarDateTimePickerPeriod } from './range-granularity.js';

import { handleViewConfig } from './date-time-picker-constraints.js';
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
  if (!isViewAllowed(host, view)) return false;
  handleChangeView(host, view, 'api');
  return true;
}

/** What a view change says; `from` and `to` are `previousView` and `view`. */
function getViewDetail(host: DateTimePickerHost, view: ViewName, reason: string) {
  const from = host.view;
  return { view, previousView: from, from, to: view, activeDate: new Date(host.cursor), reason };
}

/** Asks for a view. A controlled picker stays until `currentView` is set. */
export function handleChangeView(host: DateTimePickerHost, view: ViewName, reason: string): void {
  if (view === host.view) return;
  const detail = getViewDetail(host, view, reason);
  host.emit('current-view-change', detail);
  if (host.controlledView !== undefined) return;
  host.view = view;
  host.emit('view-change', detail);
}

/** Executes the `currentView` setter: takes the view over, or gives it back. */
export function setCurrentView(host: DateTimePickerHost, view: ViewName | undefined): void {
  // Before the first render `mode` and the limits may still be on their way.
  if (view !== undefined && host.hasUpdated && !isViewAllowed(host, view)) {
    handleWarnOnce(host, `view:${view}`, `war-date-time-picker: currentView "${view}" is outside minView..maxView.`);
    return;
  }
  host.controlledView = view;
  if (view === undefined || view === host.view) return;
  const detail = getViewDetail(host, view, 'api');
  host.view = view;
  if (host.hasUpdated) host.emit('view-change', detail);
}

/** Whether the mode has the view and `minView`..`maxView` let it show. */
function isViewAllowed(host: DateTimePickerHost, view: ViewName): boolean {
  const views = resolveViews(host.mode, handleViewConfig(host));
  const ladder = viewLadder(host.mode);
  const at = ladder.indexOf(view);
  return at >= 0 && at >= ladder.indexOf(views.minView) && at <= ladder.indexOf(views.maxView);
}

/** Computes multiplePeriods for WarDateTimePicker. */
export function getMultiplePeriods(host: DateTimePickerHost): boolean {
  return getMultiple(host) && host.mode !== 'date';
}

/** Executes periodKey for WarDateTimePicker. */
export function handlePeriodKey(host: DateTimePickerHost, wall: number): string {
  return isoDay(periodBounds(host.mode, wall, getPeriodOptions(host)).start);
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

/** The day `viewDate` asks for, when it is a date. */
function getViewWall(host: DateTimePickerHost): number | undefined {
  const value = host.viewDate;
  const ms = value instanceof Date ? value.getTime() : value;
  if (ms === undefined || !Number.isFinite(ms) || !host.model) return undefined;
  return startOfDay(host.model.toWall(ms));
}

/** Executes resetView for WarDateTimePicker. */
export function handleResetView(host: DateTimePickerHost): void {
  const views = resolveViews(host.mode, handleViewConfig(host));
  const own = host.controlledView;
  host.view = own !== undefined && isViewAllowed(host, own) ? own : views.startView;
  // With nothing selected, `viewDate` says which month to show, not today.
  host.cursor = handleSelectedWall(host) ?? getViewWall(host) ?? handleNowWall(host);
  host.tab = 'date';
  host.cursor = handleClampWall(host, host.cursor);
}
