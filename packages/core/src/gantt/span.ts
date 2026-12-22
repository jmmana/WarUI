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

/** Moves a span by calendar days, onto working days, keeping its working duration. */
export function moveSpan(
  calendar: WorkCalendar,
  span: GanttSpan,
  days: number,
): GanttSpan {
  if (days === 0) return span;
  const target = span.start + days;
  let ordinal = calendar.ordinal(target);
  // Moving back from a day off lands on the working day before it, not after.
  if (days < 0 && !calendar.isWorking(target)) ordinal -= 1;
  return spanAt(calendar, ordinal, workingDays(calendar, span));
}

/** Moves one edge by calendar days; a task keeps at least one working day. */
export function resizeSpan(
  calendar: WorkCalendar,
  span: GanttSpan,
  edge: 'start' | 'end',
  days: number,
): GanttSpan {
  if (days === 0) return span;
  if (edge === 'end') {
    let last = span.end - 1 + days;
    while (!calendar.isWorking(last)) last += days > 0 ? 1 : -1;
    const first = calendar.dayAt(calendar.ordinal(span.start));
    return { start: span.start, end: Math.max(last, first) + 1 };
  }
  let start = span.start + days;
  while (!calendar.isWorking(start)) start += days > 0 ? 1 : -1;
  const latest = calendar.dayAt(calendar.ordinal(span.end) - 1);
  return { start: Math.min(start, latest), end: span.end };
}
