import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerValue,
  type WarMonthYearPickerMode,
  parseTypedInput,
  createMonthYearValue,
} from './month-year-picker-model.js';
import { formatLocaleMonth } from './month-year-picker-views.js';

/** Clamps a bound violation to the nearest allowed period; returns true when handled. */
function clampBoundViolation(host: MonthYearPickerHost, raw: string, code: string): boolean {
  const { minYm, maxYm } = host._effectiveMinMaxYm();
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
  host._markInvalidInput(raw, host._validationReason);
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
    if (clampBoundViolation(host, raw, code)) return true;
  }

  if (host.outOfRangeBehavior === 'reject') {
    host._syncInputTextFromValue();
    host._emit('war-validation-error', { valid: false, code, reason });
    host._scheduleNavAnnouncement(reason);
    return true;
  }

  // 'keepInvalid' (default)
  host._validationCode = code;
  host._validationReason = reason;
  host._emit('war-validation-error', { valid: false, code, reason });
  host._markInvalidInput(raw, reason);
  host._scheduleNavAnnouncement(reason);
  return true;
}

/** Switches mode for typed input when allowed; returns false after marking the input invalid. */
function switchToTypedMode(
  host: MonthYearPickerHost,
  raw: string,
  detectedMode: WarMonthYearPickerMode | undefined,
  allowed: WarMonthYearPickerMode[],
  parsedMode: WarMonthYearPickerMode,
): boolean {
  if (!host.autoSwitchModeOnInput || !detectedMode) {
    host._markInvalidInput(
      raw,
      `Input matches mode "${parsedMode}", expected "${host._internalMode}"`,
    );
    return false;
  }
  if (!allowed.includes(detectedMode)) {
    host._markInvalidInput(
      raw,
      `Detected mode "${detectedMode}" is not allowed`,
    );
    return false;
  }
  const switched = host._applyModeTransition(detectedMode, 'input');
  if (!switched) {
    host._markInvalidInput(raw, 'Mode change was vetoed');
    return false;
  }
  return true;
}

/** Executes _commitTypedInput for WarMonthYearPicker. */
export function _commitTypedInput(host: MonthYearPickerHost): void {
  const raw = host._inputText.trim();
  if (!raw) {
    if (host.clearable) {
      host.clear();
    }
    return;
  }

  let { parsed, context, allowed }: { parsed: WarMonthYearPickerValue | null; context: { mode: WarMonthYearPickerMode; allowedModes: WarMonthYearPickerMode[]; viewYear: number; fiscalYearStartMonth: number; fiscalGranularity: import("./month-year-picker-model-fiscal.js").WarMonthYearPickerFiscalGranularity; fiscalYearNaming: import("./month-year-picker-model-fiscal.js").WarMonthYearPickerFiscalYearNaming; rangeEndInclusive: boolean; twoDigitYearPivot: number; }; allowed: WarMonthYearPickerMode[]; } = computeAllowedOfCommitTypedInputEarly(host);
  let detectedMode: WarMonthYearPickerMode | undefined;
  ({ detectedMode, parsed } = computeDetectedMode(host, parsed, raw, context));

  if (!parsed) {
    host._markInvalidInput(raw, 'Unrecognized period format');
    return;
  }

  if (parsed.mode !== host._internalMode) {
    if (!switchToTypedMode(host, raw, detectedMode, allowed, parsed.mode)) return;
  }

  if (parsed.year !== undefined && parsed.month !== undefined) {
    if (handleBlockedPeriod(host, raw, parsed.year, parsed.month)) return;
  }

  if (host._isDisabledPeriod(parsed)) {
    host._markInvalidInput(raw, 'Selected period is disabled');
    return;
  }

  host._validationCode = null;
  host._validationReason = null;
  host._commitSelection(parsed, false);
}
/** Computes m name for _commitTypedInput. */
function computeMName(host: MonthYearPickerHost, clampedVal: WarMonthYearPickerValue, bound: { year: number; month: number; }) {
  host._commitSelection(clampedVal, false);
  const mName = formatLocaleMonth(
    bound.year,
    bound.month,
    host.locale,
    'long'
  );
  host._scheduleNavAnnouncement(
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
  const allowed = host._getAllowedModes();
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
      host._commitTypedInput();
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
