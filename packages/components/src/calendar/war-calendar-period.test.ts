import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar } from './war-calendar.js';

let host: HTMLElement;
let cal: WarCalendar | undefined;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 2, 11, 12));
  host = document.createElement('div');
  document.body.append(host);
});
afterEach(() => {
  cal?.unmount();
  cal = undefined;
  host.remove();
  vi.useRealTimers();
});

const events = [
  { id: 'a', title: 'Alpha', start: '2026-03-12T09:00', end: '2026-03-12T10:00' },
  { id: 'b', title: 'Beta', start: '2026-03-12T11:00', end: '2026-03-12T12:00' },
  { id: 'c', title: 'Gamma', start: '2026-04-02' },
];
const mount = (options: Record<string, unknown> = {}) => {
  cal = new WarCalendar(host, { initialWidth: 900, initialHeight: 600, events, ...options });
  cal.mount();
  return cal;
};
const title = () => host.querySelector('.war-calendar__title, h2')?.textContent ?? '';

describe('year view (CALE-A04-F01, F03, F04, F05)', () => {
  it('renders twelve mini months', () => {
    mount({ periodView: 'year' });
    expect(host.querySelectorAll('.war-calendar__mini')).toHaveLength(12);
    expect(host.querySelector('td[data-date="2026-12-31"]')).not.toBeNull();
  });
  it('steps by year and returns to today', () => {
    const c = mount({ periodView: 'year' });
    c.next();
    expect(host.querySelector('td[data-date="2027-01-01"]')).not.toBeNull();
    c.today();
    expect(host.querySelector('td[data-date="2026-03-11"]')).not.toBeNull();
    c.gotoDate('2030-05-05');
    expect(host.querySelector('td[data-date="2030-05-05"]')).not.toBeNull();
  });
  it('marks busy days with a count', () => {
    mount({ periodView: 'year', heatmap: true });
    const busy = host.querySelector<HTMLElement>('td[data-date="2026-03-12"]');
    expect(busy?.dataset.count).toBe('2');
    expect(Number(busy?.dataset.heat)).toBeGreaterThan(0);
    expect(host.querySelector<HTMLElement>('td[data-date="2026-03-13"]')?.dataset.count).toBeUndefined();
  });
  it('drills down to the day view on click and Enter', () => {
    const c = mount({ periodView: 'year' });
    host.querySelector<HTMLElement>('td[data-date="2026-03-12"]')?.click();
    expect(c.getOption('periodView')).toBeNull();
    expect(c.getOption('view')).toBe('day');
  });
});

describe('quarter view (CALE-A04-F08 wiring)', () => {
  it('shows three months with a fiscal title', () => {
    mount({ periodView: 'quarter', fiscalYearStartMonth: 4 });
    expect(host.querySelectorAll('.war-calendar__mini')).toHaveLength(3);
    expect(host.textContent).toContain('Q4 2026');
  });
});

describe('agenda view (CALE-A05-F01, F04, F10)', () => {
  it('groups events by day', () => {
    mount({ periodView: 'agenda' });
    const groups = host.querySelectorAll('.war-calendar__agenda-group');
    expect(groups).toHaveLength(2);
    expect(groups[0]?.querySelectorAll('li')).toHaveLength(2);
  });
  it('shows an empty state', () => {
    mount({ periodView: 'agenda', events: [] });
    expect(host.querySelector('.war-calendar__agenda-empty')?.textContent).toBe('No events');
  });
  it('pages by its own length', () => {
    const c = mount({ periodView: 'agenda', agendaDays: 7 });
    const before = title();
    c.next();
    expect(title()).not.toBe(before);
    c.prev();
    expect(title()).toBe(before);
  });
});

describe('secondary axis and week numbers (CALE-A05-F27 wiring, A03-F24)', () => {
  it('adds zone labels to the time axis', () => {
    mount({ view: 'week', secondaryTimeZones: [{ timeZone: 'UTC', label: 'UTC' }] });
    expect(host.querySelector('.war-calendar__slot-zone')?.textContent).toMatch(/^UTC \d\d:\d\d/);
  });
  it('makes week numbers focusable when they act', () => {
    mount({ weekNumbers: true, weekNumberAction: 'navigate' });
    const th = host.querySelector<HTMLElement>('th.war-calendar__weeknumber');
    expect(th?.tabIndex).toBe(0);
  });
});

describe('mini-month options (CALE-A04-F02, F06, F16, F17)', () => {
  it('fixes the column count', () => {
    mount({ periodView: 'year', yearColumns: 4 });
    const wrap = host.querySelector<HTMLElement>('.war-calendar__period');
    expect(wrap?.style.getPropertyValue('grid-template-columns')).toContain('repeat(4,');
  });
  it('rejects an invalid column count', () => {
    const c = mount({ periodView: 'year', yearColumns: 4 });
    c.setOptions({ yearColumns: 99 });
    expect(c.getOption('yearColumns')).toBe(4);
  });
  it('shows N consecutive months and pages by N', () => {
    const c = mount({ periodView: 'multimonth', multiMonthCount: 2 });
    expect(host.querySelectorAll('.war-calendar__mini')).toHaveLength(2);
    c.next();
    expect(host.querySelector('td[data-date="2026-05-01"]')).not.toBeNull();
    expect(host.querySelector('td[data-date="2026-03-01"]')).toBeNull();
  });
  it('adds ISO week numbers', () => {
    mount({ periodView: 'quarter', miniWeekNumbers: true });
    const numbers = [...host.querySelectorAll('.war-calendar__mini')[0]!.querySelectorAll('.war-calendar__mini-weeknumber')].map((e) => e.textContent);
    expect(numbers.slice(0, 2)).toEqual(['1', '2']);
  });
  it('keeps six rows and shows adjacent days when asked', () => {
    mount({ periodView: 'multimonth', multiMonthCount: 1, miniFixedRows: true, miniAdjacentDays: true });
    expect(host.querySelectorAll('tbody tr')).toHaveLength(6);
    expect(host.querySelector('.war-cal-day--other-month')?.textContent).not.toBe('');
  });
});

describe('agenda templates and expansion (CALE-A05-F05, F07, F11, F12, F14, F15, F20)', () => {
  it('renders custom event and group content', () => {
    mount({
      periodView: 'agenda',
      agendaEventContent: (e: { title: string }) => `>> ${e.title}`,
      agendaGroupContent: (g: { count: number }) => `${g.count} items`,
    });
    expect(host.querySelector('.war-calendar__agenda-row')?.textContent).toBe('>> Alpha');
    expect(host.querySelector('.war-calendar__agenda-heading')?.textContent).toBe('2 items');
  });
  it('expands rows in single and multiple modes', () => {
    const c = mount({ periodView: 'agenda', agendaExpandable: 'single' });
    c.expandEvent('a');
    c.expandEvent('b');
    expect(c.getExpandedEvents()).toEqual(['b']);
    expect(host.querySelectorAll('.war-calendar__agenda-detail')).toHaveLength(1);
    c.setOptions({ agendaExpandable: 'multiple' });
    c.expandEvent('a');
    expect(c.getExpandedEvents().sort()).toEqual(['a', 'b']);
    c.collapseEvent();
    expect(c.getExpandedEvents()).toEqual([]);
  });
  it('selects and reports a clicked row', () => {
    const c = mount({ periodView: 'agenda' });
    const seen: string[] = [];
    c.on('eventclick', (e) => seen.push(e.event.id));
    host.querySelector<HTMLElement>('[data-event-id="b"]')?.click();
    expect(seen).toEqual(['b']);
    expect(host.querySelector('[data-event-id="b"]')?.getAttribute('aria-current')).toBe('true');
  });
  it('moves focus with the arrow keys', () => {
    mount({ periodView: 'agenda' });
    const first = host.querySelector<HTMLElement>('.war-calendar__agenda-event') as HTMLElement;
    first.focus();
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement?.getAttribute('data-event-id')).toBe('b');
  });
  it('marks today, dims the past and places the now divider', () => {
    mount({ periodView: 'agenda', agendaMarkToday: true, events: [
      { id: 'p', title: 'Past', start: '2026-03-11T08:00', end: '2026-03-11T09:00' },
      { id: 'f', title: 'Future', start: '2026-03-11T15:00', end: '2026-03-11T16:00' },
    ] });
    expect(host.querySelector('[data-today]')).not.toBeNull();
    expect(host.querySelector('[data-event-id="p"]')?.hasAttribute('data-past')).toBe(true);
    expect(host.querySelector('.war-calendar__agenda-now')).not.toBeNull();
  });
  it('uses a custom empty message', () => {
    mount({ periodView: 'agenda', events: [], agendaEmptyContent: 'Nothing here' });
    expect(host.querySelector('.war-calendar__agenda-empty')?.textContent).toBe('Nothing here');
  });
});

describe('agenda headers, locale, recurrence (CALE-A05-F06, F16, F18) and mini keyboard (CALE-A04-F26)', () => {
  it('pins group headers by default and can release them', () => {
    const c = mount({ periodView: 'agenda' });
    const head = () => host.querySelector<HTMLElement>('.war-calendar__agenda-heading');
    expect(head()?.style.getPropertyValue('position')).toBe('sticky');
    c.setOptions({ agendaStickyHeaders: false });
    c.flush();
    expect(head()?.style.getPropertyValue('position')).toBe('');
  });
  it('formats times with the locale and the 12/24h preference', () => {
    const c = mount({ periodView: 'agenda', locale: 'en-US', agendaHour12: false });
    expect(host.querySelector('.war-calendar__agenda-row')?.textContent).toMatch(/^09:00/);
    c.setOptions({ agendaHour12: true });
    c.flush();
    expect(host.querySelector('.war-calendar__agenda-row')?.textContent).toMatch(/^9:00\s?AM/);
  });
  it('lists each occurrence of a recurring event', () => {
    mount({
      periodView: 'agenda',
      events: [{ id: 'r', title: 'Weekly', start: '2026-03-12T09:00', end: '2026-03-12T10:00', recurrence: { freq: 'weekly', count: 3 } }],
    });
    expect(host.querySelectorAll('.war-calendar__agenda-event')).toHaveLength(3);
  });
  it('moves focus across month boundaries with the arrow keys', () => {
    mount({ periodView: 'year' });
    const last = host.querySelector<HTMLElement>('td[data-date="2026-01-31"]') as HTMLElement;
    last.focus();
    last.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-02-01');
    document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true }));
    expect(document.activeElement?.getAttribute('data-date')).toBe('2026-03-01');
  });
});

describe('localised period views (CALE-A04-F27)', () => {
  it('uses locale month names and first weekday', () => {
    mount({ periodView: 'quarter', locale: 'de', firstDay: 1 });
    expect(host.querySelector('.war-calendar__mini-title')?.textContent).toBe('Januar');
    const first = host.querySelector('.war-calendar__mini th[scope="col"]');
    expect(first?.textContent).toBe('M');
  });
});

describe('custom N-day view (CALE-A04-F10)', () => {
  it('shows exactly dayCount columns', () => {
    mount({ view: 'week', dayCount: 4 });
    expect(host.querySelectorAll('[data-colhead][data-date]')).toHaveLength(4);
  });
});

describe('resource view (CALE-A06-F01, F05, F06, F09, F10, F13, F19, F22, F23)', () => {
  const resources = [
    { id: 'a', title: 'Site A', group: 'North', capacityMinutes: 60 },
    { id: 'a1', title: 'Room 1', parentId: 'a', group: 'North' },
    { id: 'b', title: 'Site B', group: 'South' },
  ];
  const evs = [
    { id: 'x', title: 'One', start: '2026-03-11T09:00', end: '2026-03-11T11:00', resourceIds: ['a1'] },
    { id: 'y', title: 'Two', start: '2026-03-11T10:00', end: '2026-03-11T12:00', resourceIds: ['a1', 'b'] },
  ];
  const rows = () => [...host.querySelectorAll<HTMLElement>('.war-calendar__resource-row')];
  it('renders one row per resource with stacked lanes', () => {
    mount({ periodView: 'resources', resources, events: evs });
    expect(rows().map((r) => r.dataset.resourceId)).toEqual(['a', 'a1', 'b']);
    expect(rows()[1]?.dataset.lanes).toBe('2');
    expect(host.querySelectorAll('[data-event-id="y"]')).toHaveLength(2);
  });
  it('filters, groups and collapses', () => {
    const c = mount({ periodView: 'resources', resources, events: evs });
    c.setOptions({ resourceFilter: 'room' });
    c.flush();
    expect(rows().map((r) => r.dataset.resourceId)).toEqual(['a', 'a1']);
    c.setOptions({ resourceFilter: '', resourceGroupBy: true });
    c.flush();
    expect(host.querySelectorAll('.war-calendar__resource-group')).toHaveLength(2);
    c.toggleResource('a');
    expect(rows().map((r) => r.dataset.resourceId)).toEqual(['a', 'b']);
  });
  it('flags overbooked resources and updates when resources change', () => {
    const c = mount({ periodView: 'resources', resources: [{ id: 'a', title: 'A', capacityMinutes: 60 }], events: [{ id: 'x', title: 'One', start: '2026-03-11T09:00', end: '2026-03-11T11:00', resourceIds: ['a'] }] });
    expect(rows()[0]?.hasAttribute('data-overbooked')).toBe(true);
    c.setOptions({ resources: [...resources] });
    c.flush();
    expect(rows()).toHaveLength(3);
  });
});

describe('resource view extras (CALE-A06-F16, F20, F24, F04)', () => {
  const resources = [
    { id: 'a', title: 'A' },
    { id: 'b', title: 'B' },
    { id: 'c', title: 'C' },
    { id: 'd', title: 'D' },
    { id: 'e', title: 'E' },
  ];
  const evs = [{ id: 'x', title: 'One', start: '2026-03-11T09:00', end: '2026-03-11T10:00', resourceIds: ['a'] }];
  const ids = () => [...host.querySelectorAll<HTMLElement>('.war-calendar__resource-row')].map((r) => r.dataset.resourceId);
  it('renders only the rows in the viewport window', () => {
    mount({ periodView: 'resources', resources, events: evs, resourceVirtual: { scrollTop: 100, height: 100, rowHeight: 50, overscan: 0 } });
    expect(ids()).toEqual(['c', 'd']);
    expect(host.querySelector<HTMLElement>('.war-calendar__period')?.dataset.total).toBe('5');
  });
  it('moves an event to another resource', () => {
    const c = mount({ periodView: 'resources', resources, events: evs });
    expect(c.moveEventToResource('x', 'a', 'b')).toBe(true);
    expect(host.querySelector('[data-resource-id="b"] [data-event-id="x"]')).not.toBeNull();
    expect(host.querySelector('[data-resource-id="a"] [data-event-id="x"]')).toBeNull();
  });
  it('moves focus with the arrow keys and collapses with Left', () => {
    mount({ periodView: 'resources', resources: [{ id: 'p', title: 'P' }, { id: 'q', title: 'Q', parentId: 'p' }, { id: 'r', title: 'R' }], events: [] });
    const first = host.querySelector<HTMLElement>('[data-resource-id="p"]') as HTMLElement;
    first.focus();
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect((document.activeElement as HTMLElement).dataset.resourceId).toBe('q');
    (host.querySelector('[data-resource-id="p"]') as HTMLElement).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(ids()).toEqual(['p', 'r']);
  });
  it('marks the column layout', () => {
    mount({ periodView: 'resources', resources, events: evs, resourceLayout: 'columns' });
    expect(host.querySelector<HTMLElement>('.war-calendar__period')?.dataset.layout).toBe('columns');
  });
});

describe('picker mode (CALE-A07-F01..F04, F10, F16, F21..F24)', () => {
  const pick = (iso: string) => host.querySelector<HTMLElement>(`td[data-date="${iso}"]`)?.click();
  const selected = () => [...host.querySelectorAll<HTMLElement>('td[data-picked]')].map((e) => e.dataset.date);
  it('picks a single date and emits pickerchange', () => {
    const c = mount({ periodView: 'picker' });
    const seen: string[][] = [];
    c.on('pickerchange', (e) => seen.push(e.value));
    pick('2026-03-12');
    expect(selected()).toEqual(['2026-03-12']);
    expect(c.getPickerValue()).toEqual(['2026-03-12']);
    expect(seen).toEqual([['2026-03-12']]);
  });
  it('supports defaultless controlled values and clearing', () => {
    const c = mount({ periodView: 'picker' });
    c.setPickerValue(['2026-03-20']);
    expect(selected()).toEqual(['2026-03-20']);
    c.clearPicker();
    expect(selected()).toEqual([]);
    expect(c.getPickerValue()).toEqual([]);
  });
  it('honours min, max and the disabled predicate', () => {
    const c = mount({ periodView: 'picker', pickerMin: '2026-03-10', pickerMax: '2026-03-20', pickerDisabled: (d: Date) => d.getDay() === 0 });
    pick('2026-03-09');
    pick('2026-03-21');
    pick('2026-03-15');
    expect(c.getPickerValue()).toEqual([]);
    pick('2026-03-16');
    expect(c.getPickerValue()).toEqual(['2026-03-16']);
  });
  it('selects ranges with a hover preview and length limits', () => {
    const c = mount({ periodView: 'picker', pickerMode: 'range', pickerMinDays: 3 });
    pick('2026-03-10');
    host.querySelector('td[data-date="2026-03-12"]')?.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    expect(host.querySelectorAll('td[data-preview]').length).toBeGreaterThan(0);
    pick('2026-03-11');
    expect(c.getPickerValue()).toEqual([]);
    pick('2026-03-12');
    expect(c.getPickerValue()).toEqual(['2026-03-10', '2026-03-11', '2026-03-12']);
  });
  it('selects multiple dates and whole weeks', () => {
    const c = mount({ periodView: 'picker', pickerMode: 'multiple' });
    pick('2026-03-05');
    pick('2026-03-02');
    pick('2026-03-05');
    expect(c.getPickerValue()).toEqual(['2026-03-02']);
    c.setOptions({ pickerMode: 'week', firstDay: 1 });
    c.flush();
    pick('2026-03-11');
    expect(c.getPickerValue()).toHaveLength(7);
    expect(c.getPickerValue()[0]).toBe('2026-03-09');
  });
  it('holds picks until applied in apply mode', () => {
    const c = mount({ periodView: 'picker', pickerCommit: 'apply' });
    pick('2026-03-12');
    expect(c.getPickerValue()).toEqual([]);
    c.applyPicker();
    expect(c.getPickerValue()).toEqual(['2026-03-12']);
    pick('2026-03-13');
    c.cancelPicker();
    expect(selected()).toEqual(['2026-03-12']);
  });
  it('shows linked months and pages by one panel count', () => {
    const c = mount({ periodView: 'picker', pickerMonths: 2 });
    expect(host.querySelectorAll('.war-calendar__mini')).toHaveLength(2);
    c.next();
    expect(host.querySelector('td[data-date="2026-05-01"]')).not.toBeNull();
  });
});

describe('resource view options (CALE-A06-F03, F07, F08, F12, F14, F15, F19, F25)', () => {
  const resources = [
    { id: 'b', title: 'Bravo', order: 2, hours: '09:00-17:00', extendedProps: { floor: '2' } },
    { id: 'a', title: 'Alpha', order: 1, extendedProps: { floor: '1' } },
  ];
  const evs = [
    { id: 'x', title: 'One', start: '2026-03-11T09:00', end: '2026-03-11T10:00', resourceIds: ['a'] },
    { id: 'y', title: 'Two', start: '2026-03-11T09:30', end: '2026-03-11T10:30', resourceIds: ['b'] },
  ];
  const ids = () => [...host.querySelectorAll<HTMLElement>('.war-calendar__resource-row')].map((r) => r.dataset.resourceId);
  it('keeps given order or sorts', () => {
    const c = mount({ periodView: 'resources', resources, events: evs });
    expect(ids()).toEqual(['b', 'a']);
    c.setOptions({ resourceSort: true });
    c.flush();
    expect(ids()).toEqual(['a', 'b']);
  });
  it('clamps the pane width and shows tiers per zoom', () => {
    const c = mount({ periodView: 'resources', resources, events: evs, resourcePaneWidth: 9999, resourceZoom: 'week' });
    const wrap = host.querySelector<HTMLElement>('.war-calendar__period');
    expect(wrap?.dataset.pane).toBe('480');
    expect(host.querySelectorAll('.war-calendar__tier')).toHaveLength(2);
    expect(host.querySelector<HTMLElement>('.war-calendar__tier--day')?.dataset.cells).toBe('7');
    c.setOptions({ resourceZoom: 'month' });
    c.flush();
    expect(host.querySelector('.war-calendar__tier--month')).not.toBeNull();
  });
  it('renders extra columns, custom labels and per-resource hours', () => {
    mount({
      periodView: 'resources',
      resources,
      events: evs,
      resourceColumns: [{ key: 'floor', title: 'Floor' }],
      resourceLabelContent: (r: { title: string }) => `* ${r.title}`,
    });
    expect(host.querySelector('[data-resource-id="b"] .war-calendar__resource-col')?.textContent).toBe('2');
    expect(host.querySelector('[data-resource-id="a"] .war-calendar__resource-label')?.textContent).toBe('* Alpha');
    expect(host.querySelector<HTMLElement>('[data-resource-id="b"]')?.dataset.hours).toBe('09:00-17:00');
  });
  it('refuses an overlapping move when overlap is off', () => {
    const c = mount({ periodView: 'resources', resources, events: evs, resourceAllowOverlap: false });
    expect(c.moveEventToResource('x', 'a', 'b')).toBe(false);
    expect(host.querySelector('[data-resource-id="a"] [data-event-id="x"]')).not.toBeNull();
  });
  it('round-trips view state', () => {
    const c = mount({ periodView: 'resources', resources, events: evs });
    c.setResourceViewState('{"collapsed":["a"],"query":"br","paneWidth":300,"zoom":"week"}');
    expect(ids()).toEqual(['b']);
    expect(JSON.parse(c.getResourceViewState())).toMatchObject({ collapsed: ['a'], query: 'br', paneWidth: 300, zoom: 'week' });
    c.setResourceViewState('garbage');
    expect(ids()).toEqual(['b', 'a']);
  });
});

describe('resource view data and selection (CALE-A06-F02, F11, F17, F18, F21)', () => {
  const list = [{ id: 'a', title: 'Alpha' }, { id: 'b', title: 'Beta' }];
  const ids = () => [...host.querySelectorAll<HTMLElement>('.war-calendar__resource-row')].map((r) => r.dataset.resourceId);
  it('loads resources from an async source and refetches', async () => {
    let n = 0;
    const c = mount({ periodView: 'resources', events: [], resourcesSource: () => Promise.resolve(n++ === 0 ? list : [list[1]!]) });
    await vi.waitFor(() => expect(ids()).toEqual(['a', 'b']));
    await c.refetchResources();
    expect(ids()).toEqual(['b']);
  });
  it('orders multi-day columns date-first or resource-first', () => {
    const c = mount({ periodView: 'resources', resources: list, events: [], resourceZoom: 'week' });
    const first = () => host.querySelector<HTMLElement>('.war-calendar__resource-columns span')?.dataset;
    expect(first()?.resourceId).toBe('a');
    c.setOptions({ resourceColumnMode: 'resource-first' });
    c.flush();
    expect(host.querySelectorAll('.war-calendar__resource-columns span')).toHaveLength(14);
    expect(host.querySelector<HTMLElement>('.war-calendar__resource-columns')?.dataset.mode).toBe('resource-first');
  });
  it('reports a lane click with resource and day', () => {
    const c = mount({ periodView: 'resources', resources: list, events: [] });
    const seen: string[] = [];
    c.on('resourceselect', (e) => seen.push(e.resourceId));
    host.querySelector<HTMLElement>('[data-resource-id="b"] .war-calendar__resource-lane')?.click();
    expect(seen).toEqual(['b']);
  });
  it('shows background events as blocked time only when enabled', () => {
    const events = [{ id: 'k', title: 'Closed', start: '2026-03-11T12:00', end: '2026-03-11T13:00', resourceIds: ['a'], extendedProps: { display: 'background' } }];
    const c = mount({ periodView: 'resources', resources: list, events });
    expect(host.querySelector('[data-blocked]')).not.toBeNull();
    c.setOptions({ resourceBackgroundEvents: false });
    c.flush();
    expect(host.querySelector('[data-blocked]')).toBeNull();
  });
  it('scrolls to and focuses a resource', () => {
    const c = mount({ periodView: 'resources', resources: list, events: [] });
    expect(c.scrollToResource('b')).toBe(true);
    expect((document.activeElement as HTMLElement).dataset.resourceId).toBe('b');
    expect(c.scrollToResource('zz')).toBe(false);
  });
});

describe('mini hooks, strip, heatmap, agenda states (CALE-A04-F07, F21, F23; A05-F13, F21, F23, F26)', () => {
  it('lets hooks render mini day and header content', () => {
    mount({
      periodView: 'year',
      miniDayContent: (c: { date: string; count: number }) => (c.count > 0 ? `${c.date.slice(8)}*` : null),
      miniHeaderContent: (c: { title: string }) => c.title.toUpperCase(),
    });
    expect(host.querySelector('td[data-date="2026-03-12"]')?.textContent).toBe('12*');
    expect(host.querySelector('td[data-date="2026-03-13"]')?.textContent).toBe('13');
    expect(host.querySelector('.war-calendar__mini-title')?.textContent).toBe('JANUARY');
  });
  it('lays multi-month out as a snapping strip', () => {
    mount({ periodView: 'multimonth', multiMonthLayout: 'strip' });
    const wrap = host.querySelector<HTMLElement>('.war-calendar__period');
    expect(wrap?.dataset.layout).toBe('strip');
    expect(wrap?.style.getPropertyValue('scroll-snap-type')).toBe('x mandatory');
  });
  it('draws a contribution-style year grid', () => {
    mount({ periodView: 'heatmap' });
    expect(host.querySelectorAll('.war-calendar__heat-cell')).toHaveLength(365);
    expect(host.querySelector<HTMLElement>('[data-date="2026-03-12"]')?.dataset.count).toBe('2');
    expect(host.querySelectorAll('.war-calendar__heat-months span')).toHaveLength(12);
  });
  it('loads agenda details lazily once', async () => {
    let calls = 0;
    const c = mount({ periodView: 'agenda', agendaExpandable: 'multiple', agendaDetailLoader: (e: { title: string }) => { calls += 1; return Promise.resolve(`More about ${e.title}`); } });
    c.expandEvent('a');
    expect(host.querySelector('.war-calendar__agenda-detail')?.hasAttribute('data-loading')).toBe(true);
    await vi.waitFor(() => expect(host.querySelector('.war-calendar__agenda-detail')?.textContent).toBe('More about Alpha'));
    c.collapseEvent('a');
    c.expandEvent('a');
    expect(calls).toBe(1);
  });
  it('shows loading and error states with retry', () => {
    const c = mount({ periodView: 'agenda', agendaState: 'loading' });
    expect(host.querySelector('.war-calendar__agenda-loading')).not.toBeNull();
    c.setOptions({ agendaState: 'error' });
    c.flush();
    const retries: number[] = [];
    c.on('agendaretry', () => retries.push(1));
    host.querySelector<HTMLElement>('.war-calendar__agenda-retry')?.click();
    expect(retries).toEqual([1]);
  });
  it('limits rows and shows more', () => {
    const c = mount({ periodView: 'agenda', agendaRowLimit: 1 });
    expect(host.querySelectorAll('.war-calendar__agenda-event')).toHaveLength(1);
    host.querySelector<HTMLElement>('.war-calendar__agenda-more')?.click();
    expect(host.querySelectorAll('.war-calendar__agenda-event')).toHaveLength(2);
    c.showMoreAgenda(5);
    expect(host.querySelector('.war-calendar__agenda-more')).toBeNull();
  });
  it('mirrors the agenda for rtl', () => {
    mount({ periodView: 'agenda', agendaDirection: 'rtl' });
    expect(host.querySelector<HTMLElement>('.war-calendar__period')?.dir).toBe('rtl');
  });
});

describe('events with an rrule field (CALE-A10-F01..F07 in the element)', () => {
  it('expands an RRULE string with exdates in the agenda', () => {
    mount({
      periodView: 'agenda',
      events: [{ id: 'r', title: 'Daily', start: '2026-03-12T09:00', end: '2026-03-12T10:00', rrule: 'FREQ=DAILY;COUNT=4', exdates: ['2026-03-13T09:00'] }],
    });
    expect(host.querySelectorAll('.war-calendar__agenda-event')).toHaveLength(3);
  });
  it('shows occurrences in the month grid', () => {
    mount({ events: [{ id: 'w', title: 'Weekly', start: '2026-03-02T09:00', rrule: 'FREQ=WEEKLY;BYDAY=MO' }] });
    expect(host.querySelectorAll('[data-event-id]').length).toBeGreaterThanOrEqual(4);
  });
});

describe('custom N-week view (CALE-A04-F11)', () => {
  it('renders N week rows aligned to firstDay and steps by 7N days', () => {
    mount({ periodView: 'multiweek', multiWeekCount: 2, firstDay: 1 });
    const cells = [...host.querySelectorAll<HTMLElement>('.war-calendar__multiweek-day')];
    expect(host.querySelectorAll('.war-calendar__multiweek tbody tr')).toHaveLength(2);
    expect(cells).toHaveLength(14);
    expect(cells[0]?.dataset.date).toBe('2026-03-09');
    expect(cells[13]?.dataset.date).toBe('2026-03-22');
    expect(host.textContent).toContain('Alpha');
    cal?.next();
    expect(cal?.getDate().getDate()).toBe(25);
    expect(host.querySelector<HTMLElement>('.war-calendar__multiweek-day')?.dataset.date).toBe('2026-03-23');
  });
  it('an anchor on the first weekday is not shifted and weekends can be hidden', () => {
    mount({ periodView: 'multiweek', multiWeekCount: 3, firstDay: 3, weekendsVisible: false });
    const cells = [...host.querySelectorAll<HTMLElement>('.war-calendar__multiweek-day')];
    expect(cells).toHaveLength(15);
    expect(cells[0]?.dataset.date).toBe('2026-03-11');
  });
  it('rejects zero weeks', () => {
    mount({ periodView: 'multiweek', multiWeekCount: 0 });
    expect(host.querySelectorAll('.war-calendar__multiweek tbody tr')).toHaveLength(2);
  });
});
