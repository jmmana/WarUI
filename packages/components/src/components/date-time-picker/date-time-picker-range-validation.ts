import { getSelectionMode } from './date-time-picker-multi-select.js';
import { getRangeLimits, isDisabledInsideAllowed } from './range-limits.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { DAY_MS, dayProblem, dayWall, isoDay } from './day-rules.js';
import { DEFAULT_VIOLATION_MESSAGES, resolveRelativeBound, spanDays } from './range-bounds.js';
import { EMPTY_RANGE } from './range-selection.js';
import type { RangeRules } from './range-selection.js';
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
    (DEFAULT_VIOLATION_MESSAGES[code]
      ? host.getUi(`violation.${code}`, DEFAULT_VIOLATION_MESSAGES[code])
      : code)
  );
}

/** Executes rangeRules for WarDateTimePicker. */
export function handleRangeRules(host: DateTimePickerHost): RangeRules {
  const limits = getRangeLimits(host);
  return {
    minLength: host.spanExcludesDisabled ? undefined : limits.minLength,
    maxLength: host.spanExcludesDisabled ? undefined : limits.maxLength,
    unit: limits.unit,
    allowDisabledInside: isDisabledInsideAllowed(host),
    blocked: (wall) =>
      host.blocked(wall, wall + DAY_MS - 1) ||
      dayProblem(wall, handleRules(host)) !== undefined,
  };
}

/** Executes settleIncompleteRange for WarDateTimePicker. */
export function handleSettleIncompleteRange(host: DateTimePickerHost): void {
  const r = host.rangeValue;
  if (getSelectionMode(host) !== 'range' || !host.incompleteOnClose || !r) return;
  if (r.start && r.end) host.lastFullRange = { ...r };
  if (!r.start || r.end) return;
  if (host.incompleteOnClose === 'single-day')
    host.applyRange({ start: r.start, end: r.start });
  else if (host.incompleteOnClose === 'revert')
    host.applyRange(host.lastFullRange ?? { start: null, end: null });
}
