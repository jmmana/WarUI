import type { WarMonthYearPickerGranularity } from './month-year-picker-range.js';
import { pad4, pad2 } from './month-year-picker-model.js';

export interface WarMonthYearPickerMultiValueItem {
  year: number;
  month?: number;
}


export type WarMonthYearPickerMultiValueInput =
  | WarMonthYearPickerMultiValueItem
  | string;


export type WarMonthYearPickerValueOrder = 'chronological' | 'selection';

export type WarMonthYearPickerValueFormat = 'object' | 'iso-string';

export type WarMonthYearPickerMaxBehavior =
  | 'block'
  | 'replace-oldest'
  | 'replace-newest';

export type WarMonthYearPickerMinEnforcement = 'validate' | 'prevent-deselect';

export type WarMonthYearPickerDisplayMode =
  | 'chips'
  | 'summary'
  | 'chips-with-overflow';

export type WarMonthYearPickerChipVariant = 'filled' | 'outlined' | 'soft';

export type WarMonthYearPickerClearPlacement = 'input' | 'header' | 'footer';

export type WarMonthYearPickerSelectAllScope = 'page' | 'year';

export type WarMonthYearPickerSelectionModel = 'toggle' | 'modifier';

export type WarMonthYearPickerCommitMode = 'immediate' | 'apply';

export type WarMonthYearPickerPresetMode = 'replace' | 'merge';

export type WarMonthYearPickerMultiSource =
  | 'click'
  | 'keyboard'
  | 'chip'
  | 'bulk'
  | 'preset'
  | 'api'
  | 'form-reset';


export interface WarMonthYearPickerMultiPreset {
  id: string;
  label: string;
  resolve: (refDate: Date) => WarMonthYearPickerMultiValueInput[];
}


export type WarMonthYearPickerMultiChipFormatter = (
  item: WarMonthYearPickerMultiValueItem,
  locale: string,
) => string;


export type WarMonthYearPickerMultiBeforeToggleFn = (detail: {
  added: WarMonthYearPickerMultiValueItem[];
  removed: WarMonthYearPickerMultiValueItem[];
  next: WarMonthYearPickerMultiValueItem[];
  source: WarMonthYearPickerMultiSource;
}) => boolean;


export type WarMonthYearPickerMultiItemDisabledFn = (
  item: WarMonthYearPickerMultiValueItem,
) => boolean;


export interface WarMonthYearPickerMultiValidity {
  valid: boolean;
  valueMissing: boolean;
  rangeUnderflow: boolean;
  rangeOverflow: boolean;
  /** In single mode: the value is blocked by something other than the limits. */
  customError?: boolean;
}


export interface WarMonthYearPickerMultiApiOptions {
  force?: boolean;
  silent?: boolean;
  announce?: boolean;
}


export interface WarMonthYearPickerMultiApiResult {
  selection: WarMonthYearPickerMultiValueItem[];
  rejected: { item: WarMonthYearPickerMultiValueItem; reason: string }[];
}


export interface WarMonthYearPickerMultiPeriodShortcut {
  id: string;
  label: string;
  months: number[];
}


export function multiItemKey(
  item: WarMonthYearPickerMultiValueItem,
  granularity: WarMonthYearPickerGranularity,
): string {
  if (granularity === 'year') return pad4(item.year);
  return `${pad4(item.year)}-${pad2(item.month ?? 1)}`;
}


export function multiItemIndex(
  item: WarMonthYearPickerMultiValueItem,
  granularity: WarMonthYearPickerGranularity,
): number {
  if (granularity === 'year') return item.year;
  return item.year * 12 + ((item.month ?? 1) - 1);
}


export function indexToMultiItem(
  idx: number,
  granularity: WarMonthYearPickerGranularity,
): WarMonthYearPickerMultiValueItem {
  if (granularity === 'year') return { year: idx };
  const year = Math.floor(idx / 12);
  const month = (((idx % 12) + 12) % 12) + 1;
  return { year, month };
}


export function normalizeMultiItem(
  raw: WarMonthYearPickerMultiValueInput,
  granularity: WarMonthYearPickerGranularity,
): WarMonthYearPickerMultiValueItem | null {
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (granularity === 'year') {
      const m = /^(-?\d{4})(?:-\d{2})?$/.exec(trimmed);
      if (m && m[1]) return { year: Number(m[1]) };
      return null;
    }
    const m = /^(-?\d{4})-(0[1-9]|1[0-2])$/.exec(trimmed);
    if (m && m[1] && m[2]) {
      return { year: Number(m[1]), month: Number(m[2]) };
    }
    return null;
  }
  if (!raw || typeof raw !== 'object' || !Number.isInteger(raw.year)) {
    return null;
  }
  if (granularity === 'year') {
    return { year: raw.year };
  }
  const month = raw.month;
  if (
    typeof month !== 'number' ||
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12
  ) {
    return null;
  }
  return { year: raw.year, month };
}
