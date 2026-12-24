import type { MonthYearPickerHost } from './month-year-picker-host.js';
import { mypFormatYearMonth } from './month-year-picker-nav.js';
import {
  createMonthYearValue,
  getInclusiveBounds,
  type WarMonthYearPickerValue,
  isPeriodOutsideBounds,
} from './month-year-picker-model.js';
import type { WarMonthYearPickerValidationResult } from './month-year-picker-constraints-types.js';
import { _scheduleNavAnnouncement } from './month-year-picker-nav-announce.js';
import { _effectiveMinMaxYm, resolveYearCallback } from './month-year-picker-linked-bounds.js';
import { _isYearDerivedDisabled } from './month-year-picker-validity.js';
import { applyPeriodSelection } from './month-year-picker-view-stepping.js';
import { emitValidationError } from './month-year-picker-notify.js';
import { formatLocaleMonth } from './month-year-picker-views.js';

/** Executes _reconcileConstraints for WarMonthYearPicker. */
export function syncConstraints(
  host: MonthYearPickerHost,
  fromDependency: boolean,
  fromContext: boolean,
): boolean {
  // Compute affected periods diff in current year
  const val = computeCurrentDisabled(host, fromContext);
  if (!val || val.year === undefined || val.month === undefined) return false;
  const check = host.validate();
  if (check.valid) {
    host._validationCode = null;
    host._validationReason = null;
    host._inputInvalid = false;
    host._invalidMessage = '';
    return false;
  }

  if (fromDependency) {
    emitWarDependencyInvalidate(host, val, check);
    if (host.dependencyPolicy === 'clear') {
      host.clear();
      _scheduleNavAnnouncement(host, 
        'Selected period cleared due to dependency change',
      );
      return true;
    }
    if (host.dependencyPolicy === 'shift') {
      const { minYm, maxYm } = _effectiveMinMaxYm(host);
      const target = check.code === 'beforeMin' ? minYm : maxYm;
      if (target) {
        const shifted = computeShifted(target, host);
        if (shifted) {
          applyPeriodSelection(host, shifted, false);
          _scheduleNavAnnouncement(host, `Adjusted to ${shifted.key}`);
          return true;
        }
      }
    }
  } else if (host.reconcilePolicy === 'clear') {
    host.clear();
    _scheduleNavAnnouncement(host, 
      'Availability changed; selected period was cleared',
    );
    return true;
  }

  applyValidationCode(host, check, val);
  return true;
}
/** Computes shifted for _reconcileConstraints. */
function computeShifted(target: { year: number; month: number; }, host: MonthYearPickerHost) {
  return createMonthYearValue(
    target.year,
    target.month,
    host.rangeEndInclusive
  );
}

/** Emits war dependency invalidate for _reconcileConstraints. */
function emitWarDependencyInvalidate(host: MonthYearPickerHost, val: WarMonthYearPickerValue, check: WarMonthYearPickerValidationResult) {
  host._emit('war-dependency-invalidate', {
    value: val.key,
    policy: host.dependencyPolicy,
    code: check.code,
    reason: check.reason,
  });
}

/** Applies validation code for _reconcileConstraints. */
function applyValidationCode(host: MonthYearPickerHost, check: WarMonthYearPickerValidationResult, val: WarMonthYearPickerValue) {
  host._validationCode = check.code;
  host._validationReason = check.reason;
  host._inputInvalid = true;
  host._invalidMessage = check.reason ?? 'Selected period is unavailable';
  emitValidationError(host, check);
  if (host.open || host.inline) {
    const period =
      val.mode === 'month-year' && val.year !== undefined && val.month !== undefined
        ? `${formatLocaleMonth(val.year, val.month, host.locale, 'long')} ${val.year}`
        : val.key;
    const template =
      host.localeText?.selectedUnavailable ??
      'Availability changed; selected period {period} is now unavailable';
    _scheduleNavAnnouncement(host, template.replace('{period}', period));
  }
}

/** Reads which months of the shown year are disabled or read-only. */
function createBlockedSet(host: MonthYearPickerHost): Set<string> {
  const blocked = new Set<string>();
  for (let month = 1; month <= 12; month++) {
    const state = host.getPeriodState({ year: host.viewYear, month });
    if (state.disabled || state.readOnly) {
      blocked.add(mypFormatYearMonth(host.viewYear, month));
    }
  }
  return blocked;
}

/** Remembers the blocked months, so that the next constraint change reports only its own. */
export function syncBlockedSnapshot(host: MonthYearPickerHost): void {
  host._prevDisabledSnapshot = createBlockedSet(host);
  host._snapshotYear = host.viewYear;
}

/** Computes current disabled for _reconcileConstraints. */
function computeCurrentDisabled(host: MonthYearPickerHost, fromContext: boolean) {
  const before = host._snapshotYear === host.viewYear ? host._prevDisabledSnapshot : null;
  syncBlockedSnapshot(host);
  const now = host._prevDisabledSnapshot;
  const added = [...now].filter((key) => !before?.has(key));
  const removed = [...(before ?? [])].filter((key) => !now.has(key));
  if (added.length > 0 || removed.length > 0) {
    host._emit('war-constraints-change', { added, removed });
    host.onConstraintsChange?.({ added, removed });
  }

  if (fromContext && host.open) {
    _scheduleNavAnnouncement(host, 'Available months updated');
  }

  // Reconcile current value if invalidated
  const val = host._activeValue();
  return val;
}

/** Executes _resolveConstraintBounds for WarMonthYearPicker. */
export function _resolveConstraintBounds(host: MonthYearPickerHost): {
  minBounds: { start: string; end: string } | null;
  maxBounds: { start: string; end: string } | null;
} {
  const { minYm, maxYm, inverted } = _effectiveMinMaxYm(host);
  const minBounds = minYm
    ? getInclusiveBounds(createMonthYearValue(minYm.year, minYm.month, true))
    : null;
  const maxBounds = maxYm
    ? getInclusiveBounds(createMonthYearValue(maxYm.year, maxYm.month, true))
    : null;

  if (
    host._internalMode === 'month' &&
    (minBounds || maxBounds) &&
    !host._warnedMonthOnlyLimits
  ) {
    host._warnedMonthOnlyLimits = true;
    console.warn(
      '[war-month-year-picker] Year-specific minPeriod/maxPeriod limits are ignored in month-only mode.',
    );
  }

  if (inverted && !host._warnedMinMaxInverted) {
    host._warnedMinMaxInverted = true;
    console.error(
      '[war-month-year-picker] minPeriod is later than maxPeriod; all periods are disabled.',
    );
  }

  return { minBounds, maxBounds };
}
/** Executes _isDisabledPeriod for WarMonthYearPicker. */
export function _isDisabledPeriod(
  host: MonthYearPickerHost,
  candidate: WarMonthYearPickerValue,
): boolean {
  if (candidate.year !== undefined && candidate.month !== undefined) {
    return host.getPeriodState({
      year: candidate.year,
      month: candidate.month,
    }).disabled;
  }
  if (candidate.year !== undefined) {
    if (resolveYearCallback(host, candidate.year).disabled) return true;
    if (_isYearDerivedDisabled(host, candidate.year)) return true;
  }
  if (host.disabledPeriods?.includes(candidate.key)) {
    return true;
  }
  if (host.isDateDisabled && candidate.year !== undefined) {
    let allDisabled = true;
    for (let m = 1; m <= 12; m++) {
      if (!host.isDateDisabled(candidate.year, m)) {
        allDisabled = false;
        break;
      }
    }
    if (allDisabled) return true;
  }
  const { minBounds, maxBounds } = _resolveConstraintBounds(host);
  if (
    isPeriodOutsideBounds(
      candidate,
      minBounds,
      maxBounds,
      host.partialPeriodPolicy,
    )
  ) {
    return true;
  }
  if (host.isPeriodDisabled && host.isPeriodDisabled(candidate)) {
    return true;
  }
  return false;
}
