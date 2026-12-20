import { type WarMonthYearPickerValue, type WarMonthYearPickerMode, type WarMonthYearPickerFiscalConfig, addMonthsToYm, SHORT_MONTH_NAMES, FULL_MONTH_NAMES, type WarMonthYearPickerParseContext, type WarMonthYearPickerFiscalGranularity } from './month-year-picker-model-fiscal.js';
import { createMonthValue, createYearValue, createMonthYearValue, createQuarterValue, createHalfYearValue, fiscalPeriodCount, createFiscalValue, parseValue } from './month-year-picker-model-values.js';
import { convertValueToMode } from './month-year-picker-model-conversion.js';
import { parseMonthToken, resolveTwoDigitYear, tryParseFiscalText, tryParseQuarterText, tryParseHalfYearText, tryParseNamedMonthYearText, tryParseNumericMonthYearText, tryParseYearOnlyText, type TypedParseResult } from './month-year-picker-model-typed-text.js';
export { resolveTwoDigitYear };

export function stepPickerValue(
  value: WarMonthYearPickerValue | null,
  delta: number,
  mode: WarMonthYearPickerMode,
  nowDate: Date,
  config: WarMonthYearPickerFiscalConfig,
  rangeEndInclusive = true,
): WarMonthYearPickerValue | null {
  const curYear = nowDate.getFullYear();
  const curMonth = nowDate.getMonth() + 1;

  if (!value) return startPickerValue(mode, curYear, curMonth, rangeEndInclusive, config);

  switch (mode) {
    case 'month': {
      const m = value.month ?? curMonth;
      const next = (((m - 1 + delta) % 12) + 12) % 12 + 1;
      return createMonthValue(next);
    }
    case 'year':
      return createYearValue((value.year ?? curYear) + delta, rangeEndInclusive);
    case 'month-year': {
      const next = computeNext(value, curYear, curMonth, delta);
      return createMonthYearValue(next.year, next.month, rangeEndInclusive);
    }
    case 'quarter': {
      const total = (value.year ?? curYear) * 4 + ((value.quarter ?? 1) - 1) + delta;
      const nextYear = Math.floor(total / 4);
      const nextQ = (((total % 4) + 4) % 4) + 1;
      return createQuarterValue(nextYear, nextQ, rangeEndInclusive);
    }
    case 'half-year': {
      const total = (value.year ?? curYear) * 2 + ((value.half ?? 1) - 1) + delta;
      const nextYear = Math.floor(total / 2);
      const nextH = (((total % 2) + 2) % 2) + 1;
      return createHalfYearValue(nextYear, nextH, rangeEndInclusive);
    }
    case 'fiscal': {
      const { nextFy, nextFp } = computeCount(config, value, curYear, delta);
      return createFiscalValue(nextFy, nextFp, config, rangeEndInclusive);
    }
  }
}

/** Returns the current period as the first value when stepping from no value. */
function startPickerValue(mode: WarMonthYearPickerMode, curYear: number, curMonth: number, rangeEndInclusive: boolean, config: WarMonthYearPickerFiscalConfig): WarMonthYearPickerValue | null {
  switch (mode) {
    case 'month':
      return createMonthValue(curMonth);
    case 'year':
      return createYearValue(curYear, rangeEndInclusive);
    case 'month-year':
      return createMonthYearValue(curYear, curMonth, rangeEndInclusive);
    case 'quarter':
      return createQuarterValueForStepPickerValue(curYear, curMonth, rangeEndInclusive);
    case 'half-year':
      return createHalfYear(curYear, curMonth, rangeEndInclusive);
    case 'fiscal':
      return applyConvertValueTo(curYear, curMonth, rangeEndInclusive, config);
  }
}


/** Creates half year for stepPickerValue. */
function createHalfYear(curYear: number, curMonth: number, rangeEndInclusive: boolean): WarMonthYearPickerValue | null {
  return createHalfYearValue(
    curYear,
    curMonth <= 6 ? 1 : 2,
    rangeEndInclusive
  );
}

/** Creates quarter value for step picker value for stepPickerValue. */
function createQuarterValueForStepPickerValue(curYear: number, curMonth: number, rangeEndInclusive: boolean): WarMonthYearPickerValue | null {
  return createQuarterValue(
    curYear,
    Math.ceil(curMonth / 3),
    rangeEndInclusive
  );
}

/** Computes next for stepPickerValue. */
function computeNext(value: WarMonthYearPickerValue, curYear: number, curMonth: number, delta: number) {
  return addMonthsToYm(
    value.year ?? curYear,
    value.month ?? curMonth,
    delta
  );
}

/** Applies convert value to for stepPickerValue. */
function applyConvertValueTo(curYear: number, curMonth: number, rangeEndInclusive: boolean, config: WarMonthYearPickerFiscalConfig): WarMonthYearPickerValue | null {
  return convertValueToMode(
    createMonthYearValue(curYear, curMonth, rangeEndInclusive),
    'fiscal',
    curYear,
    config,
    rangeEndInclusive
  );
}

/** Computes count for stepPickerValue. */
function computeCount(config: WarMonthYearPickerFiscalConfig, value: WarMonthYearPickerValue, curYear: number, delta: number) {
  const count = fiscalPeriodCount(config.fiscalGranularity);
  const total = (value.fiscalYear ?? curYear) * count +
    ((value.fiscalPeriod ?? 1) - 1) +
    delta;
  const nextFy = Math.floor(total / count);
  const nextFp = (((total % count) + count) % count) + 1;
  return { nextFy, nextFp };
}

export function parseTypedInput(
  raw: string,
  context: WarMonthYearPickerParseContext,
  autoSwitch: boolean,
): { value: WarMonthYearPickerValue | null; detectedMode?: WarMonthYearPickerMode } {
  const text = raw.trim().replace(/\s+/g, ' ');
  if (!text) return { value: null };

  const fiscalConfig: WarMonthYearPickerFiscalConfig = {
    fiscalYearStartMonth: context.fiscalYearStartMonth,
    fiscalGranularity: context.fiscalGranularity,
    fiscalYearNaming: context.fiscalYearNaming,
  };

  // Try canonical key first
  const byKey = parseValue(text, fiscalConfig, context.rangeEndInclusive);
  if (byKey) {
    if (byKey.mode === context.mode || autoSwitch) {
      return { value: byKey, detectedMode: byKey.mode };
    }
    return { value: null };
  }

  const parsedFiscal = tryParseFiscalText(text, context, autoSwitch, fiscalConfig);
  if (parsedFiscal) return parsedFiscal;
  const parsedQuarter = tryParseQuarterText(text, context, autoSwitch);
  if (parsedQuarter) return parsedQuarter;
  const parsedHalf = tryParseHalfYearText(text, context, autoSwitch);
  if (parsedHalf) return parsedHalf;
  const parsedNamed = tryParseNamedMonthYearText(text, context, autoSwitch);
  if (parsedNamed) return parsedNamed;
  const parsedNumeric = tryParseNumericMonthYearText(text, context, autoSwitch);
  if (parsedNumeric) return parsedNumeric;
  const parsedYear = tryParseYearOnlyText(text, context, autoSwitch);
  if (parsedYear) return parsedYear;

  // Try month-only: "March", "Mar", "3", "03"
  const monthOnly = parseMonthToken(text);
  if (monthOnly !== null) {
    const val = createMonthValue(monthOnly);
    if (val && (context.mode === 'month' || autoSwitch)) {
      return { value: val, detectedMode: 'month' };
    }
  }

  return { value: null };
}
