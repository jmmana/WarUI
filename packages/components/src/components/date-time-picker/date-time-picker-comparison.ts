import type { DateTimePickerHost } from './date-time-picker-host.js';
import { DAY_MS, dayWall, isoDay } from './day-rules.js';
import { comparisonFor, days as spanOfDays, sameDay } from './range-compare.js';
import type { WarDateTimePickerCompareMode } from './range-compare.js';
import { EMPTY_RANGE } from './range-selection.js';
import { emitCombined, handleBeginCombined } from './date-time-picker-combined-value.js';
import { formatDay } from './date-time-picker-formatting.js';
import { parseText } from './date-time-picker-text-parsing.js';

/** Executes getComparisonRange for WarDateTimePicker. */
export function getComparisonRange(host: DateTimePickerHost): { start: string; end: string } | undefined {
  const r = host.rangeValue;
  if (!host.compareEnabled || !r?.start || !r.end) return undefined;
  const primary = { start: r.start, end: r.end };
  if (host.compareResolver) return host.compareResolver(primary) ?? undefined;
  return comparisonFor(
    host.compareMode ?? 'previous-period',
    primary,
    host.compareValue,
    host.compareLockLength,
  );
}

/** Computes comparisonRange for WarDateTimePicker. */
export function getComparisonRangeValue(host: DateTimePickerHost): { start: string; end: string } | undefined {
  if (!host.comparison) return undefined;
  if (host.comparisonMode === 'custom') return host.comparisonValue;
  const { start, end } = host.rangeValue ?? EMPTY_RANGE;
  const a = start ? dayWall(start) : undefined;
  const b = end ? dayWall(end) : undefined;
  if (a === undefined || b === undefined) return undefined;
  if (host.comparisonMode === 'previousYear') {
    if (host.comparisonAlign === 'weekday')
      return {
        start: isoDay(a - 364 * DAY_MS),
        end: isoDay(b - 364 * DAY_MS),
      };
    const back = (w: number) => {
      const d = new Date(w);
      d.setUTCFullYear(d.getUTCFullYear() - 1);
      return isoDay(d.getTime());
    };
    return { start: back(a), end: back(b) };
  }
  const days = Math.round((b - a) / DAY_MS) + 1;
  return {
    start: isoDay(a - days * DAY_MS),
    end: isoDay(a - DAY_MS),
  };
}

/** Executes comparisonPart for WarDateTimePicker. */
export function handleComparisonPart(host: DateTimePickerHost, wall: number): string | undefined {
  const c = host.comparisonRange;
  if (!c) return undefined;
  const day = isoDay(wall);
  if (day < c.start || day > c.end) return undefined;
  return day === c.start ? 'start' : day === c.end ? 'end' : 'middle';
}

/** Executes reportComparison for WarDateTimePicker. */
export function handleReportComparison(host: DateTimePickerHost): void {
  const c = host.comparisonRange;
  const key = c ? `${c.start}..${c.end}` : '';
  if (key === host.lastComparison) return;
  host.lastComparison = key;
  host.emit('comparison-change', { comparison: c ?? null });
}

/** Executes renderComparison for WarDateTimePicker. */
export function renderComparison(host: DateTimePickerHost) {
  return host.renderFeature('compare', 'comparison');
}

/** Executes setComparison for WarDateTimePicker. */
export function setComparison(host: DateTimePickerHost, value: WarDateTimePickerCompareMode | { start: string; end: string } | null,): void {
  handleBeginCombined(host);
  if (value === null) host.compareEnabled = false;
  else if (typeof value === 'string') {
    host.compareEnabled = true;
    host.compareMode = value;
  } else {
    host.compareEnabled = true;
    host.compareMode = 'custom';
    host.compareValue = value;
  }
  emitCombined(host, value === null ? 'comparison-off' : 'comparison');
}

/** Executes getComparisonSummary for WarDateTimePicker. */
export function getComparisonSummary(host: DateTimePickerHost): string | undefined {
  const r = host.rangeValue;
  if (!r?.start || !r.end) return undefined;
  const c = host.getComparisonRange();
  const base = `${formatDay(host, r.start)} – ${formatDay(host, r.end)} (${spanOfDays(r.start, r.end)} days)`;
  return c
    ? `${base} vs ${formatDay(host, c.start)} – ${formatDay(host, c.end)}`
    : base;
}

/** Executes commitCompareText for WarDateTimePicker. */
export function handleCommitCompareText(host: DateTimePickerHost, text: string): void {
  const sep = (host.rangeSeparator ?? ' – ').trim();
  const parts = text
    .split(sep === '-' ? ' - ' : sep)
    .map((t) => parseText(host, t));
  const [a, b] = parts.map((p) =>
    typeof p === 'object' && 'wall' in p ? isoDay(p.wall) : null,
  );
  if (!a || !b) {
    host.emit('range-invalid', { reason: 'bad-input', day: text });
    return;
  }
  host.setComparison(a <= b ? { start: a, end: b } : { start: b, end: a });
}

/** Executes renderCompare for WarDateTimePicker. */
export function renderCompare(host: DateTimePickerHost) {
  return host.renderFeature('compare');
}

/** Executes compareMarks for WarDateTimePicker. */
export function handleCompareMarks(host: DateTimePickerHost, day: string): { compare?: string; extra: boolean; overlap: boolean; } {
  const c = host.getComparisonRange();
  const compare =
    c && day >= c.start && day <= c.end
      ? day === c.start
        ? 'start'
        : day === c.end
          ? 'end'
          : 'middle'
      : undefined;
  const extra = (host.ranges ?? []).some(
    (r) => day >= r.start && day <= r.end,
  );
  const overlap = !!compare && sameDay(host.rangeValue, day);
  return { compare, extra, overlap };
}
