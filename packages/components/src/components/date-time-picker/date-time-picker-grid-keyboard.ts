import { formatTokens } from '@warlockcode/warui-core/datetime/format';
import { addUnits, periodBounds, startOfDay } from '@warlockcode/warui-core/datetime/period';
import type { ViewName } from '@warlockcode/warui-core/datetime/period';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { DAY_MS, dayProblem, dayWall, isoDay } from './day-rules.js';
import { getCommandFor } from './keymap-chords.js';
import { addIsoDays } from './range-granularity.js';
import { rangeViolation } from './range-selection.js';
import { getRangeFromWalls } from './range-picking.js';
import { handleClampWall } from './date-time-picker-time-limits.js';
import { handlePreviewRange } from './date-time-picker-range-preview.js';
import { getPeriodOptions, handlePeriodOfDay } from './date-time-picker-periods.js';
import { handleRtlSign } from './date-time-picker-popup-position.js';
import { handleRules } from './date-time-picker-constraints.js';
import { handleRangeRules } from './date-time-picker-range-validation.js';
import { handleModifierKey } from './date-time-picker-pick-gestures.js';
import { handleChooseToday } from './date-time-picker-month-navigation.js';
import { handleJumpTo } from './date-time-picker-month-jumps.js';
import { handleClearFromPanel } from './date-time-picker-range-values.js';
import { getFormatOptions } from './date-time-picker-formatting.js';

type StepUnit = 'day' | 'month' | 'year';
type GridStep = [number, StepUnit, number, StepUnit, number, 'month' | 'year'];
type GridCommand = NonNullable<ReturnType<typeof getCommandFor>>;

const GRID_STEPS: Record<ViewName, GridStep> = {
  day: [1, 'day', 7, 'day', 1, 'month'],
  month: [1, 'month', 3, 'month', 1, 'year'],
  quarter: [3, 'month', 6, 'month', 1, 'year'],
  year: [1, 'year', 4, 'year', 10, 'year'],
  decade: [10, 'year', 40, 'year', 100, 'year'],
};

/** Cancels a half-picked range on Escape when the layered behavior is set. */
function handleLayeredEscape(host: DateTimePickerHost, event: KeyboardEvent): boolean {
  if (
    event.key !== 'Escape' ||
    host.escapeBehavior !== 'layered' ||
    host.selection !== 'range' ||
    !host.rangeValue?.start ||
    host.rangeValue.end
  )
    return false;
  event.preventDefault();
  event.stopPropagation();
  host.clearRange();
  host.emit('range-cancel', {});
  return true;
}

/** Moves the focused date by a number of units and announces the change. */
function handleGridCursor(host: DateTimePickerHost, event: KeyboardEvent, amount: number, unit: StepUnit): void {
  event.preventDefault();
  host.cursor = handleClampWall(host, addUnits(host.cursor, amount, unit));
  host.pendingFocus = true;
  if (host.showKeyboardPreview !== false)
    handlePreviewRange(host, host.view, host.cursor);
  host.emit('focused-date-change', { date: isoDay(host.cursor) });
}

/** Jumps a horizontal arrow across whole periods in range mode. */
function handlePeriodArrow(host: DateTimePickerHost, event: KeyboardEvent): boolean {
  if (
    host.selection !== 'range' ||
    host.view !== 'day' ||
    event.shiftKey ||
    event.ctrlKey ||
    event.metaKey ||
    (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
  )
    return false;
  const here = handlePeriodOfDay(host, isoDay(host.cursor));
  if (!here) return false;
  const forward = (event.key === 'ArrowRight') === handleRtlSign(host) > 0;
  const next = handlePeriodOfDay(host, forward ? addIsoDays(here.end, 1) : addIsoDays(here.start, -1));
  if (!next) return false;
  event.preventDefault();
  host.cursor = handleClampWall(host, dayWall(next.start) ?? host.cursor);
  host.pendingFocus = true;
  return true;
}

/** Skips disabled days when a horizontal arrow moves the focus. */
function handleSkipDisabledArrow(host: DateTimePickerHost, event: KeyboardEvent): boolean {
  if (
    !host.skipDisabledOnArrow ||
    host.view !== 'day' ||
    event.shiftKey ||
    (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
  )
    return false;
  const dir = (event.key === 'ArrowRight' ? 1 : -1) * handleRtlSign(host);
  let wall = host.cursor;
  for (let i = 0; i < 366; i++) {
    wall = addUnits(wall, dir, 'day');
    if (!dayProblem(wall, handleRules(host))) {
      event.preventDefault();
      host.cursor = handleClampWall(host, wall);
      host.pendingFocus = true;
      return true;
    }
  }
  return false;
}

/** Sets the shift anchor to the opposite endpoint of the current range. */
function resolveShiftAnchor(host: DateTimePickerHost): void {
  if (
    !host.shiftAnchor &&
    host.shiftExtendMode === 'active-endpoint' &&
    host.rangeValue?.start &&
    host.rangeValue.end
  ) {
    const at = isoDay(host.cursor);
    const other =
      at === host.rangeValue.start
        ? host.rangeValue.end
        : at === host.rangeValue.end
          ? host.rangeValue.start
          : undefined;
    if (other) host.shiftAnchor = dayWall(other) ?? undefined;
  }
  host.shiftAnchor ??= host.cursor;
}

/** Extends the range from the anchor when an arrow is pressed with Shift. */
function handleShiftExtend(host: DateTimePickerHost, event: KeyboardEvent): boolean {
  if (!host.shiftExtend || host.selection !== 'range' || host.view !== 'day')
    return false;
  const delta = (
    { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 } as Record<string, number>
  )[event.key];
  if (!event.shiftKey || delta === undefined) {
    host.shiftAnchor = undefined;
    return false;
  }
  if (host.locked) return false;
  event.preventDefault();
  const sign = ['ArrowLeft', 'ArrowRight'].includes(event.key)
    ? handleRtlSign(host)
    : 1;
  resolveShiftAnchor(host);
  host.cursor = handleClampWall(host, addUnits(host.cursor, delta * sign, 'day'));
  host.pendingFocus = true;
  const range = getRangeFromWalls(host.shiftAnchor as number, host.cursor);
  if (!rangeViolation(range, handleRangeRules(host))) host.applyRange(range);
  else host.requestUpdate();
  return true;
}

/** Jumps to the first date matching a typed letter or digit. */
function handleTypeToJump(host: DateTimePickerHost, event: KeyboardEvent): void {
  if (
    host.typeToJump &&
    host.view === 'day' &&
    /^[\p{L}\d]$/u.test(event.key) &&
    !event.ctrlKey &&
    !event.metaKey
  ) {
    event.preventDefault();
    handleJumpTo(host, event.key);
  }
}

/** Moves the cursor for an arrow or paging command; false when unhandled. */
function handleMoveCommand(host: DateTimePickerHost, event: KeyboardEvent, command: GridCommand): boolean {
  const view = host.view;
  const [h, hu, v, vu, page, pu] = GRID_STEPS[view];
  const sign = handleRtlSign(host);
  const moves: Partial<Record<GridCommand, [number, StepUnit]>> = {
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
  if (!found) return false;
  handleGridCursor(host, event, found[0], found[1]);
  return true;
}

/** Moves the cursor to the start or end of the week or month. */
function handleBoundaryCommand(host: DateTimePickerHost, event: KeyboardEvent, command: GridCommand): boolean {
  if (host.view !== 'day') return false;
  event.preventDefault();
  const bounds = periodBounds(
    command.startsWith('week') ? 'week' : 'month',
    host.cursor,
    getPeriodOptions(host),
  );
  host.cursor = handleClampWall(host, command.endsWith('Start')
      ? bounds.start
      : command === 'weekEnd'
        ? bounds.start + 6 * DAY_MS
        : startOfDay(bounds.end));
  host.pendingFocus = true;
  return true;
}

/** Clicks the cell under the key event; false when there is none. */
function handleSelectCommand(event: KeyboardEvent): boolean {
  const cell = (event.composedPath()[0] as HTMLElement).closest<HTMLElement>('[data-cell]');
  if (!cell) return false;
  event.preventDefault();
  cell.click();
  return false;
}

/** Runs a keyboard command; returns true when the live region should update. */
function handleGridCommand(host: DateTimePickerHost, event: KeyboardEvent, command: GridCommand): boolean {
  if (handleMoveCommand(host, event, command)) return true;
  switch (command) {
    case 'weekStart':
    case 'weekEnd':
    case 'monthStart':
    case 'monthEnd':
      return handleBoundaryCommand(host, event, command);
    case 'select':
      return handleSelectCommand(event);
    case 'today':
      event.preventDefault();
      handleChooseToday(host);
      host.pendingFocus = true;
      return true;
    case 'clear':
      event.preventDefault();
      handleClearFromPanel(host);
      return false;
  }
  return true;
}

/** Handles onGridKey callback for WarDateTimePicker. */
export function handleGridKey(host: DateTimePickerHost, event: KeyboardEvent): void {
  if (handleLayeredEscape(host, event)) return;
  if (handlePeriodArrow(host, event) || handleSkipDisabledArrow(host, event)) return;
  if (handleShiftExtend(host, event)) return;
  const command = getCommandFor(event, host.keyBindings);
  if (handleModifierKey(host, command, event)) return;
  if (!command) return handleTypeToJump(host, event);
  const view = host.view;
  if (
    !host.emit(
      'keyboard-command',
      { command, date: isoDay(host.cursor), view },
      { cancelable: true },
    )
  ) {
    event.preventDefault();
    return;
  }
  if (handleGridCommand(host, event, command) && host.announce)
    host.live = formatTokens(
      host.cursor,
      view === 'day' ? 'EEEE, MMMM d, yyyy' : 'MMMM yyyy',
      getFormatOptions(host),
    );
}
