import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  type WarMonthYearPickerPeriodState,
  mypParseYm,
  type WarMonthYearPickerConstraintReason,
  mypYmToIndex,
  mypMatchBlackout,
  type WarMonthYearPickerConstraintCallbackContext,
  type WarMonthYearPickerCellState,
  type WarMonthYearPickerLocaleText,
} from './month-year-picker-constraints.js';
import { resolveCellState } from './month-year-picker-cell-state.js';
import { mypFormatYearMonth } from './month-year-picker-nav.js';
import { formatBlockedReason, formatLinkedReason, isRepeatableResult, getReasonOrder } from './month-year-picker-reasons.js';
import { _effectiveMinMaxYm, _getCompiledBlackouts, resolveYearCallback } from './month-year-picker-linked-bounds.js';

/** Executes getPeriodState for WarMonthYearPicker. */
export function getPeriodState(
  host: MonthYearPickerHost,
  period: string | { year: number; month?: number },
): WarMonthYearPickerPeriodState {
  const parsed =
    typeof period === 'string'
      ? mypParseYm(period)
      : { year: period.year, month: period.month ?? 1 };
  if (!parsed) {
    return {
      disabled: false,
      readOnly: false,
      state: 'available',
      reasons: [],
      winningReason: null,
      winningCode: null,
    };
  }

  const { year, month } = parsed;
  const key = mypFormatYearMonth(year, month);
  const reasons: WarMonthYearPickerConstraintReason[] = [];
  const bounds = _effectiveMinMaxYm(host);
  const lt = host.localeText;

  let disabled = false;
  let readOnly = false;
  let isOutOfRange = false;
  let isBlackout = false;

  const indexed = computeIdx(bounds, disabled, isOutOfRange, reasons, year, month, lt, host);
  const idx = indexed.idx;
  ({ disabled, isOutOfRange } = indexed);

  let inRoList;
  ({ inRoList, disabled, isOutOfRange } = computeInRoList(bounds, idx, disabled, isOutOfRange, reasons, lt, host));
  ({ inRoList, disabled, isBlackout } = computeYearCb(host, year, disabled, reasons, month, lt, isBlackout, isOutOfRange, bounds, key));
  let state: WarMonthYearPickerCellState | undefined;
  ({ state, readOnly } = computeRoReason(host, bounds, year, month, inRoList, readOnly, disabled, reasons, lt));
  state = resolveCellState(state, disabled, readOnly, isBlackout, isOutOfRange);

  return {
    disabled,
    readOnly,
    state,
    reasons,
    winningReason: reasons[0]?.text ?? null,
    winningCode: reasons[0]?.code ?? null,
  };
}

/** Computes in ro list for getPeriodState. */
function computeInRoList(bounds: { minYm: { year: number; month: number; } | null; maxYm: { year: number; month: number; } | null; minSource: "min" | "past" | "linked" | null; maxSource: "max" | "future" | "linked" | null; linkedMinLabel: string | null; linkedMaxLabel: string | null; inverted: boolean; }, idx: number, disabled: boolean, isOutOfRange: boolean, reasons: WarMonthYearPickerConstraintReason[], lt: WarMonthYearPickerLocaleText | null, host: MonthYearPickerHost) {
  if (bounds.maxYm &&
    idx > mypYmToIndex(bounds.maxYm.year, bounds.maxYm.month)) {
    disabled = true;
    isOutOfRange = true;
    if (bounds.maxSource === 'future') {
      reasons.push({
        source: 'pastFuture',
        code: 'future',
        text: lt?.disabledFuture ?? 'Unavailable, future period',
      });
    } else if (bounds.maxSource === 'linked' && bounds.linkedMaxLabel) {
      reasons.push({
        source: 'minMax',
        code: 'afterMax',
        text: formatLinkedReason(host, 'after', bounds.linkedMaxLabel, bounds.maxYm),
      });
    } else {
      reasons.push({
        source: 'minMax',
        code: 'afterMax',
        text: lt?.afterMax ?? lt?.outOfRange ?? 'After latest allowed period',
      });
    }
  }

  // Year-level callback
  let inRoList;
  return { inRoList, disabled, isOutOfRange };
}

/** Computes ro reason for getPeriodState. */
function computeRoReason(host: MonthYearPickerHost, bounds: { minYm: { year: number; month: number; } | null; maxYm: { year: number; month: number; } | null; minSource: "min" | "past" | "linked" | null; maxSource: "max" | "future" | "linked" | null; linkedMinLabel: string | null; linkedMaxLabel: string | null; inverted: boolean; }, year: number, month: number, inRoList: boolean, readOnly: boolean, disabled: boolean, reasons: WarMonthYearPickerConstraintReason[], lt: WarMonthYearPickerLocaleText | null) {
  let roReason: string | undefined;
  let cbRo = false;
  if (host.isMonthReadOnly) {
    const ctx: WarMonthYearPickerConstraintCallbackContext = {
      view: host._internalView,
      min: bounds.minYm
        ? mypFormatYearMonth(bounds.minYm.year, bounds.minYm.month)
        : null,
      max: bounds.maxYm
        ? mypFormatYearMonth(bounds.maxYm.year, bounds.maxYm.month)
        : null,
      constraintContext: host.constraintContext,
    };
    try {
      const res = host.isMonthReadOnly({ year, month }, ctx);
      if (typeof res === 'boolean') cbRo = res;
      else if (res?.readOnly) {
        cbRo = true;
        roReason = res.reason;
      }
    } catch (err) {
      console.error(
        '[war-month-year-picker] isMonthReadOnly threw an error:',
        err
      );
    }
  }
  if (inRoList || cbRo) {
    readOnly = !disabled;
    reasons.push({
      source: 'readOnly',
      code: 'readOnly',
      text: roReason ?? lt?.readOnly ?? 'Read-only period',
    });
  }

  // Sort reasons by precedence; a disabled period never leads with read-only.
  const precedence = getReasonOrder(host);
  const rank = (source: WarMonthYearPickerConstraintReason['source']): number =>
    disabled && source === 'readOnly' ? precedence.length : precedence.indexOf(source);
  reasons.sort((a, b) => rank(a.source) - rank(b.source));

  const state: WarMonthYearPickerCellState = 'available';
  return { state, readOnly };
}

/** Computes year cb for getPeriodState. */
function computeYearCb(host: MonthYearPickerHost, year: number, disabled: boolean, reasons: WarMonthYearPickerConstraintReason[], month: number, lt: WarMonthYearPickerLocaleText | null, isBlackout: boolean, isOutOfRange: boolean, bounds: { minYm: { year: number; month: number; } | null; maxYm: { year: number; month: number; } | null; minSource: "min" | "past" | "linked" | null; maxSource: "max" | "future" | "linked" | null; linkedMinLabel: string | null; linkedMaxLabel: string | null; inverted: boolean; }, key: string) {
  const yearCb = resolveYearCallback(host, year);
  if (yearCb.disabled) {
    disabled = true;
    reasons.push({
      source: 'yearDisabled',
      code: 'yearDisabled',
      text: yearCb.reason ?? (lt?.yearDisabled ?? 'Year {year} is unavailable').replace('{year}', String(year)),
    });
  }

  // Blackout periods & rules
  const blackoutLabel = mypMatchBlackout(
    year,
    month,
    _getCompiledBlackouts(host),
    host.blackoutRules,
    lt?.blackout ?? 'Blackout period'
  );
  if (blackoutLabel !== null) {
    disabled = true;
    isBlackout = true;
    reasons.push({
      source: 'blackout',
      code: 'blackout',
      text: blackoutLabel,
    });
  }

  // Async availability map
  const asyncMap = host._availabilityData.get(year);
  if (asyncMap?.has(month)) {
    disabled = true;
    reasons.push({
      source: 'callback',
      code: 'disabled',
      text: asyncMap.get(month) || formatBlockedReason(host, year, month),
    });
  }

  // Month-level callback (short-circuit when already disabled by min/max or disabled year)
  disabled = handleIsOutOf(isOutOfRange, yearCb, host, bounds, year, month, disabled, reasons, key);

  // Read-only periods / callback (disabled always outranks read-only)
  const inRoList = host.readOnlyPeriods?.includes(key) ?? false;
  return { inRoList, disabled, isBlackout };
}

/** Handles is out of for getPeriodState. */
function handleIsOutOf(isOutOfRange: boolean, yearCb: { disabled: boolean; reason?: string; }, host: MonthYearPickerHost, bounds: { minYm: { year: number; month: number; } | null; maxYm: { year: number; month: number; } | null; minSource: "min" | "past" | "linked" | null; maxSource: "max" | "future" | "linked" | null; linkedMinLabel: string | null; linkedMaxLabel: string | null; inverted: boolean; }, year: number, month: number, disabled: boolean, reasons: WarMonthYearPickerConstraintReason[], key: string) {
  if (!isOutOfRange && !yearCb.disabled && host.isMonthDisabled) {
    const ctx: WarMonthYearPickerConstraintCallbackContext = {
      view: host._internalView,
      min: bounds.minYm
        ? mypFormatYearMonth(bounds.minYm.year, bounds.minYm.month)
        : null,
      max: bounds.maxYm
        ? mypFormatYearMonth(bounds.maxYm.year, bounds.maxYm.month)
        : null,
      constraintContext: host.constraintContext,
    };
    try {
      const res = host.isMonthDisabled({ year, month }, ctx);
      const cbDisabled = typeof res === 'boolean' ? res : Boolean(res?.disabled);
      isRepeatableResult(host, ctx, key, cbDisabled);
      if (cbDisabled) {
        disabled = true;
        reasons.push({
          source: 'callback',
          code: 'disabled',
          text: typeof res === 'object' && res?.reason ? res.reason : formatBlockedReason(host, year, month),
        });
      }
    } catch (err) {
      console.error(
        '[war-month-year-picker] isMonthDisabled threw an error:',
        err
      );
    }
  }

  // Legacy disabledPeriods / isDateDisabled
  if (host.disabledPeriods?.includes(key) ||
    host.isDateDisabled?.(year, month)) {
    disabled = true;
    reasons.push({
      source: 'callback',
      code: 'disabled',
      text: formatBlockedReason(host, year, month),
    });
  }
  return disabled;
}

/** Computes idx for getPeriodState. */
function computeIdx(bounds: { minYm: { year: number; month: number; } | null; maxYm: { year: number; month: number; } | null; minSource: "min" | "past" | "linked" | null; maxSource: "max" | "future" | "linked" | null; linkedMinLabel: string | null; linkedMaxLabel: string | null; inverted: boolean; }, disabled: boolean, isOutOfRange: boolean, reasons: WarMonthYearPickerConstraintReason[], year: number, month: number, lt: WarMonthYearPickerLocaleText | null, host: MonthYearPickerHost) {
  if (bounds.inverted) {
    disabled = true;
    isOutOfRange = true;
    reasons.push({
      source: 'invalidConfig',
      code: 'invalidConfig',
      text: lt?.invalidConfig ?? 'Invalid min/max configuration',
    });
  }

  const idx = mypYmToIndex(year, month);
  if (bounds.minYm &&
    idx < mypYmToIndex(bounds.minYm.year, bounds.minYm.month)) {
    disabled = true;
    isOutOfRange = true;
    if (bounds.minSource === 'past') {
      reasons.push({
        source: 'pastFuture',
        code: 'past',
        text: lt?.disabledPast ?? 'Unavailable, past period',
      });
    } else if (bounds.minSource === 'linked' && bounds.linkedMinLabel) {
      reasons.push({
        source: 'minMax',
        code: 'beforeMin',
        text: formatLinkedReason(host, 'before', bounds.linkedMinLabel, bounds.minYm),
      });
    } else {
      reasons.push({
        source: 'minMax',
        code: 'beforeMin',
        text: lt?.beforeMin ?? lt?.outOfRange ?? 'Before earliest allowed period',
      });
    }
  }
  return { idx, disabled, isOutOfRange };
}
