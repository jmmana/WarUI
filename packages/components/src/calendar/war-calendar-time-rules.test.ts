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
const event = (id: string, from: Date, to: Date, extra: Record<string, unknown> = {}) => ({ id, title: `Event ${id}`, start: from, end: to, resourceIds: ['r'], ...(Object.keys(extra).length ? { extendedProps: extra } : {}) });
const events = [event('a', at(9), at(10)), event('b', at(13), at(14))];

type Refused = import('./rule-types.js').CalendarRefusedChange[];

/** The rules are downloaded on demand: wait for them when the options ask, then for the layout they follow. */
async function waitForRules(): Promise<void> {
  const { rules } = calendar as unknown as { rules: { isAsked(): boolean; guard?: unknown } };
  if (rules.isAsked()) await vi.waitFor(() => expect(rules.guard).toBeDefined(), { timeout: 5000 });
  await new Promise((done) => setTimeout(done, 20));
}

async function make(options: WarCalendarOptions = {}): Promise<Refused> {
  const refused: Refused = [];
  calendar = new WarCalendar(host, { initialWidth: 700, initialHeight: 500, view: 'week', date: at(0), editable: true, events, resources: [{ id: 'r', title: 'Room' }], ...options });
  calendar.on('eventchangerejected', (d) => void refused.push(d));
  calendar.mount();
  await waitForRules();
  return refused;
}
const commit = (id: string, kind: string, days: number, minutes: number): boolean =>
  (calendar as unknown as { interactions: { commit(e: unknown, k: string, d: number, m: number): boolean } }).interactions.commit(calendar.getEventById(id), kind, days, minutes);
const drag = (id: string, minutes: number, days = 0): boolean => commit(id, 'move', days, minutes);
const rules = (refused: Refused): string[] => refused.at(-1)!.reasons.map((r) => r.rule);
const element = (id: string): HTMLElement => host.querySelector<HTMLElement>(`[data-event-id="${id}"]`)!;
const described = (id: string): string => (element(id).getAttribute('aria-describedby') ?? '').split(' ').map((i) => document.getElementById(i)?.textContent ?? '').join();

describe('buffers', () => {
  it('refuses a start 5 minutes after another event ends and keeps the event data', async () => {
    const refused = await make({ bufferAfter: 15, showBuffers: true, snapMinutes: 5 });
    expect(drag('b', -175)).toBe(false);
    expect(rules(refused)).toEqual(['buffer']);
    expect(drag('b', -165)).toBe(true);
    expect(calendar.getEventById('a')!.end!.getTime()).toBe(at(10).getTime());
    expect(host.querySelectorAll('.war-calendar__buffer--after[aria-hidden="true"]').length).toBeGreaterThan(0);
    expect(described('a')).toContain('15 min cleanup after');
  });

  it('takes the event before the resource before the calendar', async () => {
    const refused = await make({ bufferAfter: 60, resources: [{ id: 'r', title: 'Room', bufferAfter: 30 }], events: [event('a', at(9), at(10), { bufferAfter: 0 }), events[1]!] });
    expect(drag('b', -180)).toBe(true);
    expect(refused).toEqual([]);
  });

  it('lets two buffers share time only with bufferOverlap', async () => {
    const options = { bufferBefore: 30, bufferAfter: 30 };
    const refused = await make(options);
    expect(drag('b', -150)).toBe(false);
    expect(rules(refused)).toEqual(['buffer']);
    calendar.setOptions({ bufferOverlap: true });
    calendar.flush();
    expect(drag('b', -150)).toBe(true);
  });
});

describe('availability', () => {
  const resources = [{ id: 'r', title: 'Room', availability: [{ daysOfWeek: [3], startTime: '09:00', endTime: '12:00' }, { daysOfWeek: [3], startTime: '13:00', endTime: '17:00' }, { daysOfWeek: [4], startTime: '22:00', endTime: '02:00' }] }];

  it('wants the event inside one interval, across midnight too', async () => {
    const refused = await make({ resources });
    expect(drag('a', 120)).toBe(true);
    expect(drag('a', 90)).toBe(false);
    expect(rules(refused)).toEqual(['availability']);
    calendar.flush();
    expect(drag('a', 720, 1)).toBe(true);
    expect(calendar.getEventById('a')!.start.getTime()).toBe(at(23, 0, 13).getTime());
  });

  it('never books a resource with no availability, and shade only marks', async () => {
    const closed = [{ id: 'r', title: 'Room', availability: [] }];
    const refused = await make({ resources: closed });
    expect(drag('a', 30)).toBe(false);
    expect(rules(refused)).toEqual(['availability']);
    calendar.setOptions({ availabilityConstraint: 'shade' });
    calendar.flush();
    await vi.waitFor(() => expect(element('a').classList.contains('war-calendar__event--outside-availability')).toBe(true));
    expect(drag('a', 30)).toBe(true);
    expect(described('b')).toContain('Outside availability');
  });
});

describe('blackouts', () => {
  const blackouts = [{ start: at(11), end: at(12), label: 'Maintenance', recurrence: { freq: 'daily' as const, count: 3 } }];

  it('refuses with the label, before availability, on every repeat', async () => {
    const refused = await make({ blackouts, resources: [{ id: 'r', title: 'Room', availability: [] }] });
    expect(drag('a', 90, 1)).toBe(false);
    expect(rules(refused)).toEqual(['blackout', 'availability']);
    expect(refused[0]!.reasons[0]!.message).toBe('Blocked: Maintenance');
  });

  it('names the blocked slots and flags an event already there', async () => {
    await make({ blackouts, events: [event('a', at(11), at(11, 30))] });
    await vi.waitFor(() => expect(element('a').classList.contains('war-calendar__event--blackout')).toBe(true));
    expect(described('a')).toContain('Blocked: Maintenance');
    expect(host.querySelectorAll('.war-calendar__cell--blackout').length).toBeGreaterThan(0);
    expect(calendar.getEvents().length).toBe(1);
  });

  it('leaves other resources free with a blackout of one', async () => {
    const refused = await make({ blackouts: [{ start: at(11), end: at(12), resourceIds: ['other'] }] });
    expect(drag('a', 120)).toBe(true);
    expect(refused).toEqual([]);
  });
});

describe('locked events', () => {
  const locked = [event('a', at(9), at(10), { locked: true }), events[1]!];

  it('refuses a drag and has no resize handle', async () => {
    const refused = await make({ lockMode: 'full', events: locked });
    expect(calendar.isEventLocked('a')).toBe(true);
    await vi.waitFor(() => expect(element('a').getAttribute('aria-readonly')).toBe('true'));
    expect(element('a').querySelector('.war-calendar__resize-handle')).toBeNull();
    expect(element('b').querySelector('.war-calendar__resize-handle')).not.toBeNull();
    expect(described('a')).toContain('Locked');
    expect(drag('a', 60)).toBe(false);
    expect(rules(refused)).toEqual(['locked']);
  });

  it('keeps others out of its time, whatever the resource allows', async () => {
    const refused = await make({ lockMode: 'full', events: locked, resources: [{ id: 'r', title: 'Room', eventOverlap: true }] });
    expect(drag('b', -240)).toBe(false);
    expect(rules(refused)).toEqual(['locked']);
  });

  it('says so on Delete and keeps it from the API without force', async () => {
    const refused = await make({ lockMode: 'full', events: locked });
    element('a').dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }));
    expect(rules(refused)).toEqual(['locked']);
    expect(calendar.updateEvent('a', { title: 'New' })).toBeNull();
    expect(calendar.removeEvent('a')).toBe(false);
    expect(calendar.getEventById('a')!.title).toBe('Event a');
    expect(calendar.updateEvent('a', { title: 'New' }, { force: true })!.title).toBe('New');
    expect(calendar.removeEvent('a', { force: true })).toBe(true);
  });

  it('lets the title be edited with position-only, and nothing changes without lockMode', async () => {
    await make({ lockMode: 'position-only', events: locked });
    expect(calendar.updateEvent('a', { title: 'New' })!.title).toBe('New');
    expect(calendar.updateEvent('a', { start: at(8) })).toBeNull();
    calendar.setOptions({ lockMode: null });
    calendar.flush();
    expect(calendar.updateEvent('a', { start: at(8) })).not.toBeNull();
  });
});

describe('duration and lead time', () => {
  it('refuses without clampDuration and stops at the limit with it', async () => {
    const refused = await make({ eventMinDuration: 30, eventMaxDuration: 120, rejectionFeedback: {} });
    expect(commit('a', 'resize-end', 0, 120)).toBe(false);
    expect(refused[0]!.reasons[0]).toMatchObject({ rule: 'max-duration', params: { minutes: 120 } });
    calendar.setOptions({ clampDuration: true });
    calendar.flush();
    await new Promise((done) => setTimeout(done, 30));
    expect(commit('a', 'resize-end', 0, 120)).toBe(true);
    expect(calendar.getEventById('a')!.end!.getTime()).toBe(at(11).getTime());
    await vi.waitFor(() => expect(host.querySelector('.war-calendar__rejection-alert')!.textContent).toBe('Stopped at the limit of 120 minutes.'));
  });

  it('takes the limits of the resource and names notice and horizon', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(at(8, 0, 11).getTime());
    const refused = await make({ eventMaxDuration: 240, minNotice: 1440, maxHorizon: 2880, resources: [{ id: 'r', title: 'Room', rules: { maxDuration: 60 } }] });
    expect(commit('a', 'resize-end', 0, 60)).toBe(false);
    expect(rules(refused)).toEqual(['max-duration']);
    expect(drag('a', -90)).toBe(false);
    expect(refused.at(-1)!.reasons[0]!.message).toBe('Changes must start at least 24 hours from now.');
    expect(drag('a', 0, 3)).toBe(false);
    expect(refused.at(-1)!.reasons[0]!.message).toBe('Changes can start at most 2 days from now.');
  });
});

describe('review cases', () => {
  it.each([
    { bufferBefore: 0, bufferAfter: 15 },
    { bufferAfter: 0 },
  ])('a resource with %o keeps the buffers', async (own) => {
    const refused = await make({ snapMinutes: 5, resources: [{ id: 'r', title: 'Room', ...own }], events: [event('a', at(9), at(10), own.bufferAfter ? {} : { bufferAfter: 15 }), events[1]!] });
    expect(drag('b', -175)).toBe(false);
    expect(rules(refused)).toEqual(['buffer']);
  });

  it('keeps everything that places a position-only locked event', async () => {
    await make({ lockMode: 'position-only', events: [event('a', at(9), at(10), { locked: true })] });
    for (const patch of [{ allDay: true }, { duration: 60 }, { recurrence: { freq: 'daily' as const } }, { rrule: 'FREQ=DAILY' }, { exdates: [at(9)] }, { resourceIds: ['x'] }, { extendedProps: { locked: true, rrule: 'FREQ=DAILY' } }]) {
      expect([patch, calendar.updateEvent('a', patch)]).toEqual([patch, null]);
    }
    expect(calendar.updateEvent('a', { title: 'New', color: 'CanvasText' })!.title).toBe('New');
  });

  it('shades a blackout at the time the zone shows', async () => {
    await make({ timeZone: 'Asia/Tokyo', date: '2025-03-12', events: [], blackouts: [{ start: '2025-03-12T00:00:00Z', end: '2025-03-12T01:00:00Z', label: 'X' }] });
    const cells = [...host.querySelectorAll<HTMLElement>('.war-calendar__cell--blackout')].map((c) => `${c.dataset['date']} ${c.dataset['minutes']}`);
    expect(cells).toEqual(['2025-03-12 540', '2025-03-12 570']);
  });
});
