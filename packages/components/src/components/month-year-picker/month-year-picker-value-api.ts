import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerValueInput,
  normalizeValueInput,
  stepPickerValue,
  formatPickerDisplayValue,
  type WarMonthYearPickerMode,
  isPickerMode,
  type WarMonthYearPickerValue,
  type WarMonthYearPickerPeriodRange,
  getPeriodRangeFromValue,
} from './month-year-picker-model.js';
import { mypParseViewDate } from './month-year-picker-nav.js';
import { clampViewToBounds } from './month-year-picker-views.js';

/** Executes selectPeriod for WarMonthYearPicker. */
export function selectPeriod(
  host: MonthYearPickerHost,
  input: WarMonthYearPickerValueInput,
): boolean {
  if (input === null) {
    host.clear();
    return true;
  }
  const res = normalizeValueInput(
    input,
    host._internalMode,
    host._fiscalConfig(),
    host.rangeEndInclusive,
  );
  if (res.warning) console.warn(`[war-month-year-picker] ${res.warning}`);
  if (res.error || !res.value) {
    host._emit('war-invalid-value', {
      raw: input,
      reason: res.error ?? 'Invalid period',
    });
    return false;
  }
  if (res.value.mode !== host._internalMode) {
    return false;
  }
  if (host._isDisabledPeriod(res.value)) {
    return false;
  }
  host._commitSelection(res.value, false);
  return true;
}
/** Executes stepPeriod for WarMonthYearPicker. */
export function stepPeriod(host: MonthYearPickerHost, delta: number): boolean {
  const current = host._activeValue();
  const next = stepPickerValue(
    current,
    delta,
    host._internalMode,
    host._now(),
    host._fiscalConfig(),
    host.rangeEndInclusive,
  );
  if (!next || host._isDisabledPeriod(next)) {
    return false;
  }
  host._commitSelection(next, false);
  return true;
}
/** Executes show for WarMonthYearPicker. */
export function show(host: MonthYearPickerHost): void {
  if (host.disabled || host.open) return;
  if (host.selectionMode === 'single') {
    const val = host._activeValue();
    const parsedInit = host.initialViewDate
      ? mypParseViewDate(
          host.initialViewDate as
            Date | string | { year: number; month?: number },
        )
      : null;
    const todayYr = host._todayDate().getFullYear();
    let targetYear =
      val?.year ?? val?.fiscalYear ?? parsedInit?.year ?? todayYr;
    if (host.openTo === 'today') {
      targetYear = todayYr;
    } else if (host.openTo === 'initialViewDate' && parsedInit) {
      targetYear = parsedInit.year;
    } else if (
      host.openTo === 'value' &&
      (val?.year ?? val?.fiscalYear) !== undefined
    ) {
      targetYear = val?.year ?? val?.fiscalYear ?? todayYr;
    }
    handleReopenBehavior(host, val, parsedInit, targetYear);
    host._decadeStartYear =
      host.decadeStart !== null
        ? host.decadeStart
        : Math.floor(host.viewYear / 100) * 100;
    host._centuryStartYear = Math.floor(host.viewYear / 1000) * 1000;
    host._valueChangedWhileClosed = false;
  }
  host.open = true;
  host._syncFocusToSelected();
  host._emit('war-open', {
    mode: host._internalMode,
    view: host._internalView,
  });
}
/** Handles reopen behavior for show. */
function handleReopenBehavior(host: MonthYearPickerHost, val: WarMonthYearPickerValue | null, parsedInit: { year: number; month: number; } | null, targetYear: number) {
  if (host.reopenBehavior === 'resume' &&
    host._lastClosedView !== null &&
    !host._valueChangedWhileClosed) {
    if (host.view === undefined) {
      host._internalView = clampViewToBounds(
        host._lastClosedView,
        host.deepestView,
        host.topmostView
      );
    }
    if (host._lastClosedYear !== null) {
      host.viewYear = host._lastClosedYear;
    }
  } else {
    const startV = host.view ??
      host.startView ??
      host._defaultViewForMode(host._internalMode);
    if (host.view === undefined) {
      host._internalView = clampViewToBounds(
        startV,
        host.deepestView,
        host.topmostView
      );
    }
    if (val?.year !== undefined ||
      host._valueChangedWhileClosed ||
      host.openTo !== 'auto' ||
      parsedInit !== null) {
      host.viewYear = targetYear;
      if (val?.month !== undefined) {
        host._focusedIndex = Math.max(0, Math.min(11, val.month - 1));
      }
    }
  }
  host._pageStartYear = host._computePageStart(
    host.viewYear,
    host.yearsPerPage
  );
}

/** Executes hide for WarMonthYearPicker. */
export function hide(host: MonthYearPickerHost, reason = 'api'): void {
  if (!host.open) return;
  if (host._availabilityAbort) {
    host._availabilityAbort.abort();
    host._availabilityAbort = null;
    host._availabilityLoading = false;
  }
  host._lastClosedView = host._internalView;
  host._lastClosedYear = host.viewYear;
  if (
    host.selectionMode === 'multiple' &&
    host.commitMode === 'apply' &&
    host._multiDraft !== null &&
    reason !== 'apply'
  ) {
    const discarded = host._multiDraft;
    host._multiDraft = null;
    host._emit('war-cancel', { discarded });
  }
  host.open = false;
  host._emit('war-close', { reason });
}
/** Executes asText for WarMonthYearPicker. */
export function asText(host: MonthYearPickerHost): string[] {
  const val = host._activeValue();
  const text = formatPickerDisplayValue(
    val,
    host.fiscalYearLabelFormatter,
    host._fiscalConfig(),
  );
  return text ? [text] : [];
}
/** Executes getMode for WarMonthYearPicker. */
export function getMode(host: MonthYearPickerHost): WarMonthYearPickerMode {
  return host._internalMode;
}
/** Executes setMode for WarMonthYearPicker. */
export function setMode(
  host: MonthYearPickerHost,
  nextMode: WarMonthYearPickerMode,
): boolean {
  if (!isPickerMode(nextMode)) {
    host._emit('war-mode-rejected', {
      requestedMode: String(nextMode),
      allowedModes: host._getAllowedModes(),
    });
    return false;
  }
  return host._applyModeTransition(nextMode, 'api');
}
/** Executes getValue for WarMonthYearPicker. */
export function getValue(
  host: MonthYearPickerHost,
): WarMonthYearPickerValue | null {
  return host._activeValue();
}
/** Executes getPeriodRange for WarMonthYearPicker. */
export function getPeriodRange(
  host: MonthYearPickerHost,
): WarMonthYearPickerPeriodRange | null {
  const val = host._activeValue();
  if (val) {
    return getPeriodRangeFromValue(val, host.rangeEndInclusive);
  }
  return host._lastEmittedRange;
}
/** Executes clear for WarMonthYearPicker. */
export function clear(host: MonthYearPickerHost): void {
  host._pendingValue = null;
  if (!host._isControlledValue()) {
    host._internalValue = null;
  }
  host._lastEmittedRange = null;
  host._syncInputTextFromValue();
  host._emit('war-value-change', {
    value: null,
    range: null,
    mode: host._internalMode,
  });
}
