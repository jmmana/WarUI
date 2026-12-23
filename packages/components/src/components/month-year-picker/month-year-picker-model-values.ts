import { type WarMonthYearPickerFiscalYearNaming, type WarMonthYearPickerValue, pad2, toIsoDate, computeInclusiveAndExclusiveEnd, pad4, type WarMonthYearPickerFiscalGranularity, type WarMonthYearPickerFiscalConfig, resolveFiscalCalendarYears, addMonthsToYm } from './month-year-picker-model-fiscal.js';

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
  const { startYm, endYm, suffix } = computeSpanMonthsForCreateFiscalValue(config, fiscalPeriod, fiscalYear);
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


/** Computes span months for create fiscal value for createFiscalValue. */
function computeSpanMonthsForCreateFiscalValue(config: WarMonthYearPickerFiscalConfig, fiscalPeriod: number, fiscalYear: number) {
  const spanMonths = config.fiscalGranularity === 'quarter'
    ? 3
    : config.fiscalGranularity === 'half'
      ? 6
      : 1;
  const startMonthOffset = (fiscalPeriod - 1) * spanMonths;
  const { calendarStartYear } = resolveFiscalCalendarYears(
    fiscalYear,
    config.fiscalYearStartMonth,
    config.fiscalYearNaming
  );
  const startYm = addMonthsToYm(
    calendarStartYear,
    clampMonth(config.fiscalYearStartMonth),
    startMonthOffset
  );
  const endYm = addMonthsToYm(startYm.year, startYm.month, spanMonths - 1);
  const suffix = config.fiscalGranularity === 'quarter'
    ? `Q${fiscalPeriod}`
    : config.fiscalGranularity === 'half'
      ? `H${fiscalPeriod}`
      : `P${pad2(fiscalPeriod)}`;
  return { startYm, endYm, suffix };
}

export function serializeValue(value: WarMonthYearPickerValue | null): string {
  return value ? value.key : '';
}


/** Parses a fiscal period key such as FY2026-P01, FY2026-Q2 or FY2026-H1. */
function parseFiscalKey(
  trimmed: string,
  config: Partial<WarMonthYearPickerFiscalConfig>,
  rangeEndInclusive: boolean,
): WarMonthYearPickerValue | null {
  const fyMatch = /^FY(-?\d{4})-(P(0[1-9]|1[0-2])|Q([1-4])|H([1-2]))$/i.exec(
    trimmed,
  );
  if (!fyMatch) return null;
  const fiscalYear = Number(fyMatch[1]);
  const fiscalYearStartMonth = config.fiscalYearStartMonth ?? 1;
  const fiscalYearNaming = config.fiscalYearNaming ?? 'end';
  const parts: [string | undefined, WarMonthYearPickerFiscalGranularity][] = [
    [fyMatch[3], 'month'],
    [fyMatch[4], 'quarter'],
    [fyMatch[5], 'half'],
  ];
  for (const [period, fiscalGranularity] of parts) {
    if (period) {
      return createFiscalValue(
        fiscalYear,
        Number(period),
        { fiscalYearStartMonth, fiscalGranularity, fiscalYearNaming },
        rangeEndInclusive,
      );
    }
  }
  return null;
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

  return parseFiscalKey(trimmed, config, rangeEndInclusive);
}
