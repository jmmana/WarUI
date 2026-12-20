import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerValue,
  type WarMonthYearPickerMode,
  parseTypedInput,
  createMonthYearValue,
} from './month-year-picker-model.js';
import { formatLocaleMonth } from './month-year-picker-views.js';
import { _scheduleNavAnnouncement } from './month-year-picker-nav-announce.js';
import { _syncInputTextFromValue, _effectiveMinMaxYm } from './month-year-picker-linked-bounds.js';
import { _isDisabledPeriod } from './month-year-picker-constraint-reconcile.js';
import { _getAllowedModes } from './month-year-picker-mode-storage.js';
import { _applyModeTransition, getCommitSelection } from './month-year-picker-view-stepping.js';

/** Clamps a bound violation to the nearest allowed period; returns true when handled. */
function getClampBoundViolation(host: MonthYearPickerHost, raw: string, code: string): boolean {
  const { minYm, maxYm } = _effectiveMinMaxYm(host);
  const bound = code === 'beforeMin' || code === 'past' ? minYm : maxYm;
  if (!bound) return false;
  const boundState = host.getPeriodState(bound);
  if (!boundState.disabled && !boundState.readOnly) {
    const clampedVal = createMonthYearValue(
      bound.year,
      bound.month,
      host.rangeEndInclusive,
    );
    if (clampedVal) {
      computeMName(host, clampedVal, bound);
      return true;
    }
    return false;
  }
  host._validationCode = boundState.winningCode ?? 'blackout';
  host._validationReason =
    boundState.winningReason ?? 'Clamped period is unavailable';
  host._emit('war-validation-error', {
    valid: false,
    code: host._validationCode,
    reason: host._validationReason,
  });
  _markInvalidInput(host, raw, host._validationReason);
  return true;
}

/** Handles a typed period that is disabled or read-only; returns true when handled. */
function handleBlockedPeriod(host: MonthYearPickerHost, raw: string, year: number, month: number): boolean {
  const pState = host.getPeriodState({
    year,
    month,
  });
  if (!(pState.disabled || pState.readOnly)) return false;
  const code = pState.winningCode ?? 'disabled';
  const reason = pState.winningReason ?? 'Selected period is disabled';
  const isBoundViolation =
    code === 'beforeMin' ||
    code === 'afterMax' ||
    code === 'past' ||
    code === 'future';

  if (host.outOfRangeBehavior === 'clamp' && isBoundViolation) {
    if (getClampBoundViolation(host, raw, code)) return true;
  }

  if (host.outOfRangeBehavior === 'reject') {
    _syncInputTextFromValue(host);
    host._emit('war-validation-error', { valid: false, code, reason });
    _scheduleNavAnnouncement(host, reason);
    return true;
  }

  // 'keepInvalid' (default)
  host._validationCode = code;
  host._validationReason = reason;
  host._emit('war-validation-error', { valid: false, code, reason });
  _markInvalidInput(host, raw, reason);
  _scheduleNavAnnouncement(host, reason);
  return true;
}

/** Switches mode for typed input when allowed; returns false after marking the input invalid. */
function getSwitchToTypedMode(
  host: MonthYearPickerHost,
  raw: string,
  detectedMode: WarMonthYearPickerMode | undefined,
  allowed: WarMonthYearPickerMode[],
  parsedMode: WarMonthYearPickerMode,
): boolean {
  if (!host.autoSwitchModeOnInput || !detectedMode) {
    _markInvalidInput(host, 
      raw,
      `Input matches mode "${parsedMode}", expected "${host._internalMode}"`,
    );
    return false;
  }
  if (!allowed.includes(detectedMode)) {
    _markInvalidInput(host, 
      raw,
      `Detected mode "${detectedMode}" is not allowed`,
    );
    return false;
  }
  const switched = _applyModeTransition(host, detectedMode, 'input');
  if (!switched) {
    _markInvalidInput(host, raw, 'Mode change was vetoed');
    return false;
  }
  return true;
}

/** Executes _commitTypedInput for WarMonthYearPicker. */
export function getCommitTypedInput(host: MonthYearPickerHost): void {
  const raw = host._inputText.trim();
  if (!raw) {
    if (host.clearable) {
      host.clear();
    }
    return;
  }

  const { parsed: typedParsed, context, allowed }: { parsed: WarMonthYearPickerValue | null; context: { mode: WarMonthYearPickerMode; allowedModes: WarMonthYearPickerMode[]; viewYear: number; fiscalYearStartMonth: number; fiscalGranularity: import("./month-year-picker-model-fiscal.js").WarMonthYearPickerFiscalGranularity; fiscalYearNaming: import("./month-year-picker-model-fiscal.js").WarMonthYearPickerFiscalYearNaming; rangeEndInclusive: boolean; twoDigitYearPivot: number; }; allowed: WarMonthYearPickerMode[]; } = computeAllowedOfCommitTypedInputEarly(host);
  const { detectedMode, parsed } = computeDetectedMode(host, typedParsed, raw, context);

  if (!parsed) {
    _markInvalidInput(host, raw, 'Unrecognized period format');
    return;
  }

  if (parsed.mode !== host._internalMode) {
    if (!getSwitchToTypedMode(host, raw, detectedMode, allowed, parsed.mode)) return;
  }

  if (parsed.year !== undefined && parsed.month !== undefined) {
    if (handleBlockedPeriod(host, raw, parsed.year, parsed.month)) return;
  }

  if (_isDisabledPeriod(host, parsed)) {
    _markInvalidInput(host, raw, 'Selected period is disabled');
    return;
  }

  host._validationCode = null;
  host._validationReason = null;
  getCommitSelection(host, parsed, false);
}
/** Computes m name for _commitTypedInput. */
function computeMName(host: MonthYearPickerHost, clampedVal: WarMonthYearPickerValue, bound: { year: number; month: number; }) {
  getCommitSelection(host, clampedVal, false);
  const mName = formatLocaleMonth(
    bound.year,
    bound.month,
    host.locale,
    'long'
  );
  _scheduleNavAnnouncement(host, 
    `Adjusted to ${mName} ${bound.year}`
  );
}

/** Computes detected mode for _commitTypedInput. */
function computeDetectedMode(host: MonthYearPickerHost, parsed: WarMonthYearPickerValue | null, raw: string, context: { mode: WarMonthYearPickerMode; allowedModes: WarMonthYearPickerMode[]; viewYear: number; fiscalYearStartMonth: number; fiscalGranularity: import("./month-year-picker-model-fiscal.js").WarMonthYearPickerFiscalGranularity; fiscalYearNaming: import("./month-year-picker-model-fiscal.js").WarMonthYearPickerFiscalYearNaming; rangeEndInclusive: boolean; twoDigitYearPivot: number; }) {
  let detectedMode: WarMonthYearPickerMode | undefined;

  if (host.parseInput) {
    parsed = host.parseInput(raw, context);
    detectedMode = parsed?.mode;
  } else {
    const result = parseTypedInput(raw, context, host.autoSwitchModeOnInput);
    parsed = result.value;
    detectedMode = result.detectedMode;
  }
  return { detectedMode, parsed };
}

/** Computes allowed of commit typed input early for _commitTypedInput. */
function computeAllowedOfCommitTypedInputEarly(host: MonthYearPickerHost) {
  const allowed = _getAllowedModes(host);
  const cfg = host._fiscalConfig();
  const context = {
    mode: host._internalMode,
    allowedModes: allowed,
    viewYear: host.viewYear,
    fiscalYearStartMonth: cfg.fiscalYearStartMonth,
    fiscalGranularity: cfg.fiscalGranularity,
    fiscalYearNaming: cfg.fiscalYearNaming,
    rangeEndInclusive: host.rangeEndInclusive,
    twoDigitYearPivot: host.twoDigitYearPivot,
  };

  const parsed: WarMonthYearPickerValue | null = null;
  return { parsed, context, allowed };
}

/** Executes _markInvalidInput for WarMonthYearPicker. */
export function _markInvalidInput(
  host: MonthYearPickerHost,
  raw: string,
  reason: string,
): void {
  host._inputInvalid = true;
  host._invalidMessage = reason;
  host._emit('war-invalid-input', { raw, reason });
}
/** Executes _handleInputKeyDown for WarMonthYearPicker. */
export function _handleInputKeyDown(
  host: MonthYearPickerHost,
  event: KeyboardEvent,
): void {
  if (event.key === 'Enter') {
    if (host.editable) {
      event.preventDefault();
      getCommitTypedInput(host);
    } else {
      event.preventDefault();
      if (host.open) host.hide('toggle');
      else host.show();
    }
  } else if (event.key === 'Escape' && host.open) {
    event.preventDefault();
    host.hide('escape');
  } else if (event.key === 'ArrowDown' && !host.open) {
    event.preventDefault();
    host.show();
  }
}
