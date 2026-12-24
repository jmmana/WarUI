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
import { _applyModeTransition, applyPeriodSelection } from './month-year-picker-view-stepping.js';
import { _markInvalidInput } from './month-year-picker-typed-input.js';
import { emitValidationError, formatErrorMessage } from './month-year-picker-notify.js';
import { formatEnglishMonthText } from './month-year-picker-month-names.js';

/** Marks the typed text invalid and, with the grid shown, reads the message once. */
function handleInvalidText(host: MonthYearPickerHost, raw: string, reason: string): void {
  _markInvalidInput(host, raw, reason);
  if (host.open || host.inline) _scheduleNavAnnouncement(host, formatErrorMessage(host));
}

/** Clamps a bound violation to the nearest allowed period; returns true when handled. */
function applyBoundViolation(host: MonthYearPickerHost, raw: string, code: string): boolean {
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
  emitValidationError(host, {
    valid: false,
    code: host._validationCode,
    reason: host._validationReason,
  });
  handleInvalidText(host, raw, host._validationReason);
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
    if (applyBoundViolation(host, raw, code)) return true;
  }

  if (host.outOfRangeBehavior === 'reject') {
    _syncInputTextFromValue(host);
    emitValidationError(host, { valid: false, code, reason });
    _scheduleNavAnnouncement(host, reason);
    return true;
  }

  // 'keepInvalid' (default)
  host._validationCode = code;
  host._validationReason = reason;
  emitValidationError(host, { valid: false, code, reason });
  handleInvalidText(host, raw, reason);
  return true;
}

/** Switches mode for typed input when allowed; returns false after marking the input invalid. */
function applyTypedModeSwitch(
  host: MonthYearPickerHost,
  raw: string,
  detectedMode: WarMonthYearPickerMode | undefined,
  allowed: WarMonthYearPickerMode[],
  parsedMode: WarMonthYearPickerMode,
): boolean {
  if (!host.autoSwitchModeOnInput || !detectedMode) {
    handleInvalidText(host, 
      raw,
      `Input matches mode "${parsedMode}", expected "${host._internalMode}"`,
    );
    return false;
  }
  if (!allowed.includes(detectedMode)) {
    handleInvalidText(host, 
      raw,
      `Detected mode "${detectedMode}" is not allowed`,
    );
    return false;
  }
  const switched = _applyModeTransition(host, detectedMode, 'input');
  if (!switched) {
    handleInvalidText(host, raw, 'Mode change was vetoed');
    return false;
  }
  return true;
}

/** The text typed while availability was loading, checked again when it ends. */
const heldText = new WeakMap<MonthYearPickerHost, string>();

/** Commits or rejects the held text once, unless it was replaced meanwhile. */
export function handleHeldText(host: MonthYearPickerHost): void {
  const text = heldText.get(host);
  heldText.delete(host);
  if (text === undefined || host._inputText !== text) return;
  host._inputInvalid = false;
  host._invalidMessage = '';
  applyTypedInput(host);
}

/** Parses the typed text and selects that period, or marks the input invalid. */
export function applyTypedInput(host: MonthYearPickerHost): void {
  const raw = host._inputText.trim();
  if (!raw) {
    if (host.clearable) {
      host.clear();
    }
    return;
  }
  host._validationCode = null;
  heldText.delete(host);
  if (host.loading) {
    heldText.set(host, host._inputText);
    handleInvalidText(host, raw, host.localeText?.loadingAvailability ?? 'Loading availability');
    return;
  }

  const { parsed: typedParsed, context, allowed }: { parsed: WarMonthYearPickerValue | null; context: { mode: WarMonthYearPickerMode; allowedModes: WarMonthYearPickerMode[]; viewYear: number; fiscalYearStartMonth: number; fiscalGranularity: import("./month-year-picker-model-fiscal.js").WarMonthYearPickerFiscalGranularity; fiscalYearNaming: import("./month-year-picker-model-fiscal.js").WarMonthYearPickerFiscalYearNaming; rangeEndInclusive: boolean; twoDigitYearPivot: number; }; allowed: WarMonthYearPickerMode[]; } = computeAllowedOfCommitTypedInputEarly(host);
  const { detectedMode, parsed } = computeDetectedMode(host, typedParsed, raw, context);

  if (!parsed) {
    handleInvalidText(host, raw, 'Unrecognized period format');
    return;
  }

  if (parsed.mode !== host._internalMode) {
    if (!applyTypedModeSwitch(host, raw, detectedMode, allowed, parsed.mode)) return;
  }

  if (parsed.year !== undefined && parsed.month !== undefined) {
    if (handleBlockedPeriod(host, raw, parsed.year, parsed.month)) return;
  }

  if (_isDisabledPeriod(host, parsed)) {
    handleInvalidText(host, raw, 'Selected period is disabled');
    return;
  }

  host._validationCode = null;
  host._validationReason = null;
  applyPeriodSelection(host, parsed, false);
}
/** Computes m name for _commitTypedInput. */
function computeMName(host: MonthYearPickerHost, clampedVal: WarMonthYearPickerValue, bound: { year: number; month: number; }) {
  applyPeriodSelection(host, clampedVal, false);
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
    const result = parseTypedInput(formatEnglishMonthText(raw, host.locale), context, host.autoSwitchModeOnInput);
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
