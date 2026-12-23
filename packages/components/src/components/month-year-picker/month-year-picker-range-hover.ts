import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerRangePoint,
  type WarMonthYearPickerRangeValue,
  compareRangePoints,
  normalizePointForGranularity,
  rangePointsEqual,
  snapRangeToStep,
} from './month-year-picker-range.js';

/** Executes _setHoverPoint for WarMonthYearPicker. */
export function _setHoverPoint(
  host: MonthYearPickerHost,
  pt: WarMonthYearPickerRangePoint | null,
): void {
  if (!host.rangeHoverPreview) return;
  const prev = host._hoverPoint;
  if (
    (prev === null && pt === null) ||
    (prev && pt && rangePointsEqual(prev, pt, host.granularity))
  ) {
    return;
  }
  host._hoverPoint = pt;
  const draft = host._draftRange;
  if (!pt || !draft?.start || draft.end !== null) {
    host._emit('war-hover-range-change', { range: null });
    return;
  }
  const preview = host._computePreviewRange(draft.start, pt);
  host._emit('war-hover-range-change', { range: preview });
}

/** Executes _computePreviewRange for WarMonthYearPicker. */
export function _computePreviewRange(
  host: MonthYearPickerHost,
  anchor: WarMonthYearPickerRangePoint,
  cursor: WarMonthYearPickerRangePoint,
): WarMonthYearPickerRangeValue | null {
  const cmp = compareRangePoints(cursor, anchor, host.granularity);
  if (cmp < 0 && host.reverseSelection === 'reject') {
    return null;
  }
  const raw: WarMonthYearPickerRangeValue =
    cmp < 0
      ? {
          start: normalizePointForGranularity(cursor, host.granularity, false),
          end: normalizePointForGranularity(anchor, host.granularity, true),
        }
      : {
          start: normalizePointForGranularity(anchor, host.granularity, false),
          end: normalizePointForGranularity(cursor, host.granularity, true),
        };
  return snapRangeToStep(
    raw,
    host.spanStep,
    host.stepAnchorMonth,
    host.granularity,
  );
}
