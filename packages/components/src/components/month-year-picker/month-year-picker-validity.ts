import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerValidationResult,
} from './month-year-picker-constraints.js';
import {
  type WarMonthYearPickerMultiValidity,
  computeMultiValidity,
} from './month-year-picker-multi.js';
import { _scheduleNavAnnouncement } from './month-year-picker-nav-announce.js';
import { emitValidationError, formatErrorMessage } from './month-year-picker-notify.js';
import { formatSummary } from './month-year-picker-reasons.js';

/** Executes _isYearDerivedDisabled for WarMonthYearPicker. */
export function _isYearDerivedDisabled(
  host: MonthYearPickerHost,
  year: number,
): boolean {
  if (!host.deriveYearDisabled) return false;
  for (let m = 1; m <= 12; m++) {
    const st = host.getPeriodState({ year, month: m });
    if (!st.disabled && !st.readOnly) return false;
  }
  return true;
}
/** Executes validate for WarMonthYearPicker. */
export function validate(
  host: MonthYearPickerHost,
): WarMonthYearPickerValidationResult {
  const val = host._activeValue();
  if (!val) {
    if (host.required) {
      return {
        valid: false,
        code: 'valueMissing',
        reason: 'Please select a period',
      };
    }
    return { valid: true, code: null, reason: null };
  }
  if (val.year !== undefined && val.month !== undefined) {
    const st = host.getPeriodState({ year: val.year, month: val.month });
    if (st.disabled || st.readOnly) {
      return {
        valid: false,
        code: st.winningCode ?? 'disabled',
        reason: st.winningReason ?? 'Selected period is unavailable',
      };
    }
  }
  return { valid: true, code: null, reason: null };
}
/** Executes checkValidity for WarMonthYearPicker. */
export function checkValidity(host: MonthYearPickerHost): boolean {
  if (host.selectionMode === 'multiple') {
    return host.validity.valid;
  }
  return host.validate().valid;
}
/** Executes reportValidity for WarMonthYearPicker. */
export function emitValidity(host: MonthYearPickerHost): boolean {
  const res = host.validate();
  if (!res.valid) {
    host._validationCode = res.code;
    host._validationReason = res.reason;
    host._inputInvalid = true;
    host._invalidMessage = res.reason ?? 'Invalid value';
    emitValidationError(host, res);
    _scheduleNavAnnouncement(host, formatErrorMessage(host));
    host.shadowRoot?.querySelector<HTMLInputElement>('.myp-input')?.focus();
    return false;
  }
  host._validationCode = null;
  host._validationReason = null;
  host._inputInvalid = false;
  host._invalidMessage = '';
  return true;
}
/** Executes retryAvailability for WarMonthYearPicker. */
export function retryAvailability(host: MonthYearPickerHost): Promise<void> {
  host._availabilityData.delete(host.viewYear);
  return host._triggerAvailabilityLoad(host.viewYear);
}
/** Executes _triggerAvailabilityLoad for WarMonthYearPicker. */
export async function loadYearAvailability(
  host: MonthYearPickerHost,
  year: number,
): Promise<void> {
  if (!host.loadAvailability) return;
  // A request still running is for a year no longer shown.
  host._availabilityAbort?.abort();
  if (host.availabilityCache && host._availabilityData.has(year)) {
    host.loading = false;
    host._availabilityError = null;
    return;
  }

  const ctrl = new AbortController();
  host._availabilityAbort = ctrl;
  const seq = ++host._availabilitySeq;
  host.loading = true;
  host._availabilityError = null;
  _scheduleNavAnnouncement(host, host.localeText?.loadingAvailability ?? 'Loading availability');

  try {
    const result = await host.loadAvailability(year, ctrl.signal);
    if (
      host._destroyed ||
      seq !== host._availabilitySeq ||
      ctrl.signal.aborted
    ) {
      return;
    }
    computeMap(result, host, year);
  } catch (err) {
    if (
      host._destroyed ||
      seq !== host._availabilitySeq ||
      ctrl.signal.aborted
    ) {
      return;
    }
    host.loading = false;
    const msg =
      err instanceof Error ? err.message : 'Failed to load availability';
    host._availabilityError = msg;
    host._emit('war-availability-error', { year, error: err, message: msg });
    host.onAvailabilityError?.({ year, error: err, message: msg });
    _scheduleNavAnnouncement(host, msg);
  }
}
/** Computes map for _triggerAvailabilityLoad. */
function computeMap(result: number[] | Record<number, string | boolean>, host: MonthYearPickerHost, year: number) {
  const map = new Map<number, string>();
  if (Array.isArray(result)) {
    for (const m of result) {
      if (Number.isInteger(m) && m >= 1 && m <= 12) {
        map.set(m, '');
      }
    }
  } else if (result && typeof result === 'object') {
    for (const [k, v] of Object.entries(result)) {
      const m = Number(k);
      if (Number.isInteger(m) && m >= 1 && m <= 12 && v) {
        map.set(m, typeof v === 'string' ? v : '');
      }
    }
  }
  host._availabilityData.set(year, map);
  host.loading = false;
  host._availabilityError = null;
  _scheduleNavAnnouncement(host, host.localeText?.availabilityLoaded ?? 'Availability loaded');
}

const SUMMARY_DELAY_MS = 300;

/** Executes _scheduleAvailabilitySummary for WarMonthYearPicker. */
export function syncAvailabilitySummary(
  host: MonthYearPickerHost,
  year: number,
): void {
  if (!host.announceAvailability) return;
  if (host._availabilityTimer) clearTimeout(host._availabilityTimer);
  host._availabilityTimer = setTimeout(() => {
    host._availabilityTimer = null;
    if (host._destroyed) return;
    let available = 0;
    for (let m = 1; m <= 12; m++) {
      const st = host.getPeriodState({ year, month: m });
      if (!st.disabled && !st.readOnly) available++;
    }
    const summary = formatSummary(host, year, available, 12);
    _scheduleNavAnnouncement(host, summary);
    // Waits out quick paging, so only the year stopped on is read.
  }, SUMMARY_DELAY_MS);
}
/** Computes validity for WarMonthYearPicker. */
export function validity(
  host: MonthYearPickerHost,
): WarMonthYearPickerMultiValidity {
  const count =
    host.selectionMode === 'multiple'
      ? host._activeMultiList().length
      : host.selectionMode === 'range'
        ? host._activeRange()
          ? 1
          : 0
        : host._activeValue()
          ? 1
          : 0;
  return computeMultiValidity(
    count,
    host.required,
    host.minSelections,
    host.maxSelections,
  );
}

/** In single mode, adds the flags of a value that the limits or other constraints block. */
export function getBlockedValidity(
  host: MonthYearPickerHost,
  counts: WarMonthYearPickerMultiValidity,
): WarMonthYearPickerMultiValidity {
  if (host.selectionMode !== 'single') return counts;
  const value = host._activeValue();
  if (value?.year === undefined || value.month === undefined) return counts;
  const { code } = host.validate();
  if (!code) return counts;
  const isUnder = code === 'beforeMin' || code === 'past';
  const isOver = code === 'afterMax' || code === 'future';
  return {
    ...counts,
    valid: false,
    rangeUnderflow: isUnder,
    rangeOverflow: isOver,
    customError: !isUnder && !isOver,
  };
}
