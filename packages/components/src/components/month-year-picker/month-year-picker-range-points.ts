import { FULL_MONTH_NAMES, pad4, pad2 } from './month-year-picker-model.js';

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
