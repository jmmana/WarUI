import type { MonthYearPickerHost } from './month-year-picker-host.js';
import { mypMatchesKeyBinding } from './month-year-picker-nav.js';
import { _resolvedDir } from './month-year-picker-nav-announce.js';
import { _gridColumns, _focusCell, _handleCellClick } from './month-year-picker-cell-focus.js';
import { getStepViewYear, getStepYearPage, _stepDecadePage } from './month-year-picker-view-stepping.js';

type GridCells = ReturnType<MonthYearPickerHost['_buildCells']>;

/** Moves grid focus by a delta, paging the view when it runs past either edge. */
function getMoveGridFocus(host: MonthYearPickerHost, event: KeyboardEvent, delta: number, count: number): void {
  event.preventDefault();
  let candidate = host._focusedIndex + delta;
  if (candidate < 0) {
    if (host._internalMode === 'month') {
      candidate = (candidate + count) % count;
    } else if (host._internalView === 'year') {
      getStepYearPage(host, -1);
      candidate = count + candidate;
    } else if (host._internalView === 'decade') {
      _stepDecadePage(host, -1);
      candidate = count + candidate;
    } else {
      getStepViewYear(host, -1);
      candidate = count + candidate;
    }
  } else if (candidate >= count) {
    if (host._internalMode === 'month') {
      candidate = candidate % count;
    } else if (host._internalView === 'year') {
      getStepYearPage(host, 1);
      candidate = candidate - count;
    } else if (host._internalView === 'decade') {
      _stepDecadePage(host, 1);
      candidate = candidate - count;
    } else {
      getStepViewYear(host, 1);
      candidate = candidate - count;
    }
  }
  candidate = Math.max(0, Math.min(count - 1, candidate));
  if (host.skipDisabled) {
    const updatedCells = host._buildCells();
    const stepDir = delta >= 0 ? 1 : -1;
    let tries = 0;
    while (updatedCells[candidate]?.disabled && tries < count) {
      candidate = (candidate + stepDir + count) % count;
      tries++;
    }
  }
  _focusCell(host, candidate);
}

/** Re-focuses a valid enabled cell after a page navigation. */
function getClampFocusAfterPage(host: MonthYearPickerHost): void {
  const updated = host._buildCells();
  let idx = Math.min(host._focusedIndex, Math.max(0, updated.length - 1));
  if (updated[idx]?.disabled) {
    const enabledIdx = updated.findIndex((c) => !c.disabled);
    if (enabledIdx >= 0) idx = enabledIdx;
  }
  _focusCell(host, idx);
}

/** Handles page-navigation key bindings; returns true when the key was consumed. */
function handlePageKeys(host: MonthYearPickerHost, event: KeyboardEvent): boolean {
  const kb = host.keyBindings;
  if (
    (kb?.fastPrev && mypMatchesKeyBinding(event, kb.fastPrev)) ||
    (!kb?.fastPrev && event.key === 'PageUp' && event.shiftKey)
  ) {
    event.preventDefault();
    host.navigate('prev', 'fast');
    getClampFocusAfterPage(host);
    return true;
  }
  if (
    (kb?.fastNext && mypMatchesKeyBinding(event, kb.fastNext)) ||
    (!kb?.fastNext && event.key === 'PageDown' && event.shiftKey)
  ) {
    event.preventDefault();
    host.navigate('next', 'fast');
    getClampFocusAfterPage(host);
    return true;
  }
  if (
    (kb?.prevPage && mypMatchesKeyBinding(event, kb.prevPage)) ||
    (!kb?.prevPage && event.key === 'PageUp' && !event.shiftKey)
  ) {
    event.preventDefault();
    host.navigate('prev', 'step');
    getClampFocusAfterPage(host);
    return true;
  }
  if (
    (kb?.nextPage && mypMatchesKeyBinding(event, kb.nextPage)) ||
    (!kb?.nextPage && event.key === 'PageDown' && !event.shiftKey)
  ) {
    event.preventDefault();
    host.navigate('next', 'step');
    getClampFocusAfterPage(host);
    return true;
  }
  return false;
}

/** Handles custom zoom key bindings; returns true when the key was consumed. */
function handleZoomKeys(host: MonthYearPickerHost, event: KeyboardEvent, cells: GridCells): boolean {
  const kb = host.keyBindings;
  if (kb?.zoomOut && mypMatchesKeyBinding(event, kb.zoomOut)) {
    event.preventDefault();
    void host.drillUp();
    return true;
  }
  if (kb?.zoomIn && mypMatchesKeyBinding(event, kb.zoomIn)) {
    event.preventDefault();
    const focused = cells[host._focusedIndex];
    if (focused && !focused.disabled) {
      void host.drillDown(focused.value.year);
    }
    return true;
  }
  return false;
}

/** Handles Home and End keys by jumping to a row or grid edge. */
function handleEdgeKeys(host: MonthYearPickerHost, event: KeyboardEvent, count: number, cols: number): void {
  event.preventDefault();
  if (event.key === 'Home') {
    if (event.ctrlKey) {
      _focusCell(host, 0);
    } else {
      const rowStart = Math.floor(host._focusedIndex / cols) * cols;
      _focusCell(host, rowStart);
    }
    return;
  }
  if (event.ctrlKey) {
    _focusCell(host, count - 1);
  } else {
    const rowEnd = Math.min(
      count - 1,
      Math.floor(host._focusedIndex / cols) * cols + cols - 1,
    );
    _focusCell(host, rowEnd);
  }
}

/** Handles the Escape key by clearing a reason or hiding the popup. */
function handleEscapeKey(host: MonthYearPickerHost, event: KeyboardEvent): void {
  event.preventDefault();
  if (host._activeReasonText) {
    host._activeReasonText = '';
    host._activeReasonId = '';
    return;
  }
  host.hide('escape');
  host.shadowRoot?.querySelector<HTMLInputElement>('.myp-input')?.focus();
}

/** Handles the arrow keys, including Ctrl+Arrow zooming. */
function handleArrowKeys(host: MonthYearPickerHost, event: KeyboardEvent, cells: GridCells, cols: number): void {
  const count = cells.length;
  const isRtl = _resolvedDir(host) === 'rtl';
  switch (event.key) {
    case 'ArrowRight':
      getMoveGridFocus(host, event, isRtl ? -1 : 1, count);
      break;
    case 'ArrowLeft':
      getMoveGridFocus(host, event, isRtl ? 1 : -1, count);
      break;
    case 'ArrowDown':
      if (event.ctrlKey) {
        event.preventDefault();
        const focused = cells[host._focusedIndex];
        if (focused && !focused.disabled) {
          void host.drillDown(focused.value.year);
        }
      } else {
        getMoveGridFocus(host, event, cols, count);
      }
      break;
    case 'ArrowUp':
      if (event.ctrlKey) {
        event.preventDefault();
        void host.drillUp();
      } else {
        getMoveGridFocus(host, event, -cols, count);
      }
      break;
    default:
      break;
  }
}

/** Executes _handleGridKeyDown for WarMonthYearPicker. */
export function _handleGridKeyDown(
  host: MonthYearPickerHost,
  event: KeyboardEvent,
): void {
  const cells = host._buildCells();
  const count = cells.length;
  if (count === 0) return;

  const cols = _gridColumns(host);
  if (host.keyboardNavigation) {
    if (handlePageKeys(host, event)) return;
    if (handleZoomKeys(host, event, cells)) return;
  }

  switch (event.key) {
    case 'ArrowRight':
    case 'ArrowLeft':
    case 'ArrowDown':
    case 'ArrowUp':
      handleArrowKeys(host, event, cells, cols);
      break;
    case 'Home':
    case 'End':
      handleEdgeKeys(host, event, count, cols);
      break;
    case 'Enter':
    case ' ': {
      event.preventDefault();
      const focusedCell = cells[host._focusedIndex];
      if (focusedCell) {
        _handleCellClick(host, focusedCell, host._focusedIndex);
      }
      break;
    }
    case 'Escape':
      handleEscapeKey(host, event);
      break;
    default:
      break;
  }
}
/** Executes _handleInputChange for WarMonthYearPicker. */
export function _handleInputChange(
  host: MonthYearPickerHost,
  event: Event,
): void {
  const input = event.target as HTMLInputElement;
  host._inputText = input.value;
  host._inputInvalid = false;
  host._invalidMessage = '';
}
