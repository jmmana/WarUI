import type { TemplateResult } from 'lit';

export type WarMonthYearPickerTemplateResult = TemplateResult;

export type WarMonthYearPickerMode =
  | 'month'
  | 'year'
  | 'month-year'
  | 'quarter'
  | 'half-year'
  | 'fiscal';

export type WarMonthYearPickerFiscalGranularity = 'month' | 'quarter' | 'half';
export type WarMonthYearPickerFiscalYearNaming = 'end' | 'start';
export type WarMonthYearPickerView = 'month' | 'year' | 'decade' | 'century';
export type WarMonthYearPickerModeSource =
  | 'user'
  | 'api'
  | 'prop'
  | 'config'
  | 'input';
export type WarMonthYearPickerModeSwitchStrategy =
  | 'convert'
  | 'clear'
  | 'keep-pending';
export type WarMonthYearPickerModeSwitcherPosition = 'top' | 'bottom';
export type WarMonthYearPickerQuarterLayout = '2x2' | '1x4';
export type WarMonthYearPickerPartialPeriodPolicy = 'allow' | 'disable';

export interface WarMonthYearPickerPeriodRange {
  start: string;
  end: string;
  inclusive: boolean;
}

export interface WarMonthYearPickerValue {
  mode: WarMonthYearPickerMode;
  month?: number;
  year?: number;
  quarter?: number;
  half?: number;
  fiscalYear?: number;
  fiscalPeriod?: number;
  fiscalGranularity?: WarMonthYearPickerFiscalGranularity;
  start: string | null;
  end: string | null;
  key: string;
}

export type WarMonthYearPickerValueInput =
  | WarMonthYearPickerValue
  | Partial<WarMonthYearPickerValue>
  | string
  | null;

export interface WarMonthYearPickerStorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export interface WarMonthYearPickerParseContext {
  mode: WarMonthYearPickerMode;
  allowedModes: WarMonthYearPickerMode[];
  viewYear: number;
  fiscalYearStartMonth: number;
  fiscalGranularity: WarMonthYearPickerFiscalGranularity;
  fiscalYearNaming: WarMonthYearPickerFiscalYearNaming;
  rangeEndInclusive: boolean;
  twoDigitYearPivot: number;
}

export type WarMonthYearPickerParseInputFn = (
  raw: string,
  context: WarMonthYearPickerParseContext,
) => WarMonthYearPickerValue | null;

export type WarMonthYearPickerFiscalYearLabelFormatter = (
  fiscalYear: number,
  calendarStartYear: number,
  calendarEndYear: number,
) => string;

export type WarMonthYearPickerPeriodDisabledFn = (
  value: WarMonthYearPickerValue,
) => boolean;

export type WarMonthYearPickerModeLabels = Partial<
  Record<WarMonthYearPickerMode, string>
>;

export interface WarMonthYearPickerFiscalConfig {
  fiscalYearStartMonth: number;
  fiscalGranularity: WarMonthYearPickerFiscalGranularity;
  fiscalYearNaming: WarMonthYearPickerFiscalYearNaming;
}

export const ALL_MONTH_YEAR_PICKER_MODES: readonly WarMonthYearPickerMode[] = [
  'month',
  'year',
  'month-year',
  'quarter',
  'half-year',
  'fiscal',
];

export const DEFAULT_MODE_LABELS: Record<WarMonthYearPickerMode, string> = {
  month: 'Month',
  year: 'Year',
  'month-year': 'Month & Year',
  quarter: 'Quarter',
  'half-year': 'Half-Year',
  fiscal: 'Fiscal',
};

export const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const FULL_MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export function isPickerMode(value: unknown): value is WarMonthYearPickerMode {
  return (
    typeof value === 'string' &&
    (ALL_MONTH_YEAR_PICKER_MODES as readonly string[]).includes(value)
  );
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function pad4(year: number): string {
  if (year < 0) return `-${String(Math.abs(year)).padStart(4, '0')}`;
  return String(year).padStart(4, '0');
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function toIsoDate(year: number, month: number, day: number): string {
  return `${pad4(year)}-${pad2(month)}-${pad2(day)}`;
}

export function addMonthsToYm(
  year: number,
  month: number,
  delta: number,
): { year: number; month: number } {
  const total = year * 12 + (month - 1) + delta;
  const nextYear = Math.floor(total / 12);
  const nextMonth = ((total % 12) + 12) % 12 + 1;
  return { year: nextYear, month: nextMonth };
}

export function computeInclusiveAndExclusiveEnd(
  endYear: number,
  endMonth: number,
  rangeEndInclusive: boolean,
): string {
  if (rangeEndInclusive) {
    return toIsoDate(endYear, endMonth, daysInMonth(endYear, endMonth));
  }
  const next = addMonthsToYm(endYear, endMonth, 1);
  return toIsoDate(next.year, next.month, 1);
}

export function resolveFiscalCalendarYears(
  fiscalYear: number,
  fiscalYearStartMonth: number,
  fiscalYearNaming: WarMonthYearPickerFiscalYearNaming,
): { calendarStartYear: number; calendarEndYear: number } {
  const startMonth = clampMonth(fiscalYearStartMonth);
  if (startMonth === 1) {
    return { calendarStartYear: fiscalYear, calendarEndYear: fiscalYear };
  }
  if (fiscalYearNaming === 'start') {
    return { calendarStartYear: fiscalYear, calendarEndYear: fiscalYear + 1 };
  }
  return { calendarStartYear: fiscalYear - 1, calendarEndYear: fiscalYear };
}

export function fiscalYearFromCalendarStartYear(
  calendarStartYear: number,
  fiscalYearStartMonth: number,
  fiscalYearNaming: WarMonthYearPickerFiscalYearNaming,
): number {
  const startMonth = clampMonth(fiscalYearStartMonth);
  if (startMonth === 1) return calendarStartYear;
  return fiscalYearNaming === 'start'
    ? calendarStartYear
    : calendarStartYear + 1;
}

export function clampMonth(m: number): number {
  if (!Number.isInteger(m)) return 1;
  return Math.min(12, Math.max(1, m));
}

export function createMonthValue(month: number): WarMonthYearPickerValue | null {
  if (!Number.isInteger(month) || month < 1 || month > 12) return null;
  return {
    mode: 'month',
    month,
    start: null,
    end: null,
    key: `M${pad2(month)}`,
  };
}

export function createYearValue(
  year: number,
  rangeEndInclusive = true,
): WarMonthYearPickerValue | null {
  if (!Number.isInteger(year)) return null;
  return {
    mode: 'year',
    year,
    start: toIsoDate(year, 1, 1),
    end: computeInclusiveAndExclusiveEnd(year, 12, rangeEndInclusive),
    key: pad4(year),
  };
}

export function createMonthYearValue(
  year: number,
  month: number,
  rangeEndInclusive = true,
): WarMonthYearPickerValue | null {
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    return null;
  }
  return {
    mode: 'month-year',
    year,
    month,
    start: toIsoDate(year, month, 1),
    end: computeInclusiveAndExclusiveEnd(year, month, rangeEndInclusive),
    key: `${pad4(year)}-${pad2(month)}`,
  };
}

export function createQuarterValue(
  year: number,
  quarter: number,
  rangeEndInclusive = true,
): WarMonthYearPickerValue | null {
  if (!Number.isInteger(year) || !Number.isInteger(quarter) || quarter < 1 || quarter > 4) {
    return null;
  }
  const startMonth = (quarter - 1) * 3 + 1;
  const endMonth = startMonth + 2;
  return {
    mode: 'quarter',
    year,
    quarter,
    start: toIsoDate(year, startMonth, 1),
    end: computeInclusiveAndExclusiveEnd(year, endMonth, rangeEndInclusive),
    key: `${pad4(year)}-Q${quarter}`,
  };
}

export function createHalfYearValue(
  year: number,
  half: number,
  rangeEndInclusive = true,
): WarMonthYearPickerValue | null {
  if (!Number.isInteger(year) || !Number.isInteger(half) || half < 1 || half > 2) {
    return null;
  }
  const startMonth = half === 1 ? 1 : 7;
  const endMonth = half === 1 ? 6 : 12;
  return {
    mode: 'half-year',
    year,
    half,
    start: toIsoDate(year, startMonth, 1),
    end: computeInclusiveAndExclusiveEnd(year, endMonth, rangeEndInclusive),
    key: `${pad4(year)}-H${half}`,
  };
}

export function fiscalPeriodCount(
  granularity: WarMonthYearPickerFiscalGranularity,
): number {
  if (granularity === 'quarter') return 4;
  if (granularity === 'half') return 2;
  return 12;
}

export function createFiscalValue(
  fiscalYear: number,
  fiscalPeriod: number,
  config: WarMonthYearPickerFiscalConfig,
  rangeEndInclusive = true,
): WarMonthYearPickerValue | null {
  const maxPeriod = fiscalPeriodCount(config.fiscalGranularity);
  if (
    !Number.isInteger(fiscalYear) ||
    !Number.isInteger(fiscalPeriod) ||
    fiscalPeriod < 1 ||
    fiscalPeriod > maxPeriod
  ) {
    return null;
  }
  const spanMonths =
    config.fiscalGranularity === 'quarter'
      ? 3
      : config.fiscalGranularity === 'half'
        ? 6
        : 1;
  const startMonthOffset = (fiscalPeriod - 1) * spanMonths;
  const { calendarStartYear } = resolveFiscalCalendarYears(
    fiscalYear,
    config.fiscalYearStartMonth,
    config.fiscalYearNaming,
  );
  const startYm = addMonthsToYm(
    calendarStartYear,
    clampMonth(config.fiscalYearStartMonth),
    startMonthOffset,
  );
  const endYm = addMonthsToYm(startYm.year, startYm.month, spanMonths - 1);
  const suffix =
    config.fiscalGranularity === 'quarter'
      ? `Q${fiscalPeriod}`
      : config.fiscalGranularity === 'half'
        ? `H${fiscalPeriod}`
        : `P${pad2(fiscalPeriod)}`;
  return {
    mode: 'fiscal',
    fiscalYear,
    fiscalPeriod,
    fiscalGranularity: config.fiscalGranularity,
    start: toIsoDate(startYm.year, startYm.month, 1),
    end: computeInclusiveAndExclusiveEnd(
      endYm.year,
      endYm.month,
      rangeEndInclusive,
    ),
    key: `FY${pad4(fiscalYear)}-${suffix}`,
  };
}

export function serializeValue(value: WarMonthYearPickerValue | null): string {
  return value ? value.key : '';
}

export function parseValue(
  key: string,
  config: Partial<WarMonthYearPickerFiscalConfig> = {},
  rangeEndInclusive = true,
): WarMonthYearPickerValue | null {
  if (typeof key !== 'string') return null;
  const trimmed = key.trim();
  if (!trimmed) return null;

  const monthMatch = /^M(0[1-9]|1[0-2])$/i.exec(trimmed);
  if (monthMatch) {
    return createMonthValue(Number(monthMatch[1]));
  }

  const yearMatch = /^(-?\d{4})$/.exec(trimmed);
  if (yearMatch) {
    return createYearValue(Number(yearMatch[1]), rangeEndInclusive);
  }

  const myMatch = /^(-?\d{4})-(0[1-9]|1[0-2])$/.exec(trimmed);
  if (myMatch) {
    return createMonthYearValue(
      Number(myMatch[1]),
      Number(myMatch[2]),
      rangeEndInclusive,
    );
  }

  const qMatch = /^(-?\d{4})-Q([1-4])$/i.exec(trimmed);
  if (qMatch) {
    return createQuarterValue(
      Number(qMatch[1]),
      Number(qMatch[2]),
      rangeEndInclusive,
    );
  }

  const hMatch = /^(-?\d{4})-H([1-2])$/i.exec(trimmed);
  if (hMatch) {
    return createHalfYearValue(
      Number(hMatch[1]),
      Number(hMatch[2]),
      rangeEndInclusive,
    );
  }

  const fyMatch = /^FY(-?\d{4})-(P(0[1-9]|1[0-2])|Q([1-4])|H([1-2]))$/i.exec(
    trimmed,
  );
  if (fyMatch) {
    const fiscalYear = Number(fyMatch[1]);
    const fiscalYearStartMonth = config.fiscalYearStartMonth ?? 1;
    const fiscalYearNaming = config.fiscalYearNaming ?? 'end';
    if (fyMatch[3]) {
      return createFiscalValue(
        fiscalYear,
        Number(fyMatch[3]),
        {
          fiscalYearStartMonth,
          fiscalGranularity: 'month',
          fiscalYearNaming,
        },
        rangeEndInclusive,
      );
    }
    if (fyMatch[4]) {
      return createFiscalValue(
        fiscalYear,
        Number(fyMatch[4]),
        {
          fiscalYearStartMonth,
          fiscalGranularity: 'quarter',
          fiscalYearNaming,
        },
        rangeEndInclusive,
      );
    }
    if (fyMatch[5]) {
      return createFiscalValue(
        fiscalYear,
        Number(fyMatch[5]),
        {
          fiscalYearStartMonth,
          fiscalGranularity: 'half',
          fiscalYearNaming,
        },
        rangeEndInclusive,
      );
    }
  }

  return null;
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

  if (mode === 'month') {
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

  if (mode === 'year') {
    if (typeof raw.year !== 'number' || !Number.isInteger(raw.year)) {
      return { value: null, error: `Invalid year: ${String(raw.year)}` };
    }
    return { value: createYearValue(raw.year, rangeEndInclusive) };
  }

  if (mode === 'month-year') {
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

  if (mode === 'quarter') {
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

  if (mode === 'half-year') {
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

  // fiscal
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

  if (!value) {
    // Stepping from null selects the current period
    switch (mode) {
      case 'month':
        return createMonthValue(curMonth);
      case 'year':
        return createYearValue(curYear, rangeEndInclusive);
      case 'month-year':
        return createMonthYearValue(curYear, curMonth, rangeEndInclusive);
      case 'quarter':
        return createQuarterValue(
          curYear,
          Math.ceil(curMonth / 3),
          rangeEndInclusive,
        );
      case 'half-year':
        return createHalfYearValue(
          curYear,
          curMonth <= 6 ? 1 : 2,
          rangeEndInclusive,
        );
      case 'fiscal':
        return convertValueToMode(
          createMonthYearValue(curYear, curMonth, rangeEndInclusive),
          'fiscal',
          curYear,
          config,
          rangeEndInclusive,
        );
    }
  }

  switch (mode) {
    case 'month': {
      const m = value.month ?? curMonth;
      const next = (((m - 1 + delta) % 12) + 12) % 12 + 1;
      return createMonthValue(next);
    }
    case 'year':
      return createYearValue((value.year ?? curYear) + delta, rangeEndInclusive);
    case 'month-year': {
      const next = addMonthsToYm(
        value.year ?? curYear,
        value.month ?? curMonth,
        delta,
      );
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
      const count = fiscalPeriodCount(config.fiscalGranularity);
      const total =
        (value.fiscalYear ?? curYear) * count +
        ((value.fiscalPeriod ?? 1) - 1) +
        delta;
      const nextFy = Math.floor(total / count);
      const nextFp = (((total % count) + count) % count) + 1;
      return createFiscalValue(nextFy, nextFp, config, rangeEndInclusive);
    }
  }
}

export function resolveTwoDigitYear(twoDigit: number, pivot: number): number {
  return twoDigit <= pivot ? 2000 + twoDigit : 1900 + twoDigit;
}

function parseMonthToken(token: string): number | null {
  const lower = token.toLowerCase();
  for (let i = 0; i < 12; i++) {
    if (
      SHORT_MONTH_NAMES[i]?.toLowerCase() === lower ||
      FULL_MONTH_NAMES[i]?.toLowerCase() === lower
    ) {
      return i + 1;
    }
  }
  const num = Number(lower);
  if (/^\d{1,2}$/.test(lower) && num >= 1 && num <= 12) return num;
  return null;
}

function parseYearToken(token: string, pivot: number): number | null {
  if (/^\d{4}$/.test(token)) return Number(token);
  if (/^\d{2}$/.test(token)) return resolveTwoDigitYear(Number(token), pivot);
  return null;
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

  // Try fiscal: "FY2026 P1", "FY26 Q2", "FY 2026 H1"
  const fyMatch = /^FY\s*(\d{2}|\d{4})\s*[-/\s]?\s*(P|Q|H)\s*(\d{1,2})$/i.exec(text);
  if (fyMatch && fyMatch[1] && fyMatch[2] && fyMatch[3]) {
    const fy = parseYearToken(fyMatch[1], context.twoDigitYearPivot);
    const kind = fyMatch[2].toUpperCase();
    const num = Number(fyMatch[3]);
    if (fy !== null) {
      const gran: WarMonthYearPickerFiscalGranularity =
        kind === 'Q' ? 'quarter' : kind === 'H' ? 'half' : 'month';
      const val = createFiscalValue(
        fy,
        num,
        { ...fiscalConfig, fiscalGranularity: gran },
        context.rangeEndInclusive,
      );
      if (val && (context.mode === 'fiscal' || autoSwitch)) {
        return { value: val, detectedMode: 'fiscal' };
      }
    }
    return { value: null };
  }

  // Try quarter: "Q3 2025", "2025 Q3", "Q3/25"
  const qFirst = /^Q([1-4])\s*[-/\s]?\s*(\d{2}|\d{4})$/i.exec(text);
  const qSecond = /^(\d{2}|\d{4})\s*[-/\s]?\s*Q([1-4])$/i.exec(text);
  if (qFirst || qSecond) {
    const qStr = qFirst ? qFirst[1] : qSecond?.[2];
    const yStr = qFirst ? qFirst[2] : qSecond?.[1];
    const q = Number(qStr);
    const y = yStr ? parseYearToken(yStr, context.twoDigitYearPivot) : null;
    if (y !== null) {
      const val = createQuarterValue(y, q, context.rangeEndInclusive);
      if (val && (context.mode === 'quarter' || autoSwitch)) {
        return { value: val, detectedMode: 'quarter' };
      }
    }
    return { value: null };
  }

  // Try half-year: "H1 2025", "2025 H2", "H2/25"
  const hFirst = /^H([1-2])\s*[-/\s]?\s*(\d{2}|\d{4})$/i.exec(text);
  const hSecond = /^(\d{2}|\d{4})\s*[-/\s]?\s*H([1-2])$/i.exec(text);
  if (hFirst || hSecond) {
    const hStr = hFirst ? hFirst[1] : hSecond?.[2];
    const yStr = hFirst ? hFirst[2] : hSecond?.[1];
    const h = Number(hStr);
    const y = yStr ? parseYearToken(yStr, context.twoDigitYearPivot) : null;
    if (y !== null) {
      const val = createHalfYearValue(y, h, context.rangeEndInclusive);
      if (val && (context.mode === 'half-year' || autoSwitch)) {
        return { value: val, detectedMode: 'half-year' };
      }
    }
    return { value: null };
  }

  // Try month-year: "Mar 2025", "March 2025", "03/2025", "03/25", "2025/03", "2025-3"
  const myNameFirst = /^([a-z]+)\s*[-/\s,]\s*(\d{2}|\d{4})$/i.exec(text);
  if (myNameFirst && myNameFirst[1] && myNameFirst[2]) {
    const m = parseMonthToken(myNameFirst[1]);
    const y = parseYearToken(myNameFirst[2], context.twoDigitYearPivot);
    if (m !== null && y !== null) {
      const val = createMonthYearValue(y, m, context.rangeEndInclusive);
      if (val && (context.mode === 'month-year' || autoSwitch)) {
        return { value: val, detectedMode: 'month-year' };
      }
    }
    return { value: null };
  }

  const myNumSlash = /^(\d{1,2})\s*[-/]\s*(\d{2}|\d{4})$/.exec(text);
  if (myNumSlash && myNumSlash[1] && myNumSlash[2]) {
    const m = Number(myNumSlash[1]);
    const y = parseYearToken(myNumSlash[2], context.twoDigitYearPivot);
    if (m >= 1 && m <= 12 && y !== null) {
      const val = createMonthYearValue(y, m, context.rangeEndInclusive);
      if (val && (context.mode === 'month-year' || autoSwitch)) {
        return { value: val, detectedMode: 'month-year' };
      }
    }
    return { value: null };
  }

  const myIsoLoose = /^(\d{4})\s*[-/]\s*(\d{1,2})$/.exec(text);
  if (myIsoLoose) {
    const y = Number(myIsoLoose[1]);
    const m = Number(myIsoLoose[2]);
    if (m >= 1 && m <= 12) {
      const val = createMonthYearValue(y, m, context.rangeEndInclusive);
      if (val && (context.mode === 'month-year' || autoSwitch)) {
        return { value: val, detectedMode: 'month-year' };
      }
    }
    return { value: null };
  }

  // Try year-only: 4 digits (or 2 digits when in year mode)
  if (/^\d{4}$/.test(text) || (context.mode === 'year' && /^\d{2}$/.test(text))) {
    const y = parseYearToken(text, context.twoDigitYearPivot);
    if (y !== null) {
      const val = createYearValue(y, context.rangeEndInclusive);
      if (val && (context.mode === 'year' || autoSwitch)) {
        return { value: val, detectedMode: 'year' };
      }
    }
    return { value: null };
  }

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

export function formatPickerDisplayValue(
  value: WarMonthYearPickerValue | null,
  fiscalLabelFormatter?: WarMonthYearPickerFiscalYearLabelFormatter | null,
  fiscalConfig?: WarMonthYearPickerFiscalConfig,
): string {
  if (!value) return '';
  switch (value.mode) {
    case 'month':
      return value.month ? (FULL_MONTH_NAMES[value.month - 1] ?? '') : '';
    case 'year':
      return value.year !== undefined ? String(value.year) : '';
    case 'month-year':
      return value.month && value.year !== undefined
        ? `${FULL_MONTH_NAMES[value.month - 1]} ${value.year}`
        : '';
    case 'quarter':
      return value.quarter && value.year !== undefined
        ? `Q${value.quarter} ${value.year}`
        : '';
    case 'half-year':
      return value.half && value.year !== undefined
        ? `H${value.half} ${value.year}`
        : '';
    case 'fiscal': {
      if (value.fiscalYear === undefined || value.fiscalPeriod === undefined) {
        return '';
      }
      const cfg = fiscalConfig ?? {
        fiscalYearStartMonth: 1,
        fiscalGranularity: value.fiscalGranularity ?? 'month',
        fiscalYearNaming: 'end',
      };
      const { calendarStartYear, calendarEndYear } = resolveFiscalCalendarYears(
        value.fiscalYear,
        cfg.fiscalYearStartMonth,
        cfg.fiscalYearNaming,
      );
      const fyLabel = fiscalLabelFormatter
        ? fiscalLabelFormatter(value.fiscalYear, calendarStartYear, calendarEndYear)
        : `FY ${value.fiscalYear}`;
      const pPrefix =
        value.fiscalGranularity === 'quarter'
          ? 'Q'
          : value.fiscalGranularity === 'half'
            ? 'H'
            : 'P';
      return `${fyLabel} ${pPrefix}${value.fiscalPeriod}`;
    }
  }
}

export function getInclusiveBounds(
  value: WarMonthYearPickerValue | null,
): { start: string; end: string } | null {
  if (!value || value.mode === 'month') return null;
  // Recompute inclusive end so comparison works regardless of rangeEndInclusive
  if (value.mode === 'year' && value.year !== undefined) {
    return {
      start: toIsoDate(value.year, 1, 1),
      end: toIsoDate(value.year, 12, 31),
    };
  }
  if (
    value.mode === 'month-year' &&
    value.year !== undefined &&
    value.month !== undefined
  ) {
    return {
      start: toIsoDate(value.year, value.month, 1),
      end: toIsoDate(value.year, value.month, daysInMonth(value.year, value.month)),
    };
  }
  if (
    value.mode === 'quarter' &&
    value.year !== undefined &&
    value.quarter !== undefined
  ) {
    const sm = (value.quarter - 1) * 3 + 1;
    const em = sm + 2;
    return {
      start: toIsoDate(value.year, sm, 1),
      end: toIsoDate(value.year, em, daysInMonth(value.year, em)),
    };
  }
  if (
    value.mode === 'half-year' &&
    value.year !== undefined &&
    value.half !== undefined
  ) {
    const sm = value.half === 1 ? 1 : 7;
    const em = value.half === 1 ? 6 : 12;
    return {
      start: toIsoDate(value.year, sm, 1),
      end: toIsoDate(value.year, em, daysInMonth(value.year, em)),
    };
  }
  if (value.start && value.end) {
    return { start: value.start, end: value.end };
  }
  return null;
}

export function isPeriodOutsideBounds(
  candidate: WarMonthYearPickerValue,
  minBounds: { start: string; end: string } | null,
  maxBounds: { start: string; end: string } | null,
  policy: WarMonthYearPickerPartialPeriodPolicy,
): boolean {
  if (candidate.mode === 'month') return false;
  if (minBounds && maxBounds && minBounds.start > maxBounds.end) {
    // Invalid configuration: min > max disables everything
    return true;
  }
  const cand = getInclusiveBounds(candidate);
  if (!cand) return false;

  if (minBounds) {
    // Completely before min
    if (cand.end < minBounds.start) return true;
    // Partially before min
    if (policy === 'disable' && cand.start < minBounds.start) return true;
  }
  if (maxBounds) {
    // Completely after max
    if (cand.start > maxBounds.end) return true;
    // Partially after max
    if (policy === 'disable' && cand.end > maxBounds.end) return true;
  }
  return false;
}
