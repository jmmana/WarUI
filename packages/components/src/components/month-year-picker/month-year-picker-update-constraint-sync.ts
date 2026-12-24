import type { MonthYearPickerHost } from './month-year-picker-host.js';
import type { PropertyValues } from 'lit';
import { mypParseYm } from './month-year-picker-constraints.js';
import { syncAvailabilitySummary } from './month-year-picker-validity.js';
import { syncBlockedSnapshot, syncConstraints } from './month-year-picker-constraint-reconcile.js';
import { _effectiveMinMaxYm } from './month-year-picker-linked-bounds.js';
import { emitValidationError } from './month-year-picker-notify.js';

/** Reconciles the constraint, validation and open state after a property change. */
export function syncConstraintProperties(
  host: MonthYearPickerHost,
  changed: PropertyValues,
  isOpened = false,
): void {
  const constraintPropChanged =
    changed.has('min') ||
    changed.has('max') ||
    changed.has('minDate') ||
    changed.has('maxDate') ||
    changed.has('minPeriod') ||
    changed.has('maxPeriod') ||
    changed.has('disablePast') ||
    changed.has('disableFuture') ||
    changed.has('referenceDate') ||
    changed.has('timeZone') ||
    changed.has('blackoutPeriods') ||
    changed.has('blackoutRules') ||
    changed.has('readOnlyPeriods') ||
    changed.has('isMonthDisabled') ||
    changed.has('isYearDisabled') ||
    changed.has('isMonthReadOnly') ||
    changed.has('linkedMin') ||
    changed.has('linkedMax') ||
    changed.has('constraintKey') ||
    changed.has('constraintContext');

  const isSpoken = handleConstraintPropChanged(constraintPropChanged, changed, host, isOpened);

  if (
    host.announceAvailability &&
    !isSpoken &&
    (constraintPropChanged ||
      changed.has('viewYear') ||
      changed.has('announceAvailability') ||
      isOpened)
  ) {
    syncAvailabilitySummary(host, host.viewYear);
  }
}

/** Moves a shown year that the limits left fully out of range to the nearest one inside. */
function applyViewBounds(host: MonthYearPickerHost): void {
  const { minYm, maxYm, inverted } = _effectiveMinMaxYm(host);
  if (inverted) return;
  if (minYm && host.viewYear < minYm.year) host.viewYear = minYm.year;
  else if (maxYm && host.viewYear > maxYm.year) host.viewYear = maxYm.year;
}

/** Handles constraint prop changed for syncConstraintProperties. */
function handleConstraintPropChanged(constraintPropChanged: boolean, changed: PropertyValues, host: MonthYearPickerHost, isOpened: boolean): boolean {
  let isSpoken = false;
  if (constraintPropChanged) {
    if (changed.has('min') && host.min && !mypParseYm(host.min)) {
      console.warn(
        `[war-month-year-picker] Invalid min string "${host.min}"; ignoring.`
      );
    }
    if (changed.has('max') && host.max && !mypParseYm(host.max)) {
      console.warn(
        `[war-month-year-picker] Invalid max string "${host.max}"; ignoring.`
      );
    }
    applyViewBounds(host);
    isSpoken = syncConstraints(host, 
      changed.has('linkedMin') || changed.has('linkedMax'),
      changed.has('constraintKey') || changed.has('constraintContext')
    );
  }

  if (changed.has('value') && host._internalValue) {
    const check = host.validate();
    if (!check.valid) {
      host._validationCode = check.code;
      host._validationReason = check.reason;
      host._inputInvalid = true;
      host._invalidMessage = check.reason ?? 'Invalid value';
      emitValidationError(host, check);
    } else {
      host._validationCode = null;
      host._validationReason = null;
    }
  }

  if (host.loadAvailability &&
    (changed.has('viewYear') ||
      changed.has('loadAvailability') ||
      isOpened)) {
    void host._triggerAvailabilityLoad(host.viewYear);
  }
  if (!constraintPropChanged && (changed.has('viewYear') || isOpened)) syncBlockedSnapshot(host);
  return isSpoken;
}
