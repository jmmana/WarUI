import type { WarMonthYearPickerGranularity } from './month-year-picker-range.js';
import { FULL_MONTH_NAMES, SHORT_MONTH_NAMES } from './month-year-picker-model.js';
import { type WarMonthYearPickerMultiValueInput, type WarMonthYearPickerValueOrder, type WarMonthYearPickerMultiValueItem, normalizeMultiItem, multiItemKey, multiItemIndex, type WarMonthYearPickerValueFormat, type WarMonthYearPickerMultiChipFormatter, type WarMonthYearPickerMultiPeriodShortcut, type WarMonthYearPickerMultiValidity } from './month-year-picker-multi-values.js';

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
