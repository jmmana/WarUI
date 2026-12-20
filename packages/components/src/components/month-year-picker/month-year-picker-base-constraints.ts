import { _emit, _syncInputTextFromValue, _resolveLinkedBound } from './month-year-picker-linked-bounds.js';
import { getMonthYearPickerHost } from './month-year-picker-host.js';
import type {
  WarMonthYearPickerLinkedField,
  CompiledBlackouts,
  WarMonthYearPickerPeriodState,
  WarMonthYearPickerValidationResult,
} from './month-year-picker-constraints.js';
import { _effectiveMinMaxYm, _getCompiledBlackouts, _evalYearCallback } from './month-year-picker-linked-bounds.js';
import { getPeriodState } from './month-year-picker-period-state.js';
import { _isYearDerivedDisabled, validate, checkValidity, reportValidity, retryAvailability, _triggerAvailabilityLoad, _scheduleAvailabilitySummary } from './month-year-picker-validity.js';
import { _reconcileConstraints, _resolveConstraintBounds, _isDisabledPeriod } from './month-year-picker-constraint-reconcile.js';
import type { WarMonthYearPickerValue } from './month-year-picker-model.js';
import { MonthYearPickerLifecycleBase } from './month-year-picker-base-lifecycle.js';

/** Holds the emitting, linked bounds, blackout, validation and availability handling of the month-year picker. */
export abstract class MonthYearPickerConstraintsBase extends MonthYearPickerLifecycleBase {
  protected _emit<T>(name: string, detail: T, cancelable = false): boolean {
    return _emit<T>(getMonthYearPickerHost(this), name, detail, cancelable);
  }

  protected _syncInputTextFromValue(): void {
    _syncInputTextFromValue(getMonthYearPickerHost(this));
  }

  protected _resolveLinkedBound(
    linked: WarMonthYearPickerLinkedField | string | null | undefined,
  ): { ym: { year: number; month: number } | null; label: string | null } {
    return _resolveLinkedBound(getMonthYearPickerHost(this), linked);
  }

  protected _effectiveMinMaxYm(): {
    minYm: { year: number; month: number } | null;
    maxYm: { year: number; month: number } | null;
    minSource: 'min' | 'past' | 'linked' | null;
    maxSource: 'max' | 'future' | 'linked' | null;
    linkedMinLabel: string | null;
    linkedMaxLabel: string | null;
    inverted: boolean;
  } {
    return _effectiveMinMaxYm(getMonthYearPickerHost(this));
  }

  protected _getCompiledBlackouts(): CompiledBlackouts {
    return _getCompiledBlackouts(getMonthYearPickerHost(this));
  }

  protected _evalYearCallback(year: number): {
    disabled: boolean;
    reason?: string;
  } {
    return _evalYearCallback(getMonthYearPickerHost(this), year);
  }

  /** Evaluates all constraints for a period and returns its deterministic state and reasons (A06-F25). */
  getPeriodState(
    period: string | { year: number; month?: number },
  ): WarMonthYearPickerPeriodState {
    return getPeriodState(getMonthYearPickerHost(this), period);
  }

  protected _isYearDerivedDisabled(year: number): boolean {
    return _isYearDerivedDisabled(getMonthYearPickerHost(this), year);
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
    return reportValidity(getMonthYearPickerHost(this));
  }

  /** Retries the asynchronous availability loader for the current year (A06-F21). */
  retryAvailability(): Promise<void> {
    return retryAvailability(getMonthYearPickerHost(this));
  }

  protected async _triggerAvailabilityLoad(year: number): Promise<void> {
    return _triggerAvailabilityLoad(getMonthYearPickerHost(this), year);
  }

  protected _scheduleAvailabilitySummary(year: number): void {
    _scheduleAvailabilitySummary(getMonthYearPickerHost(this), year);
  }

  protected _reconcileConstraints(
    fromDependency: boolean,
    fromContext: boolean,
  ): void {
    _reconcileConstraints(
      getMonthYearPickerHost(this),
      fromDependency,
      fromContext,
    );
  }

  protected _resolveConstraintBounds(): {
    minBounds: { start: string; end: string } | null;
    maxBounds: { start: string; end: string } | null;
  } {
    return _resolveConstraintBounds(getMonthYearPickerHost(this));
  }

  protected _isDisabledPeriod(candidate: WarMonthYearPickerValue): boolean {
    return _isDisabledPeriod(getMonthYearPickerHost(this), candidate);
  }
}
