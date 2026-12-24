import type { DateTimePickerHost } from './date-time-picker-host.js';
import { isoDay } from './day-rules.js';
import { sameDay } from './range-compare.js';

/** Executes comparisonPart for WarDateTimePicker. */
export function handleComparisonPart(host: DateTimePickerHost, wall: number): string | undefined {
  const c = host.comparisonRange;
  if (!c) return undefined;
  const day = isoDay(wall);
  if (day < c.start || day > c.end) return undefined;
  return day === c.start ? 'start' : day === c.end ? 'end' : 'middle';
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
