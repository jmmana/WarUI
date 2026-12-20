import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerRangePoint,
  rangePointsEqual,
  rangeValuesEqual,
} from './month-year-picker-range.js';
import { getActiveRange, _isRangePointDisabled } from './month-year-picker-range-state.js';
import { _setHoverPoint } from './month-year-picker-range-commit.js';
import { _handleRangeCellPick, getStartNewDraftRange } from './month-year-picker-range-draft.js';

/** Executes _handleRangePointerDown for WarMonthYearPicker. */
export function _handleRangePointerDown(
  host: MonthYearPickerHost,
  pt: WarMonthYearPickerRangePoint,
): void {
  if (!host.dragSelection || _isRangePointDisabled(host, pt)) return;
  host._dragging = true;
  host._dragMoved = false;
  host._dragOrigin = pt;
  getStartNewDraftRange(host, pt);
  host._emit('war-range-drag-start', { start: pt });
}
/** Executes _handleRangePointerEnter for WarMonthYearPicker. */
export function _handleRangePointerEnter(
  host: MonthYearPickerHost,
  pt: WarMonthYearPickerRangePoint,
): void {
  if (host._dragging && host._dragOrigin) {
    if (!rangePointsEqual(pt, host._dragOrigin, host.granularity)) {
      host._dragMoved = true;
    }
    _setHoverPoint(host, pt);
  } else {
    _setHoverPoint(host, pt);
  }
}
/** Executes _handleRangePointerUp for WarMonthYearPicker. */
export function _handleRangePointerUp(
  host: MonthYearPickerHost,
  pt: WarMonthYearPickerRangePoint | null,
): void {
  if (!host._dragging) return;
  host._dragging = false;
  const moved = host._dragMoved;
  host._dragMoved = false;
  host._dragOrigin = null;

  if (!pt) {
    // Released outside grid -> cancel in-progress drag
    host._draftRange = null;
    host._hoverPoint = null;
    host._emit('war-range-drag-end', { range: null, committed: false });
    return;
  }
  if (!moved) {
    // Tap without movement falls back to 2-click flow
    host._emit('war-range-drag-end', {
      range: host._draftRange,
      committed: false,
    });
    return;
  }
  // Commit dragged range respecting span limits
  const beforeRange = getActiveRange(host);
  _handleRangeCellPick(host, pt);
  const afterRange = getActiveRange(host);
  const committed = !rangeValuesEqual(
    beforeRange,
    afterRange,
    host.granularity,
  );
  host._emit('war-range-drag-end', {
    range: committed ? afterRange : null,
    committed,
  });
}
/** Executes _renderRangePopup for WarMonthYearPicker. */
export function _renderRangePopup(host: MonthYearPickerHost) {
  return host.renderFeature('range');
}
