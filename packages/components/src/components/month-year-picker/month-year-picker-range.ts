import { FULL_MONTH_NAMES, pad2, pad4 } from './month-year-picker-model.js';

export type WarMonthYearPickerSelectionMode = 'single' | 'range' | 'multiple';
export type WarMonthYearPickerGranularity = 'month' | 'year';
export type WarMonthYearPickerReverseSelection = 'swap' | 'reject' | 'reset';
export type WarMonthYearPickerDisabledInRange = 'block' | 'allow';
export type WarMonthYearPickerPanelNavigation = 'linked' | 'independent';
export type WarMonthYearPickerRangeEditMode = 'auto' | 'endpoint';
export type WarMonthYearPickerRangeEndpoint = 'start' | 'end';

export interface WarMonthYearPickerRangePoint {
  year: number;
  month: number;
}

export interface WarMonthYearPickerRangeValue {
  start: WarMonthYearPickerRangePoint | null;
  end: WarMonthYearPickerRangePoint | null;
}

export interface WarMonthYearPickerRangePreset {
  id: string;
  label: string;
  resolve: (refDate: Date) => WarMonthYearPickerRangeValue;
}

export type WarMonthYearPickerSpanLengthFormatter = (
  count: number,
  unit: WarMonthYearPickerGranularity,
  state: 'ok' | 'under-min' | 'over-max',
) => string;

export type WarMonthYearPickerAnnouncementFormatter = (
  template: string,
  data: { start: string; end: string; length: number },
) => string;

export function rangePointToIndex(
  pt: WarMonthYearPickerRangePoint,
  granularity: WarMonthYearPickerGranularity,
): number {
  return granularity === 'year' ? pt.year : pt.year * 12 + (pt.month - 1);
}

export function indexToRangePoint(
  idx: number,
  granularity: WarMonthYearPickerGranularity,
  isEnd = false,
): WarMonthYearPickerRangePoint {
  if (granularity === 'year') {
    return { year: idx, month: isEnd ? 12 : 1 };
  }
  const year = Math.floor(idx / 12);
  const month = (((idx % 12) + 12) % 12) + 1;
  return { year, month };
}

export function compareRangePoints(
  a: WarMonthYearPickerRangePoint,
  b: WarMonthYearPickerRangePoint,
  granularity: WarMonthYearPickerGranularity,
): number {
  return (
    rangePointToIndex(a, granularity) - rangePointToIndex(b, granularity)
  );
}

export function rangePointsEqual(
  a: WarMonthYearPickerRangePoint | null,
  b: WarMonthYearPickerRangePoint | null,
  granularity: WarMonthYearPickerGranularity,
): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return compareRangePoints(a, b, granularity) === 0;
}

export function rangeValuesEqual(
  a: WarMonthYearPickerRangeValue | null,
  b: WarMonthYearPickerRangeValue | null,
  granularity: WarMonthYearPickerGranularity,
): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return (
    rangePointsEqual(a.start, b.start, granularity) &&
    rangePointsEqual(a.end, b.end, granularity)
  );
}

export function computeInclusiveSpanLength(
  range: WarMonthYearPickerRangeValue,
  granularity: WarMonthYearPickerGranularity,
): number | null {
  if (!range.start || !range.end) return null;
  const diff =
    rangePointToIndex(range.end, granularity) -
    rangePointToIndex(range.start, granularity);
  return diff >= 0 ? diff + 1 : null;
}

export function normalizePointForGranularity(
  pt: WarMonthYearPickerRangePoint,
  granularity: WarMonthYearPickerGranularity,
  isEnd: boolean,
): WarMonthYearPickerRangePoint {
  if (granularity === 'year') {
    return { year: pt.year, month: isEnd ? 12 : 1 };
  }
  return { year: pt.year, month: pt.month };
}

export function snapRangeToStep(
  range: WarMonthYearPickerRangeValue,
  spanStep: number,
  stepAnchorMonth: number,
  granularity: WarMonthYearPickerGranularity,
): WarMonthYearPickerRangeValue {
  if (spanStep <= 1) return range;
  const anchorOffset = granularity === 'year' ? 0 : stepAnchorMonth - 1;

  const snapStart = (
    pt: WarMonthYearPickerRangePoint,
  ): WarMonthYearPickerRangePoint => {
    const idx = rangePointToIndex(pt, granularity);
    const shifted = idx - anchorOffset;
    const block = Math.floor(shifted / spanStep) * spanStep + anchorOffset;
    return indexToRangePoint(block, granularity, false);
  };

  const snapEnd = (
    pt: WarMonthYearPickerRangePoint,
  ): WarMonthYearPickerRangePoint => {
    const idx = rangePointToIndex(pt, granularity);
    const shifted = idx - anchorOffset;
    const blockEnd =
      Math.floor(shifted / spanStep) * spanStep + spanStep - 1 + anchorOffset;
    return indexToRangePoint(blockEnd, granularity, true);
  };

  return {
    start: range.start ? snapStart(range.start) : null,
    end: range.end ? snapEnd(range.end) : null,
  };
}

export function formatRangePointLabel(
  pt: WarMonthYearPickerRangePoint | null,
  granularity: WarMonthYearPickerGranularity,
): string {
  if (!pt) return 'Open';
  if (granularity === 'year') return String(pt.year);
  return `${FULL_MONTH_NAMES[pt.month - 1] ?? ''} ${pt.year}`;
}

export function formatRangePointInput(
  pt: WarMonthYearPickerRangePoint | null,
  granularity: WarMonthYearPickerGranularity,
): string {
  if (!pt) return '';
  if (granularity === 'year') return pad4(pt.year);
  return `${pad4(pt.year)}-${pad2(pt.month)}`;
}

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
    if (
      opts.minPoint &&
      compareRangePoints(start, opts.minPoint, opts.granularity) < 0
    ) {
      return { ok: false, reason: 'out-of-bounds' };
    }
    if (
      opts.maxPoint &&
      compareRangePoints(start, opts.maxPoint, opts.granularity) > 0
    ) {
      return { ok: false, reason: 'out-of-bounds' };
    }
    return { ok: true };
  }
  if (!start && end) {
    if (!opts.allowOpenStart) return { ok: false, reason: 'open-start-disallowed' };
    if (
      opts.minPoint &&
      compareRangePoints(end, opts.minPoint, opts.granularity) < 0
    ) {
      return { ok: false, reason: 'out-of-bounds' };
    }
    if (
      opts.maxPoint &&
      compareRangePoints(end, opts.maxPoint, opts.granularity) > 0
    ) {
      return { ok: false, reason: 'out-of-bounds' };
    }
    return { ok: true };
  }

  // Both start and end present
  if (!start || !end) return { ok: false, reason: 'invalid' };
  const cmp = compareRangePoints(start, end, opts.granularity);
  if (cmp > 0) return { ok: false, reason: 'reversed' };
  if (cmp === 0 && !opts.allowSingleUnitRange) {
    return { ok: false, reason: 'single-unit-disallowed' };
  }

  if (opts.minPoint) {
    if (
      compareRangePoints(start, opts.minPoint, opts.granularity) < 0 ||
      compareRangePoints(end, opts.minPoint, opts.granularity) < 0
    ) {
      return { ok: false, reason: 'out-of-bounds' };
    }
  }
  if (opts.maxPoint) {
    if (
      compareRangePoints(start, opts.maxPoint, opts.granularity) > 0 ||
      compareRangePoints(end, opts.maxPoint, opts.granularity) > 0
    ) {
      return { ok: false, reason: 'out-of-bounds' };
    }
  }

  const len = computeInclusiveSpanLength(range, opts.granularity);
  if (len !== null) {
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
    if (effectiveMin !== null && len < effectiveMin) {
      return { ok: false, reason: 'min-span' };
    }
    if (effectiveMax !== null && len > effectiveMax) {
      return { ok: false, reason: 'max-span' };
    }
  }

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
