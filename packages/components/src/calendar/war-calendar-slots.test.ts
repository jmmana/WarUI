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
const hours = (slots: readonly { start: Date }[]): number[] => slots.map((s) => s.start.getHours() + s.start.getMinutes() / 60);
const range = { start: at(8), end: at(12) };

describe('slot query', () => {
  it('returns the aligned free slots that pass every rule', async () => {
    await make({ bufferAfter: 30 });
    expect(hours(await calendar.getAvailableSlots({ duration: 60, step: 30, resourceIds: ['r'], range }))).toEqual([10.5, 11]);
    expect(hours(await calendar.getAvailableSlots({ duration: 60, resourceIds: ['s'], range }))).toEqual([8, 9, 10, 11]);
    expect(await calendar.getAvailableSlots({ duration: 600, resourceIds: ['r'], range })).toEqual([]);
  });

  it('works before any rule was asked, keeps to the limit and orders by time then resource', async () => {
    await make();
    const slots = await calendar.getAvailableSlots({ duration: 60, range, limit: 3 });
    expect(slots.map((s) => `${s.start.getHours()} ${s.resourceId}`)).toEqual(['8 r', '8 s', '9 s']);
    await expect(calendar.getAvailableSlots({ duration: 0, range })).rejects.toThrow(RangeError);
  });

  it('awaits an asynchronous eventAllow when asked where an event can move', async () => {
    await make({ eventAllow: (change) => Promise.resolve(change.start.getHours() !== 10) });
    expect(hours(await calendar.getAvailableSlots({ duration: 60, eventId: 'b', resourceIds: ['r'], range }))).toEqual([8, 11]);
  });

  it('only returns slots a drop accepts', async () => {
    await make({ blackouts: [{ start: at(11), end: at(12) }], minNotice: 0 });
    vi.spyOn(Date, 'now').mockReturnValue(at(8).getTime());
    const slots = await calendar.getAvailableSlots({ duration: 60, step: 60, eventId: 'b', resourceIds: ['r'], range: { start: at(8), end: at(13) } });
    expect(hours(slots)).toEqual([8, 10, 12]);
    for (const slot of slots) {
      expect(drag('b', (slot.start.getTime() - calendar.getEventById('b')!.start.getTime()) / 60_000)).toBe(true);
      await waitForRules();
    }
  });

  it('outlines the slots, focuses one and says which', async () => {
    await make();
    const slots = await calendar.getAvailableSlots({ duration: 60, resourceIds: ['r'], range });
    await calendar.showSlots(slots, slots[1]);
    expect(host.querySelectorAll('.war-calendar__cell--slot')).toHaveLength(slots.length);
    expect((document.activeElement as HTMLElement).dataset['minutes']).toBe('600');
    expect(host.querySelector('.war-calendar__slot-note')!.textContent).toMatch(/^Free slot .*, Room$/);
  });
});

describe('suggestions', () => {
  const offered = (): HTMLButtonElement[] => [...host.querySelectorAll<HTMLButtonElement>('.war-calendar__rejection button')];
  const times = (): string[] => offered().map((b) => b.textContent.replace(/\s/g, ' ').replace(/^\S+ /, '').replace(', Room', ''));
  const on = { suggestions: { enabled: true, count: 3 } };

  it('offers the nearest free times of the same resource and applies one', async () => {
    await make(on);
    const accepted: unknown[] = [];
    calendar.on('suggestionAccepted', (d) => void accepted.push(d.suggestion));
    expect(drag('b', -240)).toBe(false);
    expect(times()).toEqual(['8:00 AM', '10:00 AM', '7:30 AM']);
    offered()[1]!.click();
    expect(calendar.getEventById('b')!.start.getTime()).toBe(at(10).getTime());
    expect(accepted).toHaveLength(1);
  });

  it('checks a suggestion again when it is taken up', async () => {
    await make(on);
    drag('b', -240);
    calendar.addEvent(event('c', at(8), at(9)));
    offered()[0]!.click();
    expect(calendar.getEventById('b')!.start.getTime()).toBe(at(13).getTime());
    await vi.waitFor(() => expect(host.querySelector('.war-calendar__rejection')!.textContent).toMatch(/^That time was just taken/));
    expect(times()[0]).toBe('10:00 AM');
  });

  it.each(['any-resource', 'nearest-time'] as const)('takes other resources with %s', async (strategy) => {
    await make({ suggestions: { enabled: true, strategy } });
    drag('b', -240);
    expect(times()).toEqual(['9:00 AM, Studio', '8:30 AM, Studio', '9:30 AM, Studio']);
  });

  it('focuses the first button after a keyboard move, and says when there is none', async () => {
    await make(on);
    host.querySelector<HTMLElement>('[data-event-id="b"]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift', bubbles: true }));
    drag('b', -240);
    expect(document.activeElement).toBe(offered()[0]);
    calendar.setOptions({ blackouts: [{ start: at(0, 0, 1), end: at(0, 0, 25) }] });
    calendar.flush();
    await waitForRules();
    drag('b', 60);
    expect(offered()).toEqual([]);
    await vi.waitFor(() => expect(host.querySelector('.war-calendar__rejection-alert')!.textContent).toContain('No other time is free.'));
  });

  it('offers nothing for a locked event', async () => {
    await make({ ...on, lockMode: 'full', rejectionFeedback: {}, events: [event('a', at(9), at(10), 'r', { extendedProps: { locked: true } })] });
    expect(drag('a', 60)).toBe(false);
    expect(offered()).toEqual([]);
  });
});

describe('free and busy', () => {
  const labels = (): string[] => [...host.querySelectorAll('.war-calendar__freebusy-resource [aria-label*="12"]')].map((b) => b.getAttribute('aria-label')!).filter((l) => l.includes('Mar'));
  const ofRoom = (): string[] => labels().filter((l) => l.startsWith('Room') && /Wed/.test(l)).map((l) => l.slice(l.search(/(Free|Busy|Tentative|Unavailable) \d/)));

  it('never puts a title in the page with busy-only', async () => {
    await make({ locale: 'en-US', freeBusy: { enabled: true, privacy: 'busy-only' } });
    expect(host.innerHTML).not.toContain('Secret');
    expect(host.querySelector('.war-calendar__event')).toBeNull();
    expect(ofRoom().filter((l) => l.startsWith('Busy'))).toEqual(['Busy 09:00–10:00', 'Busy 13:00–14:00']);
  });

  it('gives four states, the stronger one winning, with a legend and the time in each name', async () => {
    const mixed = [event('a', at(9), at(11)), event('t', at(10), at(12), 'r', { extendedProps: { status: 'tentative' } })];
    await make({ events: mixed, locale: 'en-US', freeBusy: { enabled: true }, blackouts: [{ start: at(15), end: at(16) }] });
    expect(ofRoom()).toEqual(['Free 00:00–09:00', 'Busy 09:00–11:00: Secret a', 'Tentative 11:00–12:00: Secret t', 'Free 12:00–15:00', 'Unavailable 15:00–16:00', 'Free 16:00–24:00']);
    const legend = host.querySelector('.war-calendar__freebusy-legend')!;
    expect(legend.textContent).toBe('FreeTentativeBusyUnavailable');
    expect(host.querySelector('.war-calendar__freebusy-resource')!.getAttribute('aria-describedby')).toBe(legend.id);
  });

  it('takes precomputed blocks, says when a resource has none and goes back to the grid', async () => {
    await make({ locale: 'en-US', freeBusy: { enabled: true }, freeBusyData: [{ resourceId: 'r', start: at(9), end: at(9, 5), state: 'busy' }] });
    expect(ofRoom()).toContain('Busy 09:00–09:05');
    expect([...host.querySelectorAll('.war-calendar__freebusy-resource')][1]!.textContent).toContain('No information');
    calendar.setOptions({ freeBusy: null });
    calendar.flush();
    await waitForRules();
    expect(host.querySelector('.war-calendar__freebusy')).toBeNull();
    expect(host.querySelector('.war-calendar__event')).not.toBeNull();
  });
});

describe('availability shading', () => {
  const open = [{ daysOfWeek: [3], startTime: '09:00', endTime: '12:00' }, { daysOfWeek: [3], startTime: '13:00', endTime: '17:00' }];
  const shaded = (): number[] => [...host.querySelectorAll<HTMLElement>('.war-calendar__cell--unavailable[data-date="2025-03-12"]')].map((c) => Number(c.dataset['minutes']));

  it('shades exactly the slots no resource is available for and disables them', async () => {
    await make({ events: [], resources: [{ id: 'r', title: 'R', availability: open }, { id: 's', title: 'S', availability: [{ daysOfWeek: [3], startTime: '17:00', endTime: '18:00' }] }] });
    const closed = shaded();
    for (const [minutes, isClosed] of [[510, true], [540, false], [690, false], [720, true], [750, true], [780, false], [1050, false], [1080, true]] as const) {
      expect([minutes, closed.includes(minutes)]).toEqual([minutes, isClosed]);
    }
    expect(host.querySelector('.war-calendar__cell--unavailable')!.getAttribute('aria-disabled')).toBe('true');
  });

  it('shades only the part of a slot outside the hours', async () => {
    await make({ events: [], resources: [{ id: 'r', title: 'R', availability: [{ daysOfWeek: [3], startTime: '09:15', endTime: '17:00' }] }] });
    const cell = host.querySelector<HTMLElement>('.war-calendar__slot[data-date="2025-03-12"][data-minutes="540"]')!;
    expect(cell.dataset['closed']).toBe('0-50');
    expect(cell.hasAttribute('aria-disabled')).toBe(false);
  });

  it('only marks with shade, and leaves everything when one resource has no hours', async () => {
    await make({ events: [], availabilityConstraint: 'shade', resources: [{ id: 'r', title: 'R', availability: open }] });
    expect(shaded().length).toBeGreaterThan(0);
    expect(host.querySelector('[aria-disabled="true"].war-calendar__slot')).toBeNull();
    calendar.setOptions({ resources: [{ id: 'r', title: 'R', availability: open }, { id: 's', title: 'S' }] });
    calendar.flush();
    await waitForRules();
    expect(shaded()).toEqual([]);
  });
});
