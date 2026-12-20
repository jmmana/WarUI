import type { DateTimePickerHost } from './date-time-picker-host.js';
import { DAY_MS, dayProblem, dayWall, isoDay } from './day-rules.js';
import { DEFAULT_VIOLATION_MESSAGES, resolveRelativeBound, spanDays } from './range-bounds.js';
import { EMPTY_RANGE } from './range-selection.js';
import type { RangeRules, WarDateTimePickerRange } from './range-selection.js';
import { formatTodayWall } from './date-time-picker-formatting.js';
import { handleRules } from './date-time-picker-constraints.js';
import { getFormatLocale } from './date-time-picker-locale.js';

/** Executes reevaluateBounds for WarDateTimePicker. */
export function handleReevaluateBounds(host: DateTimePickerHost): void {
  const today = isoDay(formatTodayWall(host));
  if (host.minRelative)
    host.min = resolveRelativeBound(host.minRelative, today);
  if (host.maxRelative)
    host.max = resolveRelativeBound(host.maxRelative, today);
}

/** Executes getSpanLength for WarDateTimePicker. */
export function getSpanLength(host: DateTimePickerHost, range = host.rangeValue ?? EMPTY_RANGE): number {
  if (!range.start || !range.end) return range.start ? 1 : 0;
  return spanDays(
    range.start,
    range.end,
    host.spanExcludesDisabled
      ? (d) => dayProblem(dayWall(d) ?? 0, handleRules(host)) !== undefined
      : undefined,
  );
}

/** Executes spanProblem for WarDateTimePicker. */
export function handleSpanProblem(host: DateTimePickerHost, range: WarDateTimePickerRange): string | undefined {
  if (!range.start || !range.end) return undefined;
  const len = host.getSpanLength(range);
  const min = host.minSpanFor?.(range.start) ?? undefined;
  const max = host.maxSpanFor?.(range.start) ?? undefined;
  if (min !== undefined && len < min) return 'min-length';
  if (max !== undefined && len > max) return 'max-length';
  if (host.spanExcludesDisabled) {
    if (host.minRangeLength !== undefined && len < host.minRangeLength)
      return 'min-length';
    if (host.maxRangeLength !== undefined && len > host.maxRangeLength)
      return 'max-length';
  }
  return undefined;
}

/** Executes getRangeError for WarDateTimePicker. */
export function getRangeError(host: DateTimePickerHost): string | undefined {
  const code = host.rangeProblem ?? host.timeProblem;
  if (!code || host.errorDisplay === 'none') return undefined;
  const when = host.validateOn ?? 'change';
  if (when === 'blur' && !host.isTouched && !host.submitted) return undefined;
  if (when === 'submit' && !host.submitted) return undefined;
  const locale = getFormatLocale(host) ?? 'en';
  return (
    host.messageResolver?.(code, { locale }) ??
    (typeof host.messages?.[code as 'required'] === 'string'
      ? (host.messages[code as 'required'] as string)
      : undefined) ??
    DEFAULT_VIOLATION_MESSAGES[code] ??
    code
  );
}

/** Executes rangeRules for WarDateTimePicker. */
export function handleRangeRules(host: DateTimePickerHost): RangeRules {
  return {
    minLength: host.spanExcludesDisabled ? undefined : host.minRangeLength,
    maxLength: host.spanExcludesDisabled ? undefined : host.maxRangeLength,
    unit: host.rangeUnit ?? 'days',
    allowDisabledInside: host.allowDisabledInRange ?? false,
    blocked: (wall) =>
      host.blocked(wall, wall + DAY_MS - 1) ||
      dayProblem(wall, handleRules(host)) !== undefined,
  };
}

/** Executes settleIncompleteRange for WarDateTimePicker. */
export function handleSettleIncompleteRange(host: DateTimePickerHost): void {
  const r = host.rangeValue;
  if (host.selection !== 'range' || !host.incompleteOnClose || !r) return;
  if (r.start && r.end) host.lastFullRange = { ...r };
  if (!r.start || r.end) return;
  if (host.incompleteOnClose === 'single-day')
    host.applyRange({ start: r.start, end: r.start });
  else if (host.incompleteOnClose === 'revert')
    host.applyRange(host.lastFullRange ?? { start: null, end: null });
}
