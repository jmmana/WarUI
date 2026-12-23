import { type WarMonthYearPickerValue, type WarMonthYearPickerFiscalYearLabelFormatter, type WarMonthYearPickerFiscalConfig, FULL_MONTH_NAMES, resolveFiscalCalendarYears, toIsoDate, daysInMonth, type WarMonthYearPickerPartialPeriodPolicy } from './month-year-picker-model-fiscal.js';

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
