import { isJustOpened } from './month-year-picker-open-change.js';
import type { MonthYearPickerHost } from './month-year-picker-host.js';
import type { PropertyValues } from 'lit';
import { mypParseYm } from './month-year-picker-constraints.js';
import { syncAvailabilitySummary } from './month-year-picker-validity.js';
import { syncConstraints } from './month-year-picker-constraint-reconcile.js';

/** Reconciles the constraint, validation and open state after a property change. */
export function syncConstraintProperties(
  host: MonthYearPickerHost,
  changed: PropertyValues,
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

  handleConstraintPropChanged(constraintPropChanged, changed, host);

  if (
    host.announceAvailability &&
    (changed.has('viewYear') ||
      changed.has('announceAvailability') ||
      isJustOpened(changed, host))
  ) {
    syncAvailabilitySummary(host, host.viewYear);
  }
}

/** Handles constraint prop changed for syncConstraintProperties. */
function handleConstraintPropChanged(constraintPropChanged: boolean, changed: PropertyValues, host: MonthYearPickerHost) {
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
    syncConstraints(host, 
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
      host._emit('war-validation-error', check);
    } else {
      host._validationCode = null;
      host._validationReason = null;
    }
  }

  if (host.loadAvailability &&
    (changed.has('viewYear') ||
      changed.has('loadAvailability') ||
      isJustOpened(changed, host))) {
    void host._triggerAvailabilityLoad(host.viewYear);
  }
}
