import {
  type WarMonthYearPickerValue,
  type WarMonthYearPickerMode,
  type WarMonthYearPickerFiscalConfig,
  addMonthsToYm,
} from './month-year-picker-model-fiscal.js';
import {
  createMonthValue,
  createYearValue,
  createMonthYearValue,
  createQuarterValue,
  createHalfYearValue,
  fiscalPeriodCount,
  createFiscalValue,
} from './month-year-picker-model-values.js';
import { convertValueToMode } from './month-year-picker-model-conversion.js';

/** The period `delta` steps away from a value, or the current one when there is none. */
function getSteppedValue(
  value: WarMonthYearPickerValue | null,
  delta: number,
  mode: WarMonthYearPickerMode,
  nowDate: Date,
  config: WarMonthYearPickerFiscalConfig,
  rangeEndInclusive = true,
): WarMonthYearPickerValue | null {
  const curYear = nowDate.getFullYear();
  const curMonth = nowDate.getMonth() + 1;

  if (!value)
    return getStartValue(mode, curYear, curMonth, rangeEndInclusive, config);

  switch (mode) {
    case 'month': {
      const m = value.month ?? curMonth;
      const next = ((((m - 1 + delta) % 12) + 12) % 12) + 1;
      return createMonthValue(next);
    }
    case 'year':
      return createYearValue(
        (value.year ?? curYear) + delta,
        rangeEndInclusive,
      );
    case 'month-year': {
      const next = computeNext(value, curYear, curMonth, delta);
      return createMonthYearValue(next.year, next.month, rangeEndInclusive);
    }
    case 'quarter': {
      const total =
        (value.year ?? curYear) * 4 + ((value.quarter ?? 1) - 1) + delta;
      const nextYear = Math.floor(total / 4);
      const nextQ = (((total % 4) + 4) % 4) + 1;
      return createQuarterValue(nextYear, nextQ, rangeEndInclusive);
    }
    case 'half-year': {
      const total =
        (value.year ?? curYear) * 2 + ((value.half ?? 1) - 1) + delta;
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

/** The published name of `getSteppedValue`. */
export const stepPickerValue = getSteppedValue;

/** Returns the current period as the first value when stepping from no value. */
function getStartValue(
  mode: WarMonthYearPickerMode,
  curYear: number,
  curMonth: number,
  rangeEndInclusive: boolean,
  config: WarMonthYearPickerFiscalConfig,
): WarMonthYearPickerValue | null {
  switch (mode) {
    case 'month':
      return createMonthValue(curMonth);
    case 'year':
      return createYearValue(curYear, rangeEndInclusive);
    case 'month-year':
      return createMonthYearValue(curYear, curMonth, rangeEndInclusive);
    case 'quarter':
      return createQuarterValueForStepPickerValue(
        curYear,
        curMonth,
        rangeEndInclusive,
      );
    case 'half-year':
      return createHalfYear(curYear, curMonth, rangeEndInclusive);
    case 'fiscal':
      return applyConvertValueTo(curYear, curMonth, rangeEndInclusive, config);
  }
}

/** Creates half year for getSteppedValue. */
function createHalfYear(
  curYear: number,
  curMonth: number,
  rangeEndInclusive: boolean,
): WarMonthYearPickerValue | null {
  return createHalfYearValue(curYear, curMonth <= 6 ? 1 : 2, rangeEndInclusive);
}

/** Creates quarter value for step picker value for getSteppedValue. */
function createQuarterValueForStepPickerValue(
  curYear: number,
  curMonth: number,
  rangeEndInclusive: boolean,
): WarMonthYearPickerValue | null {
  return createQuarterValue(
    curYear,
    Math.ceil(curMonth / 3),
    rangeEndInclusive,
  );
}

/** Computes next for getSteppedValue. */
function computeNext(
  value: WarMonthYearPickerValue,
  curYear: number,
  curMonth: number,
  delta: number,
) {
  return addMonthsToYm(value.year ?? curYear, value.month ?? curMonth, delta);
}

/** Applies convert value to for getSteppedValue. */
function applyConvertValueTo(
  curYear: number,
  curMonth: number,
  rangeEndInclusive: boolean,
  config: WarMonthYearPickerFiscalConfig,
): WarMonthYearPickerValue | null {
  return convertValueToMode(
    createMonthYearValue(curYear, curMonth, rangeEndInclusive),
    'fiscal',
    curYear,
    config,
    rangeEndInclusive,
  );
}

/** Computes count for getSteppedValue. */
function computeCount(
  config: WarMonthYearPickerFiscalConfig,
  value: WarMonthYearPickerValue,
  curYear: number,
  delta: number,
) {
  const count = fiscalPeriodCount(config.fiscalGranularity);
  const total =
    (value.fiscalYear ?? curYear) * count +
    ((value.fiscalPeriod ?? 1) - 1) +
    delta;
  const nextFy = Math.floor(total / count);
  const nextFp = (((total % count) + count) % count) + 1;
  return { nextFy, nextFp };
}
