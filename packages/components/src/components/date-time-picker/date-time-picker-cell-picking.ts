import { getDatetimeLayout } from './date-time-picker-layout.js';
import { getSelectionMode } from './date-time-picker-multi-select.js';
import { periodBounds, resolveViews } from '@warlockcode/warui-core/datetime/period';
import type { PickerMode, ViewName } from '@warlockcode/warui-core/datetime/period';
import { partsToWall, wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { dayProblem, dayWall, isoDay } from './day-rules.js';
import type { WarDateTimePickerSelectionSource } from './multi-selection.js';
import { getAdvancedEdge, getReselectedRange } from './range-pick-rules.js';
import { getTruncatedDay } from './range-limits.js';
import { EMPTY_RANGE, rangeViolation } from './range-selection.js';
import { getPickedRange } from './range-picking.js';
import type { WarDateTimePickerRange } from './range-selection.js';
import { getLadder, handleRules, handleViewConfig } from './date-time-picker-constraints.js';
import { getMultiplePeriods, getPeriodOptions, handleChangeView, handlePeriodKey } from './date-time-picker-periods.js';
import { getDisabledPeriod } from './date-time-picker-period-rules.js';
import { getPeriodAnchorWall, handlePeriodSpan, handlePickPeriodDay, handleSameUnit } from './date-time-picker-period-picking.js';
import { handlePickDates } from './date-time-picker-day-selection.js';
import { handlePickGesture } from './date-time-picker-pick-gestures.js';
import { handleSelectedWall } from './date-time-picker-formatting.js';
import { handleAllowedWall, handleClampWall } from './date-time-picker-time-limits.js';
import { handleMarkDirty, syncForm, syncRefresh } from './date-time-picker-form-state.js';
import { handleApi } from './date-time-picker-api-events.js';
import { handleShiftPanesForPick } from './date-time-picker-pane-shift.js';
import { handleRangeRules } from './date-time-picker-range-validation.js';
import { handleSpanProblem } from './date-time-picker-span-check.js';

/** Keeps or moves the cursor when an outside-month day is picked. */
function handleAdjacentMonthPick(host: DateTimePickerHost, before: number, wall: number): void {
  const a = wallParts(before);
  const b = wallParts(wall);
  if (a.year === b.year && a.month === b.month) return;
  if (!host.navigateOnAdjacentSelect) {
    host.cursor = before;
    return;
  }
  queueMicrotask(() => {
    host.pendingFocus = true;
    host.emit('view-change', {
      view: 'day',
      previousView: 'day',
      reason: 'adjacent-select',
      year: b.year,
      month: b.month,
    });
  });
}

/** Picks a period key, extending from the anchor with Shift. */
function resolvePeriodCell(host: DateTimePickerHost, wall: number, source: WarDateTimePickerSelectionSource, event?: MouseEvent): void {
  const key = handlePeriodKey(host, wall);
  // `periodMultiple` brings the Shift span with it.
  if ((host.modifierSelection || host.periodMultiple) && event?.shiftKey && host.anchorDay)
    handlePickDates(host, handlePeriodSpan(host, host.anchorDay, key), source, false);
  else {
    handlePickDates(host, [key], source, true);
    host.anchorDay = key;
  }
}

/** Clears the selection when the picked cell is the current one. */
function handleDeselectCell(host: DateTimePickerHost, source: WarDateTimePickerSelectionSource): void {
  if (!host.handleVetted(null, source)) return;
  host.draft = undefined;
  handleMarkDirty(host);
  handleApi(host, 'clear').input(null, { source: 'selection' });
  host.editing = undefined;
  syncRefresh(host);
}

/** Commits a picked day in date or datetime mode, keeping the time part. */
function applyDayCell(host: DateTimePickerHost, wall: number): void {
  const picked = getPickedWall(host, wall);
  if (host.commitMode === 'confirm') {
    host.draft = picked;
    return;
  }
  const p = wallParts(wall);
  // A time the limits refuse is moved before it is applied, so one pick says one change.
  if (picked !== getDayWall(host, wall)) host.applyWall(getDayWall(host, wall), 'selection');
  else handleApi(host, 'select').selectDate({ year: p.year, month: p.month, day: p.day }, 'selection');
  host.editing = undefined;
  syncRefresh(host);
}

/** The picked day with the time it takes: the current one, or `defaultTime`. */
function getDayWall(host: DateTimePickerHost, wall: number): number {
  const base = host.draft ?? handleSelectedWall(host);
  const [hour = 0, minute = 0, second = 0] = (host.mode === 'datetime' ? (host.defaultTime ?? '') : '').split(':').map((part) => Number(part) || 0);
  const kept = base !== undefined && (host.mode !== 'datetime' || host.preserveTimeOnDateChange !== false);
  const time = kept ? wallParts(base) : { hour, minute, second, millisecond: 0 };
  const { year, month, day } = wallParts(wall);
  return partsToWall({ ...time, year, month, day }) ?? wall;
}

/** `getDayWall`, inside the time limits of that day when `clampDisabled` asks for it. */
function getPickedWall(host: DateTimePickerHost, wall: number): number {
  const picked = getDayWall(host, wall);
  return host.mode === 'datetime' && host.clampDisabled ? handleAllowedWall(host, picked) : picked;
}

/** Commits a picked month, quarter, year or decade period. */
function applyPeriodCell(host: DateTimePickerHost, wall: number): void {
  let target = getPeriodAnchorWall(host, host.mode, wall);
  if (host.partialPeriodPolicy === 'clamp') target = handleClampWall(host, target);
  if (host.commitMode === 'confirm') host.draft = target;
  else {
    host.applyWall(target, 'selection');
    host.editing = undefined;
    syncRefresh(host);
  }
}

/**
 * The day to stand on inside a drilled period: the same place in it as before,
 * on the same day of the month, or on the last one when the month is shorter.
 */
function getDrillTarget(host: DateTimePickerHost, view: ViewName, before: number, wall: number): number {
  const old = wallParts(before);
  const from = wallParts(periodBounds(view as PickerMode, before, getPeriodOptions(host)).start);
  const into = (old.year - from.year) * 12 + old.month - from.month;
  const start = wallParts(wall);
  const month = start.month - 1 + into;
  const at = { year: start.year + Math.floor(month / 12), month: (month % 12) + 1 };
  const last = new Date(Date.UTC(at.year, at.month, 0)).getUTCDate();
  return partsToWall({ ...at, day: Math.min(old.day, last) }) ?? wall;
}

/** In a date mode whose `minView` is coarse, the day its own `ValueAnchor` names. */
function getCoarseWall(host: DateTimePickerHost, view: ViewName, wall: number): number {
  if (host.mode !== 'date' && host.mode !== 'datetime') return wall;
  const anchor = view === 'month' ? host.monthValueAnchor : view === 'year' ? host.yearValueAnchor : undefined;
  return anchor ? getPeriodAnchorWall(host, view as PickerMode, wall) : wall;
}

/** Drills from a coarse cell down to the next finer view. */
function handleDrillDownFromCell(host: DateTimePickerHost, view: ViewName, wall: number): void {
  const finer = getLadder(host)[getLadder(host).indexOf(view) - 1];
  if (!finer) return;
  handleChangeView(host, finer, 'drill-down');
  host.pendingFocus = true;
  host.emit('drill-down', { from: view, to: finer, date: new Date(wall) });
}

/** Executes pickCell for WarDateTimePicker. */
export function handlePickCell(host: DateTimePickerHost, view: ViewName, wall: number, event?: MouseEvent): void {
  if (view === 'day' && !host.locked) host.relativeValue = undefined;
  if (getDisabledPeriod(host, view, wall)) return;
  const views = resolveViews(host.mode, handleViewConfig(host));
  const before = host.cursor;
  host.cursor = wall;
  if (view === 'day' && views.minView === 'day')
    handleAdjacentMonthPick(host, before, wall);
  if (view !== views.minView) {
    host.cursor = handleClampWall(host, getDrillTarget(host, view, before, wall));
    return handleDrillDownFromCell(host, view, wall);
  }
  if (host.locked) return;
  if (view !== 'day') wall = getCoarseWall(host, view, wall);
  if (view === 'day' && dayProblem(wall, handleRules(host))) return;
  if (view === 'day' && handlePickGesture(host, wall, event)) return;
  const source = event && event.detail > 0 ? 'pointer' : 'keyboard';
  if (getMultiplePeriods(host)) return resolvePeriodCell(host, wall, source, event);
  if (view === 'day' && getSelectionMode(host) === 'range')
    return host.handlePickRangeDay(wall, source);
  const current = host.draft ?? handleSelectedWall(host);
  if (
    host.allowDeselect &&
    current !== undefined &&
    handleSameUnit(host, view, current, wall)
  )
    return handleDeselectCell(host, source);
  const checked = host.handleVetted(isoDay(wall), source);
  if (!checked) return;
  if (checked.value !== isoDay(wall)) {
    const replaced =
      typeof checked.value === 'string' ? dayWall(checked.value) : undefined;
    if (replaced === undefined) return;
    wall = replaced;
  }
  if (host.mode === 'date' || host.mode === 'datetime') {
    applyDayCell(host, wall);
    if (host.mode === 'datetime') {
      if (getDatetimeLayout(host) === 'tabs' && host.autoAdvanceToTime)
        host.tab = 'time';
      return;
    }
  } else applyPeriodCell(host, wall);
  if (host.commitMode === 'immediate' && host.closeOnSelect) host.hide();
}

/** Starts a range with an open start when the end edge is active. */
function handleOpenStartPick(host: DateTimePickerHost, current: WarDateTimePickerRange, day: string, source: WarDateTimePickerSelectionSource): boolean {
  if (!host.allowOpenStart || host.activeEnd !== 'end' || current.start) return false;
  const vet = host.handleVetted({ start: null, end: day }, source, 'range');
  if (!vet) return true;
  host.hoverWall = undefined;
  host.activeEnd = getAdvancedEdge(host.activeEdgeAdvance, 'end');
  host.applyRange(vet.value as WarDateTimePickerRange);
  return true;
}

/** Moves one edge of a complete range when reselect mode is on. */
function handleReselectPick(host: DateTimePickerHost, current: WarDateTimePickerRange, day: string, source: WarDateTimePickerSelectionSource): boolean {
  if (!current.start || !current.end || host.activeEnd || !host.reselectMode)
    return false;
  const moved = getReselectedRange(
    { start: current.start, end: current.end },
    day,
    host.reselectMode,
  );
  if (!moved || rangeViolation(moved, handleRangeRules(host))) return false;
  const vet = host.handleVetted(moved, source, 'range');
  if (!vet) return true;
  host.hoverWall = undefined;
  host.applyRange(vet.value as WarDateTimePickerRange);
  if (host.closeOnSelect || host.closeOnComplete) host.hide();
  return true;
}

/** Records a refused range pick and asks for a re-render. */
function handleRejectRangePick(host: DateTimePickerHost, reason: string, wall: number): void {
  host.rangeProblem = reason;
  host.emit('range-invalid', { reason, day: isoDay(wall) });
  host.requestUpdate();
}

/** Says that a pick left a range waiting for its end. */
function handleReportStart(host: DateTimePickerHost, range: WarDateTimePickerRange): void {
  if (range.start && !range.end) host.emit('range-start', { start: range.start });
}

/** Applies a vetted range and closes or collects it when complete. */
function applyRangePick(host: DateTimePickerHost, range: WarDateTimePickerRange, source: WarDateTimePickerSelectionSource): void {
  const checked = host.handleVetted(range, source, 'range');
  if (!checked) return;
  host.hoverWall = undefined;
  host.activeEnd = getAdvancedEdge(host.activeEdgeAdvance, host.activeEnd);
  host.applyRange(checked.value as WarDateTimePickerRange);
  handleReportStart(host, checked.value as WarDateTimePickerRange);
  if (host.multipleRanges && range.end) {
    const done = { start: range.start!, end: range.end };
    if (host.addRange(done))
      host.applyRange({ start: null, end: null }, false);
    return;
  }
  if (range.end && (host.closeOnSelect || host.closeOnComplete)) host.hide();
}

/** Executes pickRangeDay for WarDateTimePicker. */
export function handlePickRangeDay(host: DateTimePickerHost, wall: number, source: WarDateTimePickerSelectionSource = 'api',): void {
  const current = host.rangeValue ?? EMPTY_RANGE;
  const day =
    current.start && !current.end
      ? getTruncatedDay(host, current.start, isoDay(wall))
      : isoDay(wall);
  if (handlePickPeriodDay(host, day, source)) return;
  handleShiftPanesForPick(host, wall, current);
  if (handleOpenStartPick(host, current, day, source)) return;
  if (handleReselectPick(host, current, day, source)) return;
  const reversed = !!current.start && !current.end && day < current.start;
  if (reversed && host.reversePolicy === 'restart') {
    host.applyRange({ start: day, end: null });
    handleReportStart(host, { start: day, end: null });
    return;
  }
  const refused =
    (reversed && host.reversePolicy === 'reject') ||
    (host.noSameDay && !current.end && current.start === day);
  const result = refused
    ? { range: current, violation: 'order' as const }
    : getPickedRange(current, day, handleRangeRules(host), host.activeEnd);
  if (result.violation) {
    handleRejectRangePick(host, result.violation, wall);
    syncForm(host);
    return;
  }
  const spanBad = handleSpanProblem(host, result.range);
  if (spanBad) return handleRejectRangePick(host, spanBad, wall);
  applyRangePick(host, result.range, source);
}
