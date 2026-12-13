/** Pure agenda-list maths: grouping, ranges, ordering, filtering and summaries. */

export interface CalendarAgendaEvent {
  id?: string;
  title?: string;
  start: Date;
  /** Exclusive. */
  end?: Date | null;
  allDay?: boolean;
}

export type CalendarAgendaGroupBy = 'day' | 'week' | 'month';

export interface CalendarAgendaOptions {
  /** Half-open range `[start, end)` of group starts to include. */
  range: { start: Date; end: Date };
  groupBy?: CalendarAgendaGroupBy;
  /** Keep groups that have no events (default false). */
  showEmptyGroups?: boolean;
  /** 0 = Sunday; used by week grouping. */
  firstDay?: number;
  filter?: (event: CalendarAgendaEvent) => boolean;
}

export interface CalendarAgendaGroup {
  key: string;
  start: Date;
  end: Date;
  events: CalendarAgendaEvent[];
}

const startOfDay = (d: Date): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const iso = (d: Date): string =>
  `${String(d.getFullYear()).padStart(4, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Start of the group that contains `date`. */
export function calendarAgendaGroupStart(
  date: Date,
  groupBy: CalendarAgendaGroupBy,
  firstDay = 0,
): Date {
  const day = startOfDay(date);
  if (groupBy === 'month') return new Date(day.getFullYear(), day.getMonth(), 1);
  if (groupBy === 'week')
    return new Date(day.getFullYear(), day.getMonth(), day.getDate() - ((day.getDay() - firstDay + 7) % 7));
  return day;
}

function groupEnd(start: Date, groupBy: CalendarAgendaGroupBy): Date {
  if (groupBy === 'month') return new Date(start.getFullYear(), start.getMonth() + 1, 1);
  return new Date(start.getFullYear(), start.getMonth(), start.getDate() + (groupBy === 'week' ? 7 : 1));
}

/** All-day first, then start time, then end time, then title, then id (stable tie-breaking). */
export function calendarAgendaCompare(a: CalendarAgendaEvent, b: CalendarAgendaEvent): number {
  if (Boolean(a.allDay) !== Boolean(b.allDay)) return a.allDay ? -1 : 1;
  const byStart = a.start.getTime() - b.start.getTime();
  if (byStart) return byStart;
  const byEnd = (a.end?.getTime() ?? a.start.getTime()) - (b.end?.getTime() ?? b.start.getTime());
  if (byEnd) return byEnd;
  return (a.title ?? '').localeCompare(b.title ?? '') || (a.id ?? '').localeCompare(b.id ?? '');
}

/**
 * Groups events for an agenda. A multi-day event is listed in every group it touches
 * (inside the range); groups are chronological and events inside are sorted.
 */
export function calendarAgendaGroups(
  events: readonly CalendarAgendaEvent[],
  options: CalendarAgendaOptions,
): CalendarAgendaGroup[] {
  const groupBy = options.groupBy ?? 'day';
  const first = options.firstDay ?? 0;
  const groups = new Map<string, CalendarAgendaGroup>();
  const ensure = (start: Date): CalendarAgendaGroup => {
    const key = iso(start);
    let g = groups.get(key);
    if (!g) {
      g = { key, start, end: groupEnd(start, groupBy), events: [] };
      groups.set(key, g);
    }
    return g;
  };
  const inRange = (start: Date) => start >= options.range.start && start < options.range.end;
  for (const event of events) {
    if (options.filter && !options.filter(event)) continue;
    const endMs = event.end && event.end > event.start ? event.end.getTime() - 1 : event.start.getTime();
    let cursor = calendarAgendaGroupStart(event.start, groupBy, first);
    const last = calendarAgendaGroupStart(new Date(endMs), groupBy, first);
    while (cursor <= last) {
      if (inRange(cursor)) ensure(cursor).events.push(event);
      cursor = groupEnd(cursor, groupBy);
    }
  }
  if (options.showEmptyGroups) {
    for (
      let cursor = calendarAgendaGroupStart(options.range.start, groupBy, first);
      cursor < options.range.end;
      cursor = groupEnd(cursor, groupBy)
    )
      if (inRange(cursor)) ensure(cursor);
  }
  const list = [...groups.values()].sort((a, b) => a.start.getTime() - b.start.getTime());
  for (const g of list) g.events.sort(calendarAgendaCompare);
  return list;
}

export interface CalendarAgendaSummary {
  count: number;
  allDay: number;
  /** Total scheduled (timed) minutes, each event clipped to the group. */
  minutes: number;
}

/** Per-group summary used for headers such as "3 events, 2h 30m". */
export function calendarAgendaSummary(group: CalendarAgendaGroup): CalendarAgendaSummary {
  let minutes = 0;
  let allDay = 0;
  for (const e of group.events) {
    if (e.allDay) {
      allDay += 1;
      continue;
    }
    const s = Math.max(e.start.getTime(), group.start.getTime());
    const f = Math.min((e.end ?? e.start).getTime(), group.end.getTime());
    if (f > s) minutes += Math.round((f - s) / 60000);
  }
  return { count: group.events.length, allDay, minutes };
}

/** Case-insensitive title filter predicate for `CalendarAgendaOptions.filter`. */
export function calendarAgendaTextFilter(query: string): (event: CalendarAgendaEvent) => boolean {
  const q = query.trim().toLowerCase();
  return (event) => q === '' || (event.title ?? '').toLowerCase().includes(q);
}
