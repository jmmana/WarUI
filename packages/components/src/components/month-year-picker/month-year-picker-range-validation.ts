import { type WarMonthYearPickerGranularity, type WarMonthYearPickerRangePoint, type WarMonthYearPickerRangeValue, rangePointToIndex, type WarMonthYearPickerDisabledInRange, compareRangePoints, computeInclusiveSpanLength } from './month-year-picker-range-points.js';

export function parseRangePointInput(
  raw: string,
  granularity: WarMonthYearPickerGranularity,
  isEnd: boolean,
): WarMonthYearPickerRangePoint | null {
  const text = raw.trim();
  if (!text) return null;
  if (granularity === 'year') {
    if (/^\d{4}$/.test(text)) {
      return { year: Number(text), month: isEnd ? 12 : 1 };
    }
    return null;
  }
  const iso = /^(\d{4})[-/](\d{1,2})$/.exec(text);
  if (iso && iso[1] && iso[2]) {
    const y = Number(iso[1]);
    const m = Number(iso[2]);
    if (m >= 1 && m <= 12) return { year: y, month: m };
  }
  const mY = /^(\d{1,2})[-/](\d{4})$/.exec(text);
  if (mY && mY[1] && mY[2]) {
    const m = Number(mY[1]);
    const y = Number(mY[2]);
    if (m >= 1 && m <= 12) return { year: y, month: m };
  }
  return null;
}


export function findDisabledMonthsInRange(
  range: WarMonthYearPickerRangeValue,
  disabledMonths: WarMonthYearPickerRangePoint[] | null,
  granularity: WarMonthYearPickerGranularity,
): WarMonthYearPickerRangePoint[] {
  if (!disabledMonths || disabledMonths.length === 0 || !range.start || !range.end) {
    return [];
  }
  const lo = rangePointToIndex(range.start, granularity);
  const hi = rangePointToIndex(range.end, granularity);
  return disabledMonths.filter((pt) => {
    const idx = rangePointToIndex(pt, granularity);
    return idx >= lo && idx <= hi;
  });
}


export interface RangeValidationOptions {
  granularity: WarMonthYearPickerGranularity;
  allowSingleUnitRange: boolean;
  minSpan: number | null;
  maxSpan: number | null;
  allowOpenEnd: boolean;
  allowOpenStart: boolean;
  minPoint: WarMonthYearPickerRangePoint | null;
  maxPoint: WarMonthYearPickerRangePoint | null;
  disabledMonths: WarMonthYearPickerRangePoint[] | null;
  disabledInRange: WarMonthYearPickerDisabledInRange;
}


/** Checks a single open-ended point against the min and max bounds. */
function validateOpenPoint(
  point: WarMonthYearPickerRangePoint,
  opts: RangeValidationOptions,
): { ok: boolean; reason?: string } {
  if (
    opts.minPoint &&
    compareRangePoints(point, opts.minPoint, opts.granularity) < 0
  ) {
    return { ok: false, reason: 'out-of-bounds' };
  }
  if (
    opts.maxPoint &&
    compareRangePoints(point, opts.maxPoint, opts.granularity) > 0
  ) {
    return { ok: false, reason: 'out-of-bounds' };
  }
  return { ok: true };
}

/** Tells whether either end of the range falls outside the min and max bounds. */
function isRangeOutOfBounds(
  start: WarMonthYearPickerRangePoint,
  end: WarMonthYearPickerRangePoint,
  opts: RangeValidationOptions,
): boolean {
  if (opts.minPoint) {
    if (
      compareRangePoints(start, opts.minPoint, opts.granularity) < 0 ||
      compareRangePoints(end, opts.minPoint, opts.granularity) < 0
    ) {
      return true;
    }
  }
  if (opts.maxPoint) {
    if (
      compareRangePoints(start, opts.maxPoint, opts.granularity) > 0 ||
      compareRangePoints(end, opts.maxPoint, opts.granularity) > 0
    ) {
      return true;
    }
  }
  return false;
}

/** Returns the violated span limit reason, or null when the span is acceptable. */
function checkSpanLimits(
  range: WarMonthYearPickerRangeValue,
  opts: RangeValidationOptions,
): string | null {
  const len = computeInclusiveSpanLength(range, opts.granularity);
  if (len === null) return null;
  const effectiveMin =
    opts.minSpan !== null &&
    opts.maxSpan !== null &&
    opts.minSpan > opts.maxSpan
      ? null
      : opts.minSpan;
  const effectiveMax =
    opts.minSpan !== null &&
    opts.maxSpan !== null &&
    opts.minSpan > opts.maxSpan
      ? null
      : opts.maxSpan;
  if (effectiveMin !== null && len < effectiveMin) return 'min-span';
  if (effectiveMax !== null && len > effectiveMax) return 'max-span';
  return null;
}

export function validateRange(
  range: WarMonthYearPickerRangeValue,
  opts: RangeValidationOptions,
): { ok: boolean; reason?: string; disabledInSpan?: WarMonthYearPickerRangePoint[] } {
  const { start, end } = range;
  if (!start && !end) {
    if (opts.allowOpenStart && opts.allowOpenEnd) return { ok: true };
    return { ok: false, reason: 'open-range-disallowed' };
  }
  if (start && !end) {
    if (!opts.allowOpenEnd) return { ok: false, reason: 'open-end-disallowed' };
    return validateOpenPoint(start, opts);
  }
  if (!start && end) {
    if (!opts.allowOpenStart) return { ok: false, reason: 'open-start-disallowed' };
    return validateOpenPoint(end, opts);
  }

  // Both start and end present
  if (!start || !end) return { ok: false, reason: 'invalid' };
  const cmp = compareRangePoints(start, end, opts.granularity);
  if (cmp > 0) return { ok: false, reason: 'reversed' };
  if (cmp === 0 && !opts.allowSingleUnitRange) {
    return { ok: false, reason: 'single-unit-disallowed' };
  }

  if (isRangeOutOfBounds(start, end, opts)) {
    return { ok: false, reason: 'out-of-bounds' };
  }

  const spanReason = checkSpanLimits(range, opts);
  if (spanReason) return { ok: false, reason: spanReason };

  const disabledInside = findDisabledMonthsInRange(
    range,
    opts.disabledMonths,
    opts.granularity,
  );
  if (disabledInside.length > 0 && opts.disabledInRange === 'block') {
    return {
      ok: false,
      reason: 'disabled-in-range',
      disabledInSpan: disabledInside,
    };
  }

  return { ok: true, disabledInSpan: disabledInside };
}
