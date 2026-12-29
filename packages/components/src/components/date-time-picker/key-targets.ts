import { getSelectionMode } from './date-time-picker-multi-select.js';
import { addUnits, periodBounds, resolveViews, startOfDay } from '@warlockcode/warui-core/datetime/period';
import type { ViewName } from '@warlockcode/warui-core/datetime/period';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { DAY_MS, dayProblem, dayWall, isoDay } from './day-rules.js';
import type { WarDateTimePickerCommand } from './keymap.js';
import { addIsoDays } from './range-granularity.js';
import { handleClampWall } from './date-time-picker-time-limits.js';
import { getPeriodOptions, handlePeriodOfDay } from './date-time-picker-periods.js';
import { handleRtlSign } from './date-time-picker-popup-position.js';
import { getRangeLimits } from './range-limits.js';
import { handleRules, handleViewConfig } from './date-time-picker-constraints.js';
import { getModifierTarget } from './date-time-picker-pick-gestures.js';
import { formatTodayWall } from './date-time-picker-formatting.js';
import { handleSameUnit } from './date-time-picker-period-picking.js';
import { getCellColumns, handleCells } from './date-time-picker-period-cells.js';

// Where each key takes the focus. The moves and `toDate` of the key commands
// both read it from here, so the two cannot drift apart.

export type StepUnit = 'day' | 'month' | 'year';
type GridStep = [number, StepUnit, number, StepUnit, number, 'month' | 'year'];

const GRID_STEPS: Record<ViewName, GridStep> = {
  day: [1, 'day', 7, 'day', 1, 'month'],
  month: [1, 'month', 4, 'month', 1, 'year'],
  quarter: [3, 'month', 12, 'month', 1, 'year'],
  year: [1, 'year', 4, 'year', 10, 'year'],
  decade: [10, 'year', 40, 'year', 100, 'year'],
};

/** While a range waits for its end, `maxRangeDays` bounds the keys too. */
function handleKeyClamp(host: DateTimePickerHost, wall: number): number {
  const range = host.rangeValue;
  const max = host.maxRangeDays;
  if (max === undefined || host.view !== 'day' || getSelectionMode(host) !== 'range' || !range?.start || range.end)
    return host.disabledFocusPolicy === 'focusable' ? wall : handleClampWall(host, wall);
  const start = dayWall(range.start) ?? wall;
  // Nights count the gap between the ends; days count both of them.
  const reach = addUnits(0, getRangeLimits(host).unit === 'nights' ? max : max - 1, 'day');
  return handleClampWall(host, Math.min(Math.max(wall, start - reach), start + reach));
}

/**
 * With `disabledFocusPolicy="skip"`: a disabled day sends the move on in its
 * direction, or back toward where it started for Home and End. With no enabled
 * day there, the focus stays.
 */
function getPolicyTarget(host: DateTimePickerHost, wall: number, step?: number): number {
  if (host.disabledFocusPolicy !== 'skip' || host.view !== 'day') return wall;
  const direction = step ?? (wall < host.cursor ? -1 : 1);
  let at = wall;
  for (let i = 0; i < 366 && dayProblem(at, handleRules(host)); i++) {
    const next = handleKeyClamp(host, addUnits(at, direction, 'day'));
    if (next === at) break;
    at = next;
  }
  return dayProblem(at, handleRules(host)) ? host.cursor : at;
}

/** A horizontal arrow across whole periods in range mode. */
export function getPeriodArrowTarget(host: DateTimePickerHost, event: KeyboardEvent): number | undefined {
  if (
    getSelectionMode(host) !== 'range' ||
    host.view !== 'day' ||
    event.shiftKey ||
    event.ctrlKey ||
    event.metaKey ||
    (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
  )
    return undefined;
  const here = handlePeriodOfDay(host, isoDay(host.cursor));
  if (!here) return undefined;
  const forward = (event.key === 'ArrowRight') === handleRtlSign(host) > 0;
  const next = handlePeriodOfDay(host, forward ? addIsoDays(here.end, 1) : addIsoDays(here.start, -1));
  if (!next) return undefined;
  return handleKeyClamp(host, dayWall(next.start) ?? host.cursor);
}

/** A horizontal arrow that goes past the disabled days. */
export function getSkipTarget(host: DateTimePickerHost, event: KeyboardEvent): number | undefined {
  const skips = host.disabledFocusPolicy
    ? host.disabledFocusPolicy === 'skip'
    : host.skipDisabledOnArrow;
  if (
    !skips ||
    host.view !== 'day' ||
    event.shiftKey ||
    (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
  )
    return undefined;
  const dir = (event.key === 'ArrowRight' ? 1 : -1) * handleRtlSign(host);
  let wall = host.cursor;
  for (let i = 0; i < 366; i++) {
    wall = addUnits(wall, dir, 'day');
    if (!dayProblem(wall, handleRules(host)))
      // `min` and `max` can clamp back onto a disabled day.
      return getPolicyTarget(host, handleKeyClamp(host, wall), dir);
  }
  return undefined;
}

/** An arrow with Shift that extends the range. */
export function getShiftTarget(host: DateTimePickerHost, event: KeyboardEvent): number | undefined {
  if (!host.shiftExtend || getSelectionMode(host) !== 'range' || host.view !== 'day' || host.locked)
    return undefined;
  const delta = (
    { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 } as Record<string, number>
  )[event.key];
  if (!event.shiftKey || delta === undefined) return undefined;
  const sign = ['ArrowLeft', 'ArrowRight'].includes(event.key) ? handleRtlSign(host) : 1;
  return handleKeyClamp(host, addUnits(host.cursor, delta * sign, 'day'));
}

/** An arrow or paging command, in the steps of the view. */
export function getMoveTarget(host: DateTimePickerHost, command: WarDateTimePickerCommand): number | undefined {
  const view = host.view;
  const [h, hu, step, vu, page, pu] = GRID_STEPS[view];
  // Up and down go one row of the grid as it is drawn.
  const v = view === 'month' || view === 'year' ? getCellColumns(host) : step;
  const sign = handleRtlSign(host);
  const moves: Partial<Record<WarDateTimePickerCommand, [number, StepUnit]>> = {
    previousDay: [sign * -h, hu],
    nextDay: [sign * h, hu],
    previousWeek: [-v, vu],
    nextWeek: [v, vu],
    previousMonth: [-page, pu],
    nextMonth: [page, pu],
    previousYear: [view === 'day' ? -1 : -page, view === 'day' ? 'year' : pu],
    nextYear: [view === 'day' ? 1 : page, view === 'day' ? 'year' : pu],
  };
  const found = moves[command];
  return found && getPolicyTarget(host, handleKeyClamp(host, addUnits(host.cursor, ...found)));
}

/** Home and End in a period view: the first and last cell of the focused row. */
function getRowEdge(host: DateTimePickerHost, command: WarDateTimePickerCommand): number | undefined {
  if (command !== 'weekStart' && command !== 'weekEnd') return undefined;
  const cells = handleCells(host);
  const at = cells.findIndex((cell) => handleSameUnit(host, host.view, cell.wall, host.cursor));
  if (at < 0) return undefined;
  const columns = getCellColumns(host);
  const start = at - (at % columns);
  const edge = command === 'weekStart' ? start : Math.min(start + columns, cells.length) - 1;
  return handleKeyClamp(host, cells[edge]!.wall);
}

/** The start or end of the week or month of the focused day. */
export function getBoundaryTarget(host: DateTimePickerHost, command: WarDateTimePickerCommand): number | undefined {
  if (host.view !== 'day') return getRowEdge(host, command);
  if (!/^(week|month)(Start|End)$/.test(command)) return undefined;
  const bounds = periodBounds(
    command.startsWith('week') ? 'week' : 'month',
    host.cursor,
    getPeriodOptions(host),
  );
  const isStart = command.endsWith('Start');
  const edge = command === 'weekEnd' ? bounds.start + 6 * DAY_MS : startOfDay(bounds.end);
  const wall = handleKeyClamp(host, isStart ? bounds.start : edge);
  return getPolicyTarget(host, wall, isStart ? 1 : -1);
}

/** Enter or Space clicks the focused cell, which focuses the first day it stands for. */
export function getSelectTarget(host: DateTimePickerHost, command: WarDateTimePickerCommand, event: KeyboardEvent): number | undefined {
  if (command !== 'select' || host.view === 'day') return undefined;
  const cell = (event.composedPath()[0] as HTMLElement).closest('[data-cell]');
  if (!cell || cell.matches(':disabled, [aria-disabled="true"]')) return undefined;
  // A drill keeps the place inside the period; only the last view takes its first day.
  if (host.view !== resolveViews(host.mode, handleViewConfig(host)).minView) return host.cursor;
  return periodBounds(host.view, host.cursor, getPeriodOptions(host)).start;
}

/** The day a key focuses, asked in the order `handleGridKey` acts. */
export function getKeyTarget(host: DateTimePickerHost, event: KeyboardEvent, command: WarDateTimePickerCommand): number {
  return (
    getPeriodArrowTarget(host, event) ??
    getSkipTarget(host, event) ??
    getShiftTarget(host, event) ??
    getModifierTarget(host, command, event) ??
    getMoveTarget(host, command) ??
    getBoundaryTarget(host, command) ??
    getSelectTarget(host, command, event) ??
    (command === 'today' ? formatTodayWall(host) : host.cursor)
  );
}
