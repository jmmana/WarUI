import { type WarMonthYearPickerValueInput, type WarMonthYearPickerMode, type WarMonthYearPickerFiscalConfig, type WarMonthYearPickerValue, isPickerMode, type WarMonthYearPickerPeriodRange } from './month-year-picker-model-fiscal.js';
import { parseValue, createMonthValue, createYearValue, createMonthYearValue, createQuarterValue, createHalfYearValue, createFiscalValue, clampMonth, fiscalYearFromCalendarStartYear } from './month-year-picker-model-values.js';

type NormalizeResult = {
  value: WarMonthYearPickerValue | null;
  warning?: string;
  error?: string;
};
type ObjectValueInput = Exclude<WarMonthYearPickerValueInput, string | null | undefined>;

/** Normalizes the object form of a month-only value. */
function normalizeMonthObject(
  raw: ObjectValueInput,
  rangeEndInclusive: boolean,
): NormalizeResult {
  const warning =
    raw.year !== undefined
      ? 'Year property is ignored in month-only mode.'
      : undefined;
  const month = raw.month;
  if (typeof month !== 'number' || !Number.isInteger(month) || month < 1 || month > 12) {
    return { value: null, error: `Month out of range: ${String(month)}` };
  }
  return { value: createMonthValue(month), warning };
}

/** Normalizes the object form of a year value. */
function normalizeYearObject(
  raw: ObjectValueInput,
  rangeEndInclusive: boolean,
): NormalizeResult {
  if (typeof raw.year !== 'number' || !Number.isInteger(raw.year)) {
    return { value: null, error: `Invalid year: ${String(raw.year)}` };
  }
  return { value: createYearValue(raw.year, rangeEndInclusive) };
}

/** Normalizes the object form of a month-year value. */
function normalizeMonthYearObject(
  raw: ObjectValueInput,
  rangeEndInclusive: boolean,
): NormalizeResult {
  if (
    typeof raw.year !== 'number' ||
    !Number.isInteger(raw.year) ||
    typeof raw.month !== 'number' ||
    !Number.isInteger(raw.month) ||
    raw.month < 1 ||
    raw.month > 12
  ) {
    return {
      value: null,
      error: `Invalid month-year: year=${String(raw.year)}, month=${String(raw.month)}`,
    };
  }
  return {
    value: createMonthYearValue(raw.year, raw.month, rangeEndInclusive),
  };
}

/** Normalizes the object form of a quarter value. */
function normalizeQuarterObject(
  raw: ObjectValueInput,
  rangeEndInclusive: boolean,
): NormalizeResult {
  if (
    typeof raw.year !== 'number' ||
    !Number.isInteger(raw.year) ||
    typeof raw.quarter !== 'number' ||
    !Number.isInteger(raw.quarter) ||
    raw.quarter < 1 ||
    raw.quarter > 4
  ) {
    return {
      value: null,
      error: `Invalid quarter: year=${String(raw.year)}, quarter=${String(raw.quarter)}`,
    };
  }
  return {
    value: createQuarterValue(raw.year, raw.quarter, rangeEndInclusive),
  };
}

/** Normalizes the object form of a half-year value. */
function normalizeHalfYearObject(
  raw: ObjectValueInput,
  rangeEndInclusive: boolean,
): NormalizeResult {
  if (
    typeof raw.year !== 'number' ||
    !Number.isInteger(raw.year) ||
    typeof raw.half !== 'number' ||
    !Number.isInteger(raw.half) ||
    raw.half < 1 ||
    raw.half > 2
  ) {
    return {
      value: null,
      error: `Invalid half-year: year=${String(raw.year)}, half=${String(raw.half)}`,
    };
  }
  return {
    value: createHalfYearValue(raw.year, raw.half, rangeEndInclusive),
  };
}

/** Normalizes the object form of a fiscal value. */
function normalizeFiscalObject(
  raw: ObjectValueInput,
  config: WarMonthYearPickerFiscalConfig,
  rangeEndInclusive: boolean,
): NormalizeResult {
  const gran = raw.fiscalGranularity ?? config.fiscalGranularity;
  const fy = raw.fiscalYear ?? raw.year;
  const fp = raw.fiscalPeriod;
  if (typeof fy !== 'number' || !Number.isInteger(fy) || typeof fp !== 'number') {
    return {
      value: null,
      error: `Invalid fiscal period: fiscalYear=${String(fy)}, fiscalPeriod=${String(fp)}`,
    };
  }
  const created = createFiscalValue(
    fy,
    fp,
    { ...config, fiscalGranularity: gran },
    rangeEndInclusive,
  );
  if (!created) {
    return {
      value: null,
      error: `Fiscal period out of range: ${String(fp)}`,
    };
  }
  return { value: created };
}

export function normalizeValueInput(
  raw: WarMonthYearPickerValueInput,
  activeMode: WarMonthYearPickerMode,
  config: WarMonthYearPickerFiscalConfig,
  rangeEndInclusive = true,
): {
  value: WarMonthYearPickerValue | null;
  warning?: string;
  error?: string;
} {
  if (raw === null || raw === undefined || raw === '') {
    return { value: null };
  }
  if (typeof raw === 'string') {
    const parsed = parseValue(raw, config, rangeEndInclusive);
    if (!parsed) {
      return { value: null, error: `Invalid period key: "${raw}"` };
    }
    return { value: parsed };
  }
  if (typeof raw !== 'object') {
    return { value: null, error: 'Value must be an object, key string, or null' };
  }

  const mode = raw.mode ?? activeMode;
  if (!isPickerMode(mode)) {
    return { value: null, error: `Unknown mode: "${String(mode)}"` };
  }
  if (mode === 'month') return normalizeMonthObject(raw, rangeEndInclusive);
  if (mode === 'year') return normalizeYearObject(raw, rangeEndInclusive);
  if (mode === 'month-year') return normalizeMonthYearObject(raw, rangeEndInclusive);
  if (mode === 'quarter') return normalizeQuarterObject(raw, rangeEndInclusive);
  if (mode === 'half-year') return normalizeHalfYearObject(raw, rangeEndInclusive);
  return normalizeFiscalObject(raw, config, rangeEndInclusive);
}


export function getPeriodRangeFromValue(
  value: WarMonthYearPickerValue | null,
  rangeEndInclusive: boolean,
): WarMonthYearPickerPeriodRange | null {
  if (!value || value.mode === 'month' || !value.start || !value.end) {
    return null;
  }
  return {
    start: value.start,
    end: value.end,
    inclusive: rangeEndInclusive,
  };
}


export function getStartYearMonth(
  value: WarMonthYearPickerValue,
  fallbackYear: number,
): { year: number; month: number } {
  if (value.mode === 'month') {
    return { year: fallbackYear, month: value.month ?? 1 };
  }
  if (value.start) {
    const m = /^(-?\d{4})-(\d{2})-\d{2}$/.exec(value.start);
    if (m) {
      return { year: Number(m[1]), month: Number(m[2]) };
    }
  }
  if (value.mode === 'year') return { year: value.year ?? fallbackYear, month: 1 };
  if (value.mode === 'month-year') {
    return { year: value.year ?? fallbackYear, month: value.month ?? 1 };
  }
  if (value.mode === 'quarter') {
    return {
      year: value.year ?? fallbackYear,
      month: ((value.quarter ?? 1) - 1) * 3 + 1,
    };
  }
  if (value.mode === 'half-year') {
    return {
      year: value.year ?? fallbackYear,
      month: value.half === 2 ? 7 : 1,
    };
  }
  return { year: fallbackYear, month: 1 };
}


export function convertValueToMode(
  value: WarMonthYearPickerValue | null,
  targetMode: WarMonthYearPickerMode,
  viewYear: number,
  config: WarMonthYearPickerFiscalConfig,
  rangeEndInclusive = true,
): WarMonthYearPickerValue | null {
  if (!value) return null;
  if (value.mode === targetMode) {
    if (targetMode === 'fiscal' && value.fiscalGranularity !== config.fiscalGranularity) {
      // Fall through to convert using start calendar year-month
    } else {
      return value;
    }
  }

  const { year, month } = getStartYearMonth(value, viewYear);

  switch (targetMode) {
    case 'month':
      return createMonthValue(month);
    case 'year':
      return createYearValue(year, rangeEndInclusive);
    case 'month-year':
      return createMonthYearValue(year, month, rangeEndInclusive);
    case 'quarter':
      return createQuarterValue(year, Math.ceil(month / 3), rangeEndInclusive);
    case 'half-year':
      return createHalfYearValue(year, month <= 6 ? 1 : 2, rangeEndInclusive);
    case 'fiscal': {
      const startMonth = clampMonth(config.fiscalYearStartMonth);
      const calendarStartYear = month >= startMonth ? year : year - 1;
      const offsetMonths = (year - calendarStartYear) * 12 + (month - startMonth);
      const fy = fiscalYearFromCalendarStartYear(
        calendarStartYear,
        startMonth,
        config.fiscalYearNaming,
      );
      const span =
        config.fiscalGranularity === 'quarter'
          ? 3
          : config.fiscalGranularity === 'half'
            ? 6
            : 1;
      const period = Math.floor(offsetMonths / span) + 1;
      return createFiscalValue(fy, period, config, rangeEndInclusive);
    }
  }
}
