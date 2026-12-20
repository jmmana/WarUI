import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerValidationResult,
  mypFormatAvailabilitySummary,
} from './month-year-picker-constraints.js';
import {
  type WarMonthYearPickerMultiValidity,
  computeMultiValidity,
} from './month-year-picker-multi.js';
import { _scheduleNavAnnouncement } from './month-year-picker-nav-announce.js';
import { getActiveMultiList } from './month-year-picker-multi-list.js';
import { getActiveRange } from './month-year-picker-range-state.js';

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
    host._emit('war-validation-error', res);
    _scheduleNavAnnouncement(host, host._invalidMessage);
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
export async function getTriggerAvailabilityLoad(
  host: MonthYearPickerHost,
  year: number,
): Promise<void> {
  if (!host.loadAvailability) return;
  if (host.availabilityCache && host._availabilityData.has(year)) {
    host._availabilityLoading = false;
    host._availabilityError = null;
    return;
  }

  if (host._availabilityAbort) {
    host._availabilityAbort.abort();
  }
  const ctrl = new AbortController();
  host._availabilityAbort = ctrl;
  const seq = ++host._availabilitySeq;
  host._availabilityLoading = true;
  host._availabilityError = null;
  _scheduleNavAnnouncement(host, 'Loading availability');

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
    host._availabilityLoading = false;
    const msg =
      err instanceof Error ? err.message : 'Failed to load availability';
    host._availabilityError = msg;
    host._emit('war-availability-error', { year, error: err, message: msg });
  }
}
/** Computes map for _triggerAvailabilityLoad. */
function computeMap(result: number[] | Record<number, string | boolean>, host: MonthYearPickerHost, year: number) {
  const map = new Map<number, string>();
  if (Array.isArray(result)) {
    for (const m of result) {
      if (Number.isInteger(m) && m >= 1 && m <= 12) {
        map.set(m, 'Unavailable');
      }
    }
  } else if (result && typeof result === 'object') {
    for (const [k, v] of Object.entries(result)) {
      const m = Number(k);
      if (Number.isInteger(m) && m >= 1 && m <= 12 && v) {
        map.set(m, typeof v === 'string' ? v : 'Unavailable');
      }
    }
  }
  host._availabilityData.set(year, map);
  host._availabilityLoading = false;
  host._availabilityError = null;
  _scheduleNavAnnouncement(host, 'Availability loaded');
}

/** Executes _scheduleAvailabilitySummary for WarMonthYearPicker. */
export function getScheduleAvailabilitySummary(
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
    const summary = mypFormatAvailabilitySummary(
      year,
      available,
      12,
      host.localeText,
    );
    _scheduleNavAnnouncement(host, summary);
  }, 0);
}
/** Computes validity for WarMonthYearPicker. */
export function getValidity(
  host: MonthYearPickerHost,
): WarMonthYearPickerMultiValidity {
  const count =
    host.selectionMode === 'multiple'
      ? getActiveMultiList(host).length
      : host.selectionMode === 'range'
        ? getActiveRange(host)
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
