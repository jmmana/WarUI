import {
  FULL_MONTH_NAMES,
  SHORT_MONTH_NAMES,
  pad2,
  pad4,
} from './month-year-picker-model.js';
import type { WarMonthYearPickerGranularity } from './month-year-picker-range.js';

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

export function normalizeMultiList(
  raw:
    | WarMonthYearPickerMultiValueInput[]
    | WarMonthYearPickerMultiValueInput
    | null
    | undefined,
  granularity: WarMonthYearPickerGranularity,
  order: WarMonthYearPickerValueOrder,
): WarMonthYearPickerMultiValueItem[] {
  if (raw === null || raw === undefined) return [];
  const arr = Array.isArray(raw) ? raw : [raw];
  const seen = new Set<string>();
  const out: WarMonthYearPickerMultiValueItem[] = [];
  for (const entry of arr) {
    const item = normalizeMultiItem(entry, granularity);
    if (!item) continue;
    const key = multiItemKey(item, granularity);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  if (order === 'chronological') {
    out.sort(
      (a, b) =>
        multiItemIndex(a, granularity) - multiItemIndex(b, granularity),
    );
  }
  return out;
}

export function formatMultiOutput(
  items: WarMonthYearPickerMultiValueItem[],
  granularity: WarMonthYearPickerGranularity,
  format: WarMonthYearPickerValueFormat,
): (WarMonthYearPickerMultiValueItem | string)[] {
  if (format === 'iso-string') {
    return items.map((i) => multiItemKey(i, granularity));
  }
  return items.map((i) =>
    granularity === 'year'
      ? { year: i.year }
      : { year: i.year, month: i.month ?? 1 },
  );
}

export function formatMultiChipLabel(
  item: WarMonthYearPickerMultiValueItem,
  granularity: WarMonthYearPickerGranularity,
  includeYear: boolean,
  monthFormat: 'short' | 'long' | 'numeric',
  locale: string,
  customFormatter?: WarMonthYearPickerMultiChipFormatter | null,
): string {
  if (customFormatter) {
    return customFormatter(item, locale || 'en-US');
  }
  if (granularity === 'year') return String(item.year);
  const m = item.month ?? 1;
  let monthText: string;
  if (locale) {
    try {
      const dt = new Date(Date.UTC(item.year, m - 1, 15));
      monthText = new Intl.DateTimeFormat(locale, {
        month: monthFormat,
        timeZone: 'UTC',
      }).format(dt);
    } catch {
      monthText =
        monthFormat === 'long'
          ? (FULL_MONTH_NAMES[m - 1] ?? '')
          : monthFormat === 'numeric'
            ? String(m)
            : (SHORT_MONTH_NAMES[m - 1] ?? '');
    }
  } else {
    monthText =
      monthFormat === 'long'
        ? (FULL_MONTH_NAMES[m - 1] ?? '')
        : monthFormat === 'numeric'
          ? String(m)
          : (SHORT_MONTH_NAMES[m - 1] ?? '');
  }
  return includeYear ? `${monthText} ${item.year}` : monthText;
}

export function formatMultiAccessibleLabel(
  item: WarMonthYearPickerMultiValueItem,
  granularity: WarMonthYearPickerGranularity,
  locale: string,
): string {
  if (granularity === 'year') return String(item.year);
  const m = item.month ?? 1;
  if (locale) {
    try {
      const dt = new Date(Date.UTC(item.year, m - 1, 15));
      return new Intl.DateTimeFormat(locale, {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(dt);
    } catch {
      // fall through
    }
  }
  return `${FULL_MONTH_NAMES[m - 1] ?? ''} ${item.year}`;
}

export function defaultPeriodShortcuts(
  fiscalYearStartMonth: number,
): WarMonthYearPickerMultiPeriodShortcut[] {
  const start = Math.min(12, Math.max(1, fiscalYearStartMonth));
  const seq = (offset: number, len: number): number[] =>
    Array.from({ length: len }, (_, i) => ((start - 1 + offset + i) % 12) + 1);
  return [
    { id: 'q1', label: 'Q1', months: seq(0, 3) },
    { id: 'q2', label: 'Q2', months: seq(3, 3) },
    { id: 'q3', label: 'Q3', months: seq(6, 3) },
    { id: 'q4', label: 'Q4', months: seq(9, 3) },
    { id: 'h1', label: 'H1', months: seq(0, 6) },
    { id: 'h2', label: 'H2', months: seq(6, 6) },
  ];
}

export function computeMultiValidity(
  count: number,
  required: boolean,
  minSelections: number | null,
  maxSelections: number | null,
): WarMonthYearPickerMultiValidity {
  const valueMissing = required && count === 0;
  const rangeUnderflow =
    minSelections !== null && count < minSelections;
  const rangeOverflow =
    maxSelections !== null && count > maxSelections;
  return {
    valid: !valueMissing && !rangeUnderflow && !rangeOverflow,
    valueMissing,
    rangeUnderflow,
    rangeOverflow,
  };
}

export function multiListEquals(
  a: WarMonthYearPickerMultiValueItem[],
  b: WarMonthYearPickerMultiValueItem[],
  granularity: WarMonthYearPickerGranularity,
): boolean {
  if (a.length !== b.length) return false;
  const keysA = new Set(a.map((i) => multiItemKey(i, granularity)));
  for (const item of b) {
    if (!keysA.has(multiItemKey(item, granularity))) return false;
  }
  return true;
}
