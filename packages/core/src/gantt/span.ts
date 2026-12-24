import type { WorkCalendar } from './calendar.js';
import type { GanttSpan } from './types.js';

/** Working days a span covers. */
export function workingDays(calendar: WorkCalendar, span: GanttSpan): number {
  return calendar.ordinal(span.end) - calendar.ordinal(span.start);
}

/** The span that starts at the working day `ordinal` and lasts `duration` working days. */
export function spanAt(
  calendar: WorkCalendar,
  ordinal: number,
  duration: number,
): GanttSpan {
  const start = calendar.dayAt(ordinal);
  const end = duration > 0 ? calendar.dayAt(ordinal + duration - 1) + 1 : start;
  return { start, end };
}

// Apart, so that a chart that only shows dates does not load it.
export { moveSpan, resizeSpan } from './span-edit.js';
