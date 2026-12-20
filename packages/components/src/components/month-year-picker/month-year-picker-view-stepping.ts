import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerMode,
  type WarMonthYearPickerModeSource,
  convertValueToMode,
  type WarMonthYearPickerValue,
  getPeriodRangeFromValue,
} from './month-year-picker-model.js';
import { _syncInputTextFromValue } from './month-year-picker-linked-bounds.js';
import { _resolveConstraintBounds, _isDisabledPeriod } from './month-year-picker-constraint-reconcile.js';
import { _getAllowedModes, getWritePersistedMode, _computePageStart, _defaultViewForMode, _isControlledValue } from './month-year-picker-mode-storage.js';

/** Applies modeSwitchValueStrategy to the current value after a mode change. */
function applyModeSwitchStrategy(host: MonthYearPickerHost, nextMode: WarMonthYearPickerMode): void {
  const curVal = host._activeValue();
  if (host.modeSwitchValueStrategy === 'convert') {
    if (curVal) {
      const converted = convertValueToMode(
        curVal,
        nextMode,
        host.viewYear,
        host._fiscalConfig(),
        host.rangeEndInclusive,
      );
      if (converted && !_isDisabledPeriod(host, converted)) {
        getCommitSelection(host, converted, false);
      } else {
        // Converting to a disabled period clears the value (F24)
        host.clear();
      }
    }
  } else if (host.modeSwitchValueStrategy === 'clear') {
    host._pendingValue = null;
    if (!_isControlledValue(host)) {
      host._internalValue = null;
    }
    host._lastEmittedRange = null;
    _syncInputTextFromValue(host);
    host._emit('war-value-change', {
      value: null,
      range: null,
      mode: nextMode,
    });
  } else if (host.modeSwitchValueStrategy === 'keep-pending') {
    host._pendingValue = curVal;
  }
}

/** Executes _applyModeTransition for WarMonthYearPicker. */
export function _applyModeTransition(
  host: MonthYearPickerHost,
  nextMode: WarMonthYearPickerMode,
  source: WarMonthYearPickerModeSource,
): boolean {
  const allowed = _getAllowedModes(host);
  if (!allowed.includes(nextMode)) {
    host._emit('war-mode-rejected', {
      requestedMode: nextMode,
      allowedModes: allowed,
    });
    return false;
  }

  const previousMode = host._internalMode;
  if (nextMode === previousMode) return true;

  const proceed = host._emit(
    'war-before-mode-change',
    { previousMode, mode: nextMode, source },
    true,
  );
  if (!proceed) return false;

  host._internalMode = nextMode;
  const nextView = _defaultViewForMode(host, nextMode);
  if (host._internalView !== nextView) {
    host._internalView = nextView;
  }
  if (nextMode === 'year') {
    const anchor = host._activeValue()?.year ?? host.viewYear;
    host._pageStartYear = _computePageStart(host, anchor, host.yearsPerPage);
  }

  if (source !== 'prop') {
    getWritePersistedMode(host, nextMode);
  }

  host._emit('war-mode-change', {
    previousMode,
    mode: nextMode,
    source,
  });

  // Apply modeSwitchValueStrategy unless triggered by auto-switch input (which sets the parsed value directly)
  if (source !== 'input') applyModeSwitchStrategy(host, nextMode);

  return true;
}
/** Executes _commitSelection for WarMonthYearPicker. */
export function getCommitSelection(
  host: MonthYearPickerHost,
  nextValue: WarMonthYearPickerValue,
  closeAfter: boolean,
): void {
  host._pendingValue = null;
  if (!_isControlledValue(host)) {
    host._internalValue = nextValue;
  }
  const range = getPeriodRangeFromValue(nextValue, host.rangeEndInclusive);
  host._lastEmittedRange = range;
  const yr = nextValue.year ?? nextValue.fiscalYear;
  if (yr !== undefined) {
    host.viewYear = yr;
  }
  _syncInputTextFromValue(host);
  host._emit('war-value-change', {
    value: nextValue,
    range,
    mode: host._internalMode,
  });
  if (closeAfter && !host.inline) {
    host.hide('select');
  }
}
/** Executes _stepViewYear for WarMonthYearPicker. */
export function getStepViewYear(host: MonthYearPickerHost, delta: number): void {
  const previousViewYear = host.viewYear;
  const nextYear = previousViewYear + delta;
  if (!_canNavigateToYear(host, nextYear)) return;
  host.viewYear = nextYear;
  host._emit('war-view-year-change', {
    viewYear: nextYear,
    previousViewYear,
  });
}
/** Executes _stepYearPage for WarMonthYearPicker. */
export function getStepYearPage(
  host: MonthYearPickerHost,
  deltaPages: number,
): void {
  const perPage = Math.max(1, host.yearsPerPage);
  const nextStart = host._pageStartYear + deltaPages * perPage;
  if (!_canNavigateToYearRange(host, nextStart, nextStart + perPage - 1)) {
    return;
  }
  host._pageStartYear = nextStart;
  host._emit('war-page-change', {
    startYear: nextStart,
    endYear: nextStart + perPage - 1,
    yearsPerPage: perPage,
  });
}
/** Executes _stepDecadePage for WarMonthYearPicker. */
export function _stepDecadePage(
  host: MonthYearPickerHost,
  deltaPages: number,
): void {
  const nextStart = host._decadeStartYear + deltaPages * 100;
  host._decadeStartYear = nextStart;
  host._emit('war-page-change', {
    startYear: nextStart,
    endYear: nextStart + 99,
    yearsPerPage: 100,
  });
}
/** Executes _canNavigateToYear for WarMonthYearPicker. */
export function _canNavigateToYear(
  host: MonthYearPickerHost,
  year: number,
): boolean {
  if (host._internalMode === 'month') return false;
  const { minBounds, maxBounds } = _resolveConstraintBounds(host);
  if (!minBounds && !maxBounds) return true;
  const yearBounds = {
    start: `${String(year).padStart(4, '0')}-01-01`,
    end: `${String(year).padStart(4, '0')}-12-31`,
  };
  if (minBounds && yearBounds.end < minBounds.start) return false;
  if (maxBounds && yearBounds.start > maxBounds.end) return false;
  return true;
}
/** Executes _canNavigateToYearRange for WarMonthYearPicker. */
export function _canNavigateToYearRange(
  host: MonthYearPickerHost,
  startYear: number,
  endYear: number,
): boolean {
  const { minBounds, maxBounds } = _resolveConstraintBounds(host);
  if (!minBounds && !maxBounds) return true;
  const rangeStart = `${String(startYear).padStart(4, '0')}-01-01`;
  const rangeEnd = `${String(endYear).padStart(4, '0')}-12-31`;
  if (minBounds && rangeEnd < minBounds.start) return false;
  if (maxBounds && rangeStart > maxBounds.end) return false;
  return true;
}
