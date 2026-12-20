import type { MonthYearPickerHost } from './month-year-picker-host.js';
import {
  formatPickerDisplayValue,
  normalizeValueInput,
} from './month-year-picker-model.js';
import {
  type WarMonthYearPickerLinkedField,
  mypParseYm,
  mypResolveNowInTimeZone,
  mypYmToIndex,
  type CompiledBlackouts,
  mypCompileBlackouts,
  type WarMonthYearPickerConstraintCallbackContext,
} from './month-year-picker-constraints.js';
import { mypFormatYearMonth } from './month-year-picker-nav.js';
import { getTodayDate } from './month-year-picker-view-api.js';

/** Executes _emit for WarMonthYearPicker. */
export function _emit<T>(
  host: MonthYearPickerHost,
  name: string,
  detail: T,
  cancelable = false,
): boolean {
  const event = new CustomEvent<T>(name, {
    detail,
    bubbles: true,
    composed: true,
    cancelable,
  });
  return host.dispatchEvent(event);
}
/** Executes _syncInputTextFromValue for WarMonthYearPicker. */
export function _syncInputTextFromValue(host: MonthYearPickerHost): void {
  const val = host._activeValue();
  host._inputText = formatPickerDisplayValue(
    val,
    host.fiscalYearLabelFormatter,
    host._fiscalConfig(),
  );
  const inp = host.shadowRoot?.querySelector<HTMLInputElement>('.myp-input');
  if (inp && inp.value !== host._inputText) {
    inp.value = host._inputText;
  }
  host._inputInvalid = false;
  host._invalidMessage = '';
}
/** Executes _resolveLinkedBound for WarMonthYearPicker. */
export function _resolveLinkedBound(
  host: MonthYearPickerHost,
  linked: WarMonthYearPickerLinkedField | string | null | undefined,
): { ym: { year: number; month: number } | null; label: string | null } {
  if (!linked) return { ym: null, label: null };
  if (typeof linked === 'string') {
    return { ym: mypParseYm(linked), label: null };
  }
  return {
    ym: linked.value ? mypParseYm(linked.value) : null,
    label: linked.label ?? null,
  };
}
/** Executes _effectiveMinMaxYm for WarMonthYearPicker. */
export function _effectiveMinMaxYm(host: MonthYearPickerHost): {
  minYm: { year: number; month: number } | null;
  maxYm: { year: number; month: number } | null;
  minSource: 'min' | 'past' | 'linked' | null;
  maxSource: 'max' | 'future' | 'linked' | null;
  linkedMinLabel: string | null;
  linkedMaxLabel: string | null;
  inverted: boolean;
} {
  const { minYm: configuredMinYm, maxParsed } = computeCfgOfEffectiveMinMaxYmRest(host);
  const { lMax, maxYm: initialMaxYm, maxSource: initialMaxSource, minSource, lMin, minYm } = computeMaxYm(maxParsed, configuredMinYm, host);
  let maxYm = initialMaxYm;
  let maxSource: ('max' | 'future' | 'linked' | null) | undefined = initialMaxSource;
  if (lMax.ym) {
    if (
      !maxYm ||
      mypYmToIndex(lMax.ym.year, lMax.ym.month) <
        mypYmToIndex(maxYm.year, maxYm.month)
    ) {
      maxYm = lMax.ym;
      maxSource = 'linked';
    }
  }

  const inverted = Boolean(
    minYm &&
    maxYm &&
    mypYmToIndex(minYm.year, minYm.month) >
      mypYmToIndex(maxYm.year, maxYm.month),
  );

  return {
    minYm,
    maxYm,
    minSource,
    maxSource,
    linkedMinLabel: lMin.label,
    linkedMaxLabel: lMax.label,
    inverted,
  };
}
/** Computes cfg of effective min max ym rest for _effectiveMinMaxYm. */
function computeCfgOfEffectiveMinMaxYmRest(host: MonthYearPickerHost) {
  const cfg = host._fiscalConfig();
  const rawMin = host.minPeriod ?? host.minDate ?? host.min;
  const rawMax = host.maxPeriod ?? host.maxDate ?? host.max;
  const minParsed = typeof rawMin === 'string'
    ? mypParseYm(rawMin)
    : rawMin
      ? (() => {
        const v = normalizeValueInput(
          rawMin,
          'month-year',
          cfg,
          true
        ).value;
        return v?.year !== undefined && v.month !== undefined
          ? { year: v.year, month: v.month }
          : null;
      })()
      : null;
  const maxParsed = typeof rawMax === 'string'
    ? mypParseYm(rawMax)
    : rawMax
      ? (() => {
        const v = normalizeValueInput(
          rawMax,
          'month-year',
          cfg,
          true
        ).value;
        return v?.year !== undefined && v.month !== undefined
          ? { year: v.year, month: v.month }
          : null;
      })()
      : null;

  const minYm = minParsed;
  return { minYm, maxParsed };
}

/** Computes max ym for _effectiveMinMaxYm. */
function computeMaxYm(maxParsed: { year: number; month: number; } | null, minYm: { year: number; month: number; } | null, host: MonthYearPickerHost) {
  let maxYm = maxParsed;
  let minSource: 'min' | 'past' | 'linked' | null = minYm ? 'min' : null;
  let maxSource: 'max' | 'future' | 'linked' | null = maxYm ? 'max' : null;

  const nowYm = mypResolveNowInTimeZone(
    host.referenceDate,
    host.timeZone,
    getTodayDate(host)
  );

  if (host.disablePast) {
    if (!minYm ||
      mypYmToIndex(nowYm.year, nowYm.month) >
      mypYmToIndex(minYm.year, minYm.month)) {
      minYm = nowYm;
      minSource = 'past';
    }
  }
  if (host.disableFuture) {
    if (!maxYm ||
      mypYmToIndex(nowYm.year, nowYm.month) <
      mypYmToIndex(maxYm.year, maxYm.month)) {
      maxYm = nowYm;
      maxSource = 'future';
    }
  }

  const lMin = _resolveLinkedBound(host, host.linkedMin);
  const lMax = _resolveLinkedBound(host, host.linkedMax);
  if (lMin.ym) {
    if (!minYm ||
      mypYmToIndex(lMin.ym.year, lMin.ym.month) >
      mypYmToIndex(minYm.year, minYm.month)) {
      minYm = lMin.ym;
      minSource = 'linked';
    }
  }
  return { lMax, maxYm, maxSource, minSource, lMin, minYm };
}

/** Executes _getCompiledBlackouts for WarMonthYearPicker. */
export function _getCompiledBlackouts(
  host: MonthYearPickerHost,
): CompiledBlackouts {
  if (host._compiledBlackoutsSrc !== host.blackoutPeriods) {
    host._compiledBlackoutsSrc = host.blackoutPeriods;
    host._compiledBlackouts = mypCompileBlackouts(
      host.blackoutPeriods,
      host.localeText?.blackout ?? 'Blackout period',
    );
  }
  return host._compiledBlackouts;
}
/** Executes _evalYearCallback for WarMonthYearPicker. */
export function getEvalYearCallback(
  host: MonthYearPickerHost,
  year: number,
): { disabled: boolean; reason?: string } {
  if (!host.isYearDisabled) return { disabled: false };
  const { minYm, maxYm } = _effectiveMinMaxYm(host);
  const ctx: WarMonthYearPickerConstraintCallbackContext = {
    view: host._internalView,
    min: minYm ? mypFormatYearMonth(minYm.year, minYm.month) : null,
    max: maxYm ? mypFormatYearMonth(maxYm.year, maxYm.month) : null,
    constraintContext: host.constraintContext,
  };
  try {
    const res = host.isYearDisabled(year, ctx);
    if (typeof res === 'boolean') return { disabled: res };
    return { disabled: Boolean(res?.disabled), reason: res?.reason };
  } catch (err) {
    console.error(
      '[war-month-year-picker] isYearDisabled threw an error:',
      err,
    );
    return { disabled: false };
  }
}
