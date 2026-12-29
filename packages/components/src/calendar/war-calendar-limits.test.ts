import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar, type WarCalendarOptions } from './war-calendar.js';

let host: HTMLElement;
let calendar: WarCalendar;
beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
});
afterEach(() => {
  calendar.destroy();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

// Wednesday 12 March 2025.
const at = (hour: number, minute = 0, day = 12): Date => new Date(2025, 2, day, hour, minute);
const event = (id: string, from: Date, to: Date, resource = 'r', extra: Record<string, unknown> = {}) => ({ id, title: `Secret ${id}`, start: from, end: to, resourceIds: [resource], ...extra });
const events = [event('a', at(9), at(10)), event('b', at(13), at(14))];
const resources = [{ id: 'r', title: 'Room', eventOverlap: false }, { id: 's', title: 'Studio', eventOverlap: false }];

/** The rules are downloaded on demand: wait for them when the options ask, then for the layout they follow. */
async function waitForRules(): Promise<void> {
  const { rules } = calendar as unknown as { rules: { isAsked(): boolean; guard?: unknown } };
  if (rules.isAsked()) await vi.waitFor(() => expect(rules.guard).toBeDefined(), { timeout: 5000 });
  await new Promise((done) => setTimeout(done, 40));
}

async function make(options: WarCalendarOptions = {}): Promise<void> {
  calendar = new WarCalendar(host, { initialWidth: 700, initialHeight: 500, view: 'week', date: at(0), editable: true, events, resources, ...options });
  calendar.mount();
  await waitForRules();
}
const drag = (id: string, minutes: number): boolean =>
  (calendar as unknown as { interactions: { commit(e: unknown, k: string, d: number, m: number): boolean } }).interactions.commit(calendar.getEventById(id), 'move', 0, minutes);

const range = { start: at(8), end: at(12) };

const note = (): HTMLElement | null => host.querySelector('.war-calendar__rejection');
/** Every reading of the clock is 6 ms later, so long searches give the page its turn back often. */
const slowClock = (): void => {
  let now = 0;
  vi.spyOn(performance, 'now').mockImplementation(() => (now += 6));
};
const full = { resources: [{ id: 'r', title: 'Room', eventOverlap: false }], events: [event('x', at(9), at(23))], suggestions: { enabled: true, count: 3 } };
const nothingFree = { ...full, constraints: [{ id: 'never', message: 'Never.', validate: () => false }] };

describe('slices', () => {
  it('lets the page run during a long slot query', async () => {
    await make();
    slowClock();
    let turns = 0;
    const timer = setInterval(() => turns++, 0);
    const slots = await calendar.getAvailableSlots({ duration: 60, range });
    clearInterval(timer);
    expect(turns).toBeGreaterThan(0);
    expect(slots.length).toBeGreaterThan(0);
  });

  it('shows the refusal at once and says later that nothing is free, without rejectionFeedback', async () => {
    await make(nothingFree);
    slowClock();
    drag('x', 60);
    expect(note()!.textContent).toBe('Never.');
    await vi.waitFor(() => expect(note()!.textContent).toBe('Never. No other time is free.'), { timeout: 5000 });
  });

  it('drops the result of a search when the events changed meanwhile', async () => {
    await make(nothingFree);
    slowClock();
    drag('x', 60);
    calendar.addEvent(event('late', at(7), at(8)));
    await new Promise((done) => setTimeout(done, 600));
    expect(note()?.textContent ?? '').not.toContain('No other time is free.');
  });
});

describe('texts of free time', () => {
  it('takes them from messages', async () => {
    const messages = { 'free-busy-busy': 'Ocupado', 'free-busy-free': 'Libre', 'free-busy-legend': 'Leyenda', 'free-slot': 'Hueco {when}' };
    await make({ messages, locale: 'es' });
    await calendar.showSlots(await calendar.getAvailableSlots({ duration: 60, resourceIds: ['r'], range }), { start: at(11), end: at(12), resourceId: 'r' });
    expect(host.querySelector('.war-calendar__slot-note')!.textContent).toMatch(/^Hueco mié.*11:00–12:00, Room$/);
    calendar.setOptions({ freeBusy: { enabled: true } });
    calendar.flush();
    await waitForRules();
    const legend = host.querySelector('.war-calendar__freebusy-legend')!;
    expect(legend.getAttribute('aria-label')).toBe('Leyenda');
    expect(legend.textContent).toContain('Ocupado');
    expect(host.querySelector('.war-calendar__freebusy-block--busy[aria-label]')!.getAttribute('aria-label')).toContain('Ocupado');
  });
});

describe('slot query in a time zone', () => {
  it('counts the steps from the midnight the grid shows, also 5:45 from UTC', async () => {
    await make({ timeZone: 'Asia/Kathmandu', events: [] });
    const range = { start: new Date(Date.UTC(2025, 2, 12, 2)), end: new Date(Date.UTC(2025, 2, 12, 6)) };
    const slots = await calendar.getAvailableSlots({ duration: 60, resourceIds: ['r'], range });
    // The range is 07:45 to 11:45 in Kathmandu: the hours that fit start at 08:00, 09:00 and 10:00.
    expect(slots.map((s) => s.start.toISOString().slice(11, 16))).toEqual(['02:15', '03:15', '04:15']);
  });
});

describe('loads given by code', () => {
  const refused = (): string[] => {
    const out: string[] = [];
    calendar.on('eventchangerejected', ({ reasons }) => out.push(reasons.map((r) => r.message).join()));
    return out;
  };

  it('keeps any load where the calendar has no rules and set no loadField', async () => {
    await make({ resources: [{ id: 'r', title: 'Room' }] });
    expect(calendar.addEvent(event('own', at(15), at(16), 'r', { extendedProps: { load: 'high' } }))).not.toBeNull();
    expect(calendar.updateEvent('a', { extendedProps: { load: -1 } })).not.toBeNull();
  });

  it('refuses a load that is not a positive number, and leaves events without one alone', async () => {
    await make({ resources: [{ id: 'r', title: 'Lab', capacity: 3 }] });
    const reasons = refused();
    expect(calendar.addEvent(event('n', at(15), at(16), 'r', { extendedProps: { load: -1 } }))).toBeNull();
    expect(calendar.addEvent(event('t', at(15), at(16), 'r', { load: 'many' }))).toBeNull();
    expect(calendar.updateEvent('a', { extendedProps: { load: 0 } })).toBeNull();
    expect(calendar.addEvent(event('ok', at(15), at(16)))).not.toBeNull();
    expect(calendar.updateEvent('a', { title: 'Renamed' })).not.toBeNull();
    expect(calendar.getEvents()).toHaveLength(3);
    await vi.waitFor(() => expect(reasons).toEqual(Array(3).fill('The load of an event must be a positive number.')));
  });
});
