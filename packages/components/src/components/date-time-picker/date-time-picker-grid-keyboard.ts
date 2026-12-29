import { handleMoveSpeech, handlePatternToday, handlePatternView } from './date-time-picker-keyboard-pattern.js';
import { getSelectionMode } from './date-time-picker-multi-select.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { dayWall, isoDay } from './day-rules.js';
import { getCommandFor } from './keymap-chords.js';
import { handleKeyCommand } from './key-command.js';
import {
  getBoundaryTarget,
  getMoveTarget,
  getPeriodArrowTarget,
  getShiftTarget,
  getSkipTarget,
} from './key-targets.js';
import { rangeViolation } from './range-selection.js';
import { getRangeFromWalls } from './range-picking.js';
import { handlePreviewRange } from './date-time-picker-range-preview.js';
import { handleRangeRules } from './date-time-picker-range-validation.js';
import { handleModifierKey } from './date-time-picker-pick-gestures.js';
import { handleChooseToday } from './date-time-picker-month-navigation.js';
import { handleHelpKey } from './date-time-picker-shortcut-help.js';
import { handleJumpEscape, handleJumpTo } from './date-time-picker-month-jumps.js';
import { handleClearFromPanel } from './date-time-picker-range-values.js';

type GridCommand = NonNullable<ReturnType<typeof getCommandFor>>;

/** Cancels a half-picked range on Escape when the layered behavior is set. */
function handleLayeredEscape(host: DateTimePickerHost, event: KeyboardEvent): boolean {
  if (
    event.key !== 'Escape' ||
    (host.escapeBehavior !== 'layered' && host.keyboardPattern !== 'apg') ||
    getSelectionMode(host) !== 'range' ||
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

/** Moves the focused date there and announces the change. */
function handleGridCursor(host: DateTimePickerHost, event: KeyboardEvent, wall: number): void {
  event.preventDefault();
  host.cursor = wall;
  host.pendingFocus = true;
  if (host.showKeyboardPreview !== false)
    handlePreviewRange(host, host.view, host.cursor);
  host.emit('focused-date-change', { date: isoDay(host.cursor) });
}

/** Focuses the day of a jump; false when this key makes none. */
function handleJumpArrow(host: DateTimePickerHost, event: KeyboardEvent): boolean {
  const wall = getPeriodArrowTarget(host, event) ?? getSkipTarget(host, event);
  if (wall === undefined) return false;
  event.preventDefault();
  const before = host.cursor;
  host.cursor = wall;
  host.pendingFocus = true;
  // These arrows never announced; the new options do.
  if (host.disabledFocusPolicy || host.keyboardPattern === 'apg')
    handleMoveSpeech(host, host.view, before);
  return true;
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
  if (!host.shiftExtend || getSelectionMode(host) !== 'range' || host.view !== 'day')
    return false;
  if (!event.shiftKey || !/^Arrow(Left|Right|Up|Down)$/.test(event.key)) {
    host.shiftAnchor = undefined;
    return false;
  }
  const wall = getShiftTarget(host, event);
  if (wall === undefined) return false;
  event.preventDefault();
  resolveShiftAnchor(host);
  host.cursor = wall;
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
    ['day', 'month', 'year'].includes(host.view) &&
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
  const wall = getMoveTarget(host, command);
  if (wall === undefined) return false;
  handleGridCursor(host, event, wall);
  return true;
}

/** Moves the cursor to the start or end of the week or month. */
function handleBoundaryCommand(host: DateTimePickerHost, event: KeyboardEvent, command: GridCommand): boolean {
  const wall = getBoundaryTarget(host, command);
  if (wall === undefined) return false;
  event.preventDefault();
  host.cursor = wall;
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
      if (!handlePatternToday(host)) handleChooseToday(host);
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
  if (handleJumpEscape(host, event) || handleLayeredEscape(host, event)) return;
  if (handleHelpKey(host, event)) return;
  const command = getCommandFor(event, host.keyBindings, host.platform);
  if (handlePatternView(host, event, command !== undefined)) return;
  if (command && handleKeyCommand(host, event, command)) return;
  if (handleJumpArrow(host, event)) return;
  if (handleShiftExtend(host, event)) return;
  if (handleModifierKey(host, command, event)) return;
  if (!command) return handleTypeToJump(host, event);
  const view = host.view;
  const before = host.cursor;
  if (handleGridCommand(host, event, command))
    handleMoveSpeech(host, view, before);
}
