import {
  FULL_MONTH_NAMES,
  SHORT_MONTH_NAMES,
  type WarMonthYearPickerTemplateResult,
  type WarMonthYearPickerView,
} from './month-year-picker-model.js';

export type WarMonthYearPickerViewTransition = 'none' | 'fade' | 'zoom';
export type WarMonthYearPickerPagingTransition = 'none' | 'slide';
export type WarMonthYearPickerReopenBehavior = 'reset' | 'resume';
export type WarMonthYearPickerInterruptPolicy = 'cancel' | 'queue' | 'ignore';

export interface WarMonthYearPickerActivePeriod {
  year: number;
  month?: number;
}

export interface WarMonthYearPickerViewCellContext {
  view: WarMonthYearPickerView;
  period: { year: number; month?: number; endYear?: number };
  label: string;
  isDisabled: boolean;
  isSelected: boolean;
  isToday: boolean;
  isPartial: boolean;
  isAdjacent: boolean;
}

export type WarMonthYearPickerHeaderFormatFn = (ctx: {
  view: WarMonthYearPickerView;
  periodStart: number;
  periodEnd: number;
  locale: string;
}) => string;

export type WarMonthYearPickerCellTemplateFn = (
  ctx: WarMonthYearPickerViewCellContext,
) => string | WarMonthYearPickerTemplateResult;

export type WarMonthYearPickerCellClassFn = (
  ctx: WarMonthYearPickerViewCellContext,
) => string;

export type WarMonthYearPickerColumnsByView = Partial<
  Record<WarMonthYearPickerView, number>
>;

export type WarMonthYearPickerViewAnnouncementFormatFn = (ctx: {
  view: WarMonthYearPickerView;
  label: string;
  locale: string;
}) => string;

export const VIEW_HIERARCHY: readonly WarMonthYearPickerView[] = [
  'month',
  'year',
  'decade',
  'century',
];

export function isPickerView(value: unknown): value is WarMonthYearPickerView {
  return (
    typeof value === 'string' &&
    (VIEW_HIERARCHY as readonly string[]).includes(value)
  );
}

export function viewRank(view: WarMonthYearPickerView): number {
  return VIEW_HIERARCHY.indexOf(view);
}

export function clampViewToBounds(
  view: WarMonthYearPickerView,
  deepest: WarMonthYearPickerView,
  topmost: WarMonthYearPickerView,
): WarMonthYearPickerView {
  const minR = viewRank(deepest);
  const maxR = Math.max(minR, viewRank(topmost));
  const r = Math.min(maxR, Math.max(minR, viewRank(view)));
  return VIEW_HIERARCHY[r] ?? 'month';
}

export function broaderView(
  view: WarMonthYearPickerView,
  topmost: WarMonthYearPickerView,
): WarMonthYearPickerView | null {
  const r = viewRank(view);
  const maxR = viewRank(topmost);
  if (r >= maxR) return null;
  return VIEW_HIERARCHY[r + 1] ?? null;
}

export function deeperView(
  view: WarMonthYearPickerView,
  deepest: WarMonthYearPickerView,
): WarMonthYearPickerView | null {
  const r = viewRank(view);
  const minR = viewRank(deepest);
  if (r <= minR) return null;
  return VIEW_HIERARCHY[r - 1] ?? null;
}

export function mypFormatLocaleNumber(
  num: number,
  locale: string,
  numberingSystem: string,
): string {
  if (!locale && !numberingSystem) return String(num);
  try {
    const loc = locale || 'en-US';
    const opts: Intl.NumberFormatOptions = { useGrouping: false };
    if (numberingSystem) {
      (opts as Record<string, unknown>).numberingSystem = numberingSystem;
    }
    return new Intl.NumberFormat(loc, opts).format(num);
  } catch {
    return String(num);
  }
}

export function formatLocaleMonth(
  year: number,
  month: number,
  locale: string,
  style: 'short' | 'long' = 'short',
): string {
  if (!locale) {
    return style === 'long'
      ? (FULL_MONTH_NAMES[month - 1] ?? '')
      : (SHORT_MONTH_NAMES[month - 1] ?? '');
  }
  try {
    const dt = new Date(Date.UTC(year, month - 1, 15));
    return new Intl.DateTimeFormat(locale, {
      month: style,
      timeZone: 'UTC',
    }).format(dt);
  } catch {
    console.warn(
      `[war-month-year-picker] Unavailable locale "${locale}"; falling back to en-US.`,
    );
    return style === 'long'
      ? (FULL_MONTH_NAMES[month - 1] ?? '')
      : (SHORT_MONTH_NAMES[month - 1] ?? '');
  }
}

export function formatLocaleYearRange(
  startYear: number,
  endYear: number,
  locale: string,
  numberingSystem: string,
): string {
  const s = mypFormatLocaleNumber(startYear, locale, numberingSystem);
  const e = mypFormatLocaleNumber(endYear, locale, numberingSystem);
  return `${s}–${e}`;
}

export function mypIsRtlLocale(locale: string, explicitDir: string): boolean {
  if (explicitDir === 'rtl') return true;
  if (explicitDir === 'ltr') return false;
  const base = locale.split('-')[0]?.toLowerCase() ?? '';
  return base === 'ar' || base === 'he' || base === 'fa' || base === 'ur';
}

export function sanitizeHeaderHtml(raw: string): string {
  return raw
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]*>/g, '');
}
