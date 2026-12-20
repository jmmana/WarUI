import { _emit } from './month-year-picker-linked-bounds.js';
import { getMonthYearPickerHost } from './month-year-picker-host.js';
import type { WarMonthYearPickerPeriodState, WarMonthYearPickerValidationResult } from './month-year-picker-constraints.js';
import { getPeriodState } from './month-year-picker-period-state.js';
import { validate, checkValidity, emitValidity, retryAvailability, getTriggerAvailabilityLoad } from './month-year-picker-validity.js';
import { MonthYearPickerLifecycleBase } from './month-year-picker-base-lifecycle.js';

/** Holds the emitting, linked bounds, blackout, validation and availability handling of the month-year picker. */
export abstract class MonthYearPickerConstraintsBase extends MonthYearPickerLifecycleBase {
  protected _emit<T>(name: string, detail: T, cancelable = false): boolean {
    return _emit<T>(getMonthYearPickerHost(this), name, detail, cancelable);
  }

  /** Evaluates all constraints for a period and returns its deterministic state and reasons (A06-F25). */
  getPeriodState(
    period: string | { year: number; month?: number },
  ): WarMonthYearPickerPeriodState {
    return getPeriodState(getMonthYearPickerHost(this), period);
  }

  /** Validates the current value against required and all constraints (A06-F18/F22). */
  validate(): WarMonthYearPickerValidationResult {
    return validate(getMonthYearPickerHost(this));
  }

  /** HTML form constraint validation check (A06-F22). */
  checkValidity(): boolean {
    return checkValidity(getMonthYearPickerHost(this));
  }

  /** Reports validation errors, focusing the input field when invalid (A06-F22). */
  reportValidity(): boolean {
    return emitValidity(getMonthYearPickerHost(this));
  }

  /** Retries the asynchronous availability loader for the current year (A06-F21). */
  retryAvailability(): Promise<void> {
    return retryAvailability(getMonthYearPickerHost(this));
  }

  protected async _triggerAvailabilityLoad(year: number): Promise<void> {
    return getTriggerAvailabilityLoad(getMonthYearPickerHost(this), year);
  }
}
