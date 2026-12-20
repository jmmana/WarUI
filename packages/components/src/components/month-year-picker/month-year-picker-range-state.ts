import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerRangeValue,
  type WarMonthYearPickerRangePoint,
  validateRange,
  compareRangePoints,
  rangePointsEqual,
  formatRangePointLabel,
  computeInclusiveSpanLength,
  formatRangePointInput,
} from './month-year-picker-range.js';
import { _resolveConstraintBounds } from './month-year-picker-constraint-reconcile.js';

/** Executes _checkSpanConfigWarning for WarMonthYearPicker. */
export function _checkSpanConfigWarning(host: MonthYearPickerHost): void {
  if (
    host.minSpan !== null &&
    host.maxSpan !== null &&
    host.minSpan > host.maxSpan &&
    !host._warnedSpanInverted
  ) {
    host._warnedSpanInverted = true;
    console.warn(
      '[war-month-year-picker] minSpan is greater than maxSpan; falling back to unbounded span.',
    );
  }
}
/** Executes _isControlledRange for WarMonthYearPicker. */
export function _isControlledRange(host: MonthYearPickerHost): boolean {
  return host.rangeValue !== undefined;
}
/** Executes _activeRange for WarMonthYearPicker. */
export function getActiveRange(
  host: MonthYearPickerHost,
): WarMonthYearPickerRangeValue | null {
  if (_isControlledRange(host)) {
    return host.rangeValue ?? null;
  }
  return host._internalRange;
}
/** Executes _rangeBoundsPoints for WarMonthYearPicker. */
export function getRangeBoundsPoints(host: MonthYearPickerHost): {
  minPoint: WarMonthYearPickerRangePoint | null;
  maxPoint: WarMonthYearPickerRangePoint | null;
} {
  const { minBounds, maxBounds } = _resolveConstraintBounds(host);
  const parseIso = (iso: string): WarMonthYearPickerRangePoint | null => {
    const m = /^(-?\d{4})-(\d{2})-\d{2}$/.exec(iso);
    if (!m || !m[1] || !m[2]) return null;
    return { year: Number(m[1]), month: Number(m[2]) };
  };
  return {
    minPoint: minBounds ? parseIso(minBounds.start) : null,
    maxPoint: maxBounds ? parseIso(maxBounds.end) : null,
  };
}
/** Executes _validateRangeCandidate for WarMonthYearPicker. */
export function getValidateRangeCandidate(
  host: MonthYearPickerHost,
  range: WarMonthYearPickerRangeValue,
) {
  const { minPoint, maxPoint } = getRangeBoundsPoints(host);
  return validateRange(range, {
    granularity: host.granularity,
    allowSingleUnitRange: host.allowSingleUnitRange,
    minSpan: host.minSpan,
    maxSpan: host.maxSpan,
    allowOpenEnd: host.allowOpenEnd,
    allowOpenStart: host.allowOpenStart,
    minPoint,
    maxPoint,
    disabledMonths: host.disabledMonths,
    disabledInRange: host.disabledInRange,
  });
}
/** Executes _isRangePointDisabled for WarMonthYearPicker. */
export function _isRangePointDisabled(
  host: MonthYearPickerHost,
  pt: WarMonthYearPickerRangePoint,
): boolean {
  const { minPoint, maxPoint } = getRangeBoundsPoints(host);
  if (minPoint && compareRangePoints(pt, minPoint, host.granularity) < 0) {
    return true;
  }
  if (maxPoint && compareRangePoints(pt, maxPoint, host.granularity) > 0) {
    return true;
  }
  if (
    host.disabledMonths?.some((d) => rangePointsEqual(d, pt, host.granularity))
  ) {
    return true;
  }
  return false;
}
/** Executes _announceRange for WarMonthYearPicker. */
export function _announceRange(
  host: MonthYearPickerHost,
  key: string,
  range: WarMonthYearPickerRangeValue,
): void {
  const startText = formatRangePointLabel(range.start, host.granularity);
  const endText = formatRangePointLabel(range.end, host.granularity);
  const length = computeInclusiveSpanLength(range, host.granularity) ?? 0;
  const template =
    host.announcements?.[key] ??
    (key === 'commit'
      ? `Selected range {start} to {end}, {length} ${host.granularity === 'year' ? 'years' : 'months'}`
      : `Range start {start}`);
  const message = host.formatAnnouncement
    ? host.formatAnnouncement(template, {
        start: startText,
        end: endText,
        length,
      })
    : template
        .replace('{start}', startText)
        .replace('{end}', endText)
        .replace('{length}', String(length));
  if (message && message !== host._lastAnnouncement) {
    host._lastAnnouncement = message;
    host._liveAnnouncement = message;
  }
}
/** Executes _syncRangeInputsFromValue for WarMonthYearPicker. */
export function _syncRangeInputsFromValue(host: MonthYearPickerHost): void {
  const active = host._draftRange ?? getActiveRange(host);
  host._rangeStartInput = formatRangePointInput(
    active?.start ?? null,
    host.granularity,
  );
  host._rangeEndInput = formatRangePointInput(
    active?.end ?? null,
    host.granularity,
  );
  host._rangeStartError = '';
  host._rangeEndError = '';
}
/** Executes getRangeValue for WarMonthYearPicker. */
export function getRangeValue(
  host: MonthYearPickerHost,
): WarMonthYearPickerRangeValue | null {
  return host._draftRange ?? getActiveRange(host);
}
/** Executes isRangeValid for WarMonthYearPicker. */
export function isRangeValid(
  host: MonthYearPickerHost,
  range: WarMonthYearPickerRangeValue,
): boolean {
  return getValidateRangeCandidate(host, range).ok;
}
/** Executes clearRange for WarMonthYearPicker. */
export function closeRange(host: MonthYearPickerHost): void {
  host._draftRange = null;
  host._hoverPoint = null;
  host._rangeInvalid = false;
  if (!_isControlledRange(host)) {
    host._internalRange = null;
  }
  _syncRangeInputsFromValue(host);
  host._emit('war-range-clear', {});
}
