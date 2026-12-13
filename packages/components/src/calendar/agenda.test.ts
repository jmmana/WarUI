import { describe, expect, it } from 'vitest';
import {
  calendarAgendaCompare,
  calendarAgendaGroups,
  calendarAgendaSummary,
  calendarAgendaTextFilter,
  type CalendarAgendaEvent,
} from './agenda.js';

const range = { start: new Date(2025, 0, 6), end: new Date(2025, 0, 20) };
const events: CalendarAgendaEvent[] = [
  { id: 'b', title: 'Standup', start: new Date(2025, 0, 6, 9), end: new Date(2025, 0, 6, 9, 30) },
  { id: 'a', title: 'Standup', start: new Date(2025, 0, 6, 9), end: new Date(2025, 0, 6, 9, 30) },
  { id: 'h', title: 'Holiday', start: new Date(2025, 0, 6), end: new Date(2025, 0, 7), allDay: true },
  { id: 'c', title: 'Conference', start: new Date(2025, 0, 8), end: new Date(2025, 0, 11), allDay: true },
  { id: 'm', title: 'Review', start: new Date(2025, 0, 14, 14), end: new Date(2025, 0, 14, 16) },
];

describe('agenda grouping (CALE-A05-F02/F03/F09)', () => {
  it('groups by day, omitting empty groups by default', () => {
    const g = calendarAgendaGroups(events, { range });
    expect(g.map((x) => x.key)).toEqual(['2025-01-06', '2025-01-08', '2025-01-09', '2025-01-10', '2025-01-14']);
  });
  it('shows empty groups on request and respects the range', () => {
    const g = calendarAgendaGroups(events, { range, showEmptyGroups: true });
    expect(g).toHaveLength(14);
    expect(g[1]?.events).toHaveLength(0);
    const narrow = calendarAgendaGroups(events, { range: { start: new Date(2025, 0, 9), end: new Date(2025, 0, 10) } });
    expect(narrow.map((x) => x.key)).toEqual(['2025-01-09']);
  });
  it('groups by week and month', () => {
    const w = calendarAgendaGroups(events, { range, groupBy: 'week', firstDay: 1 });
    expect(w.map((x) => x.key)).toEqual(['2025-01-06', '2025-01-13']);
    expect(w[0]?.events).toHaveLength(4);
    const m = calendarAgendaGroups(events, { range: { start: new Date(2025, 0, 1), end: new Date(2025, 2, 1) }, groupBy: 'month' });
    expect(m).toHaveLength(1);
    expect(m[0]?.events).toHaveLength(5);
  });
});

describe('multi-day and ordering (CALE-A05-F08/F17)', () => {
  it('lists a multi-day event on every day it touches', () => {
    const g = calendarAgendaGroups(events, { range });
    expect(g.filter((x) => x.events.some((e) => e.id === 'c'))).toHaveLength(3);
  });
  it('puts all-day first and breaks ties by title then id', () => {
    const g = calendarAgendaGroups(events, { range })[0];
    expect(g?.events.map((e) => e.id)).toEqual(['h', 'a', 'b']);
    expect(calendarAgendaCompare(events[0] as CalendarAgendaEvent, events[1] as CalendarAgendaEvent)).toBeGreaterThan(0);
  });
});

describe('filter and summary (CALE-A05-F19/F27)', () => {
  it('filters by title', () => {
    const g = calendarAgendaGroups(events, { range, filter: calendarAgendaTextFilter('rev') });
    expect(g).toHaveLength(1);
  });
  it('summarises a group', () => {
    const g = calendarAgendaGroups(events, { range })[0] as NonNullable<ReturnType<typeof calendarAgendaGroups>[0]>;
    expect(calendarAgendaSummary(g)).toEqual({ count: 3, allDay: 1, minutes: 60 });
  });
});
