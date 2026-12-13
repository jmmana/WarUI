import type {
  WarMonthYearPickerTemplateResult,
  WarMonthYearPickerView,
} from './month-year-picker-model.js';

export type WarMonthYearPickerNavDirection = 'prev' | 'next' | 'jump';

export type WarMonthYearPickerNavKind =
  | 'step'
  | 'fast'
  | 'today'
  | 'select'
  | 'scroll'
  | 'gesture'
  | 'api';

export type WarMonthYearPickerHeaderMode = 'label' | 'selects';

export type WarMonthYearPickerTodayButtonMode = 'navigate' | 'select';

export type WarMonthYearPickerYearSelectOrder = 'asc' | 'desc';

export type WarMonthYearPickerYearListMode = 'grid' | 'infinite' | 'paged';

export type WarMonthYearPickerPageOrientation = 'horizontal' | 'vertical';

export type WarMonthYearPickerOpenTo =
  | 'auto'
  | 'value'
  | 'today'
  | 'initialViewDate';

export type WarMonthYearPickerPanelStep = 'one' | 'all';

export type WarMonthYearPickerAnimation = 'none' | 'slide' | 'fade';

export type WarMonthYearPickerNavAction =
  | 'prevPage'
  | 'nextPage'
  | 'fastPrev'
  | 'fastNext'
  | 'zoomOut'
  | 'zoomIn';

export type WarMonthYearPickerNavStepMap = Partial<
  Record<WarMonthYearPickerView, number>
>;

export type WarMonthYearPickerKeyBindings = Partial<
  Record<WarMonthYearPickerNavAction, string>
>;

export interface WarMonthYearPickerYearSelectRange {
  start: number;
  end: number;
  relative?: boolean;
}

export interface WarMonthYearPickerVisibleRange {
  startYear: number;
  startMonth: number;
  endYear: number;
  endMonth: number;
}

export interface WarMonthYearPickerNavigateDetail {
  from: { year: number; month: number };
  to: { year: number; month: number };
  direction: WarMonthYearPickerNavDirection;
  kind: WarMonthYearPickerNavKind;
  view: WarMonthYearPickerView;
  viewYear: number;
  viewDate: string;
  panelIndex?: number;
}

export interface WarMonthYearPickerHeaderTemplateContext {
  view: WarMonthYearPickerView;
  visibleRange: WarMonthYearPickerVisibleRange;
  title: string;
  canPrev: boolean;
  canNext: boolean;
  canFastPrev: boolean;
  canFastNext: boolean;
  prev: () => void;
  next: () => void;
  fastPrev: () => void;
  fastNext: () => void;
  zoomOut: () => void;
  today: () => void;
}

export type WarMonthYearPickerHeaderTemplateFn = (
  ctx: WarMonthYearPickerHeaderTemplateContext,
) => WarMonthYearPickerTemplateResult;

export type WarMonthYearPickerIconRenderFn =
  () => WarMonthYearPickerTemplateResult | string;

export type WarMonthYearPickerDateDisabledFn = (
  year: number,
  month: number,
) => boolean;

export const MYP_SWIPE_THRESHOLD_PX = 40;
export const MYP_SKIP_DISABLED_MAX_STEPS = 200;

export function mypDefaultNavStep(
  view: WarMonthYearPickerView,
  yearsPerPage: number,
): number {
  switch (view) {
    case 'month':
      return 1;
    case 'year':
      return yearsPerPage > 0 ? yearsPerPage : 10;
    case 'decade':
      return 100;
    case 'century':
      return 1000;
  }
}

export function mypResolveNavStep(
  view: WarMonthYearPickerView,
  stepMap: WarMonthYearPickerNavStepMap | null | undefined,
  yearsPerPage: number,
): number {
  const fallback = mypDefaultNavStep(view, yearsPerPage);
  const custom = stepMap?.[view];
  if (custom === undefined) return fallback;
  if (!Number.isInteger(custom) || custom <= 0) {
    console.warn(
      `[war-month-year-picker] Invalid navigationStep (${String(custom)}) for "${view}" view; using default (${String(fallback)}).`,
    );
    return fallback;
  }
  return custom;
}

export function mypDefaultFastNavStep(view: WarMonthYearPickerView): number {
  switch (view) {
    case 'month':
      return 10;
    case 'year':
      return 100;
    case 'decade':
      return 1000;
    case 'century':
      return 1000;
  }
}

export function mypResolveFastNavStep(
  view: WarMonthYearPickerView,
  stepMap: WarMonthYearPickerNavStepMap | null | undefined,
): number {
  const fallback = mypDefaultFastNavStep(view);
  const custom = stepMap?.[view];
  if (custom === undefined) return fallback;
  if (!Number.isInteger(custom) || custom <= 0) {
    console.warn(
      `[war-month-year-picker] Invalid fastNavStep (${String(custom)}) for "${view}" view; using default (${String(fallback)}).`,
    );
    return fallback;
  }
  return custom;
}

export function mypResolveYearSelectOptions(
  range: WarMonthYearPickerYearSelectRange | null | undefined,
  order: WarMonthYearPickerYearSelectOrder,
  todayYear: number,
  minYear: number | null,
  maxYear: number | null,
): { years: number[]; empty: boolean } {
  let start = range
    ? range.relative
      ? todayYear + range.start
      : range.start
    : todayYear - 50;
  let end = range
    ? range.relative
      ? todayYear + range.end
      : range.end
    : todayYear + 50;

  if (start > end) {
    const tmp = start;
    start = end;
    end = tmp;
  }

  if (minYear !== null) start = Math.max(start, minYear);
  if (maxYear !== null) end = Math.min(end, maxYear);

  if (start > end) {
    console.warn(
      '[war-month-year-picker] Year dropdown range has no years within minDate/maxDate bounds.',
    );
    return { years: [], empty: true };
  }

  const years: number[] = [];
  if (order === 'desc') {
    for (let y = end; y >= start; y--) years.push(y);
  } else {
    for (let y = start; y <= end; y++) years.push(y);
  }
  return { years, empty: false };
}

export function mypFormatNavMessage(
  template: string | undefined,
  fallback: string,
  vars: Record<string, string | number>,
): string {
  const raw = template ?? fallback;
  return raw.replace(/\{(\w+)\}/g, (_m, k: string) =>
    vars[k] !== undefined ? String(vars[k]) : `{${k}}`,
  );
}

export function mypMatchesKeyBinding(
  event: KeyboardEvent,
  binding: string | undefined,
): boolean {
  if (!binding) return false;
  const parts = binding.split('+').map((p) => p.trim().toLowerCase());
  const key = parts[parts.length - 1] ?? '';
  const needCtrl = parts.includes('ctrl') || parts.includes('control');
  const needShift = parts.includes('shift');
  const needAlt = parts.includes('alt');
  const needMeta = parts.includes('meta') || parts.includes('cmd');
  return (
    event.key.toLowerCase() === key &&
    event.ctrlKey === needCtrl &&
    event.shiftKey === needShift &&
    event.altKey === needAlt &&
    event.metaKey === needMeta
  );
}

export function mypParseViewDate(
  input: Date | string | { year: number; month?: number } | null | undefined,
): { year: number; month: number } | null {
  if (input === null || input === undefined) return null;
  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) return null;
    return { year: input.getFullYear(), month: input.getMonth() + 1 };
  }
  if (typeof input === 'string') {
    const trimmed = input.trim();
    const m = /^(\d{1,4})(?:-(\d{1,2}))?(?:-\d{1,2})?$/.exec(trimmed);
    if (!m) return null;
    const year = Number(m[1]);
    const month = m[2] ? Number(m[2]) : 1;
    if (!Number.isInteger(year) || year < 1 || year > 9999) return null;
    if (!Number.isInteger(month) || month < 1 || month > 12) return null;
    return { year, month };
  }
  if (typeof input === 'object' && typeof input.year === 'number') {
    const year = input.year;
    const month = input.month ?? 1;
    if (!Number.isInteger(year) || year < 1 || year > 9999) return null;
    if (!Number.isInteger(month) || month < 1 || month > 12) return null;
    return { year, month };
  }
  return null;
}

export function mypFormatYearMonth(year: number, month: number): string {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}`;
}
