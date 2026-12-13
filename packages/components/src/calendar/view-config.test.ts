import { describe, expect, it } from 'vitest';
import {
  calendarHeatmapGrid,
  calendarMonthWindow,
  calendarPrintPlan,
  calendarResolveViewOptions,
  calendarShouldExtend,
  calendarViewForWidth,
} from './view-config.js';

describe('view configuration (CALE-A04-F14, F15, F21, F24, F25; A05-F22, F25)', () => {
  it('layers global, type and view options through inheritance', () => {
    const views = {
      project: { base: 'timeGrid', options: { slotMinutes: 15 } },
      sprint: { base: 'project', options: { title: 'Sprint' } },
    };
    const out = calendarResolveViewOptions(views, 'sprint', { title: 'Global', density: 'compact' }, { timeGrid: { density: 'comfortable', slotMinutes: 60 } });
    expect(out).toEqual({ title: 'Sprint', density: 'comfortable', slotMinutes: 15 });
  });
  it('stops on inheritance cycles', () => {
    const out = calendarResolveViewOptions({ a: { base: 'b', options: { x: 1 } }, b: { base: 'a', options: { y: 2 } } }, 'a');
    expect(out).toEqual({ y: 2, x: 1 });
  });
  it('switches views by width', () => {
    const rules = [{ minWidth: 900, view: 'year' }, { minWidth: 600, view: 'strip' }];
    expect(calendarViewForWidth(1000, rules, 'month')).toBe('year');
    expect(calendarViewForWidth(700, rules, 'month')).toBe('strip');
    expect(calendarViewForWidth(300, rules, 'month')).toBe('month');
  });
  it('windows months for virtual scrolling and extends at the ends', () => {
    expect(calendarMonthWindow(600, 400, 200, 1)).toEqual({ from: 2, to: 6 });
    expect(calendarShouldExtend(10, 400, 2000)).toBe('start');
    expect(calendarShouldExtend(1500, 400, 2000)).toBe('end');
    expect(calendarShouldExtend(800, 400, 2000)).toBeNull();
  });
  it('plans print headers and page breaks', () => {
    const dates = [new Date(2026, 0, 30), new Date(2026, 0, 31), new Date(2026, 1, 1), new Date(2026, 1, 2)];
    const plan = calendarPrintPlan(dates, { title: 'Agenda', printedOn: new Date(2026, 1, 3, 9, 0), breakBy: 'month' }, 'en-US');
    expect(plan.header[0]).toBe('Agenda');
    expect(plan.header).toHaveLength(2);
    expect(plan.breaks).toEqual([false, false, true, false]);
    expect(calendarPrintPlan(dates, { range: { start: dates[2] as Date, end: new Date(2026, 1, 3) } }).breaks).toHaveLength(2);
  });
  it('lays a year out as weeks by weekdays', () => {
    const g = calendarHeatmapGrid(2026, 0);
    expect(g.cells).toHaveLength(365);
    expect(g.cells[0]).toEqual({ date: '2026-01-01', week: 0, weekday: 4 });
    expect(g.weeks).toBe(53);
    expect(g.monthLabels).toHaveLength(12);
    expect(calendarHeatmapGrid(2024, 1).cells).toHaveLength(366);
  });
});

describe('navigation deep links (CALE-A08-F27)', () => {
  it('round-trips date and view and ignores bad input', async () => {
    const { calendarNavToQuery, calendarNavFromQuery } = await import('./view-config.js');
    const q = calendarNavToQuery({ date: new Date(2026, 2, 11), view: 'week' });
    expect(q).toBe('date=2026-03-11&view=week');
    expect(calendarNavFromQuery('?' + q, ['month', 'week'])).toEqual({ date: new Date(2026, 2, 11), view: 'week' });
    expect(calendarNavFromQuery('date=2026-02-31&view=x', ['month'])).toEqual({});
  });
});
