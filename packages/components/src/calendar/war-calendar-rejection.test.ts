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

const at = (hour: number, minute = 0, day = 12): Date => new Date(2025, 2, day, hour, minute);
const event = (id: string, from: Date, to: Date, room: string) => ({ id, title: `Event ${id}`, start: from, end: to, resourceIds: [room] });
const rooms = [{ id: 'a', title: 'Room A', eventOverlap: false }, { id: 'b', title: 'Room B', eventOverlap: true }];
const events = [event('a1', at(9), at(10), 'a'), event('a2', at(11), at(12), 'a'), event('b1', at(9), at(10), 'b'), event('b2', at(11), at(12), 'b')];

interface Heard {
  refused: import('./rule-guard.js').CalendarRefusedChange[];
  reasons: string[];
}

/** The rules are downloaded on demand: wait for them when the options ask, then for the layout they follow. */
async function waitForRules(): Promise<void> {
  const { rules } = calendar as unknown as { rules: { isAsked(): boolean; guard?: unknown } };
  if (rules.isAsked()) await vi.waitFor(() => expect(rules.guard).toBeDefined(), { timeout: 5000 });
  await new Promise((done) => setTimeout(done, 20));
}

async function make(options: WarCalendarOptions = {}): Promise<Heard> {
  const heard: Heard = { refused: [], reasons: [] };
  calendar = new WarCalendar(host, { initialWidth: 700, initialHeight: 500, view: 'week', date: at(0), editable: true, events, resources: rooms, ...options });
  calendar.on('eventchangerejected', (d) => void heard.refused.push(d));
  calendar.on('eventrejected', (d) => void heard.reasons.push(d.reason));
  calendar.mount();
  await waitForRules();
  return heard;
}

const startOf = (id: string): number => calendar.getEventById(id)!.start.getTime();
const spoken = (): string => host.querySelector('.war-calendar__rejection-alert')?.textContent ?? '';
const interactions = (): { commit(e: unknown, kind: string, days: number, minutes: number): boolean } => (calendar as unknown as { interactions: ReturnType<typeof interactions> }).interactions;
const drag = (id: string, minutes: number, kind = 'move'): boolean => interactions().commit(calendar.getEventById(id), kind, 0, minutes);

describe('refusing overlaps per resource', () => {
  it('refuses the drop in the room that does not allow it and leaves the store', async () => {
    const heard = await make();
    expect(drag('a2', -90)).toBe(false);
    expect(startOf('a2')).toBe(at(11).getTime());
    expect(heard.reasons).toEqual(['overlap']);
    expect(heard.refused[0]).toMatchObject({ change: { kind: 'move', id: 'a2', start: at(9, 30) }, reasons: [{ rule: 'overlap' }] });
    expect(heard.refused[0]!.event!.id).toBe('a2');
    await vi.waitFor(() => expect(spoken()).toMatch(/^Room A is already booked 9:00.*10:00/));
  });

  it('applies the same rules to the keyboard, and focus stays on the event', async () => {
    const heard = await make();
    const element = (): HTMLElement => host.querySelector<HTMLElement>('.war-calendar__event[data-event-id="a2"]')!;
    for (let step = 0; step < 3; step++) {
      element().focus();
      element().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', altKey: true, bubbles: true, cancelable: true }));
      calendar.flush();
      await new Promise((done) => setTimeout(done, 10));
    }
    expect(startOf('a2')).toBe(at(10).getTime());
    expect(heard.reasons).toEqual(['overlap']);
    expect(document.activeElement).toBe(element());
  });

  it('accepts the same drop in the room that allows it, over the global value', async () => {
    const heard = await make({ eventOverlap: false });
    expect(drag('b2', -90)).toBe(true);
    expect(startOf('b2')).toBe(at(9, 30).getTime());
    expect(heard.refused).toEqual([]);
  });

  it('refuses a resize that would contain another event', async () => {
    await make({ events: [event('a1', at(9), at(10), 'a'), event('a2', at(11), at(12), 'a')] });
    expect(drag('a1', 180, 'resize-end')).toBe(false);
    expect(calendar.getEventById('a1')!.end!.getTime()).toBe(at(10).getTime());
  });

  it('refuses a create of the editor and adds nothing', async () => {
    const heard = await make({ eventOverlap: false, resources: [{ id: 'a', title: 'Room A', eventOverlap: false }] });
    const editor = (calendar as unknown as { editor: { commitForm(event: null, values: unknown): boolean } }).editor;
    expect(editor.commitForm(null, { title: 'New', start: at(9, 15), end: at(9, 45), allDay: false })).toBe(false);
    expect(calendar.getEvents().length).toBe(4);
    expect(heard.refused[0]).toMatchObject({ event: null, change: { kind: 'create' } });
  });

  it('changes nothing without a rule option', async () => {
    const heard = await make({ resources: [{ id: 'a', title: 'Room A' }], eventOverlap: false });
    expect(drag('a2', -90)).toBe(false);
    expect(heard.reasons).toEqual(['overlap']);
    expect(heard.refused).toEqual([]);
    expect(spoken()).toBe('');
  });
});

describe('rejection messages', () => {
  it('lists every broken rule, the most severe first, with own texts and a formatter', async () => {
    const heard = await make({
      eventMaxDuration: 60,
      messages: { overlap: '<b>{who}</b> ist belegt' },
      formatRejection: (reason) => (reason.rule === 'max-duration' ? `max ${reason.params['minutes']}` : null),
    });
    expect(drag('a1', 120, 'resize-end')).toBe(false);
    expect(heard.refused[0]!.reasons.map((r) => r.rule)).toEqual(['overlap', 'max-duration']);
    await vi.waitFor(() => expect(spoken()).toBe('<b>Room A</b> ist belegt max 60'));
    expect(host.querySelector('.war-calendar__rejection-alert b')).toBeNull();
  });

  it('shows a toast that Escape dismisses without taking focus, right to left in Arabic', async () => {
    await make({ rejectionFeedback: { mode: 'toast' }, locale: 'ar' });
    drag('a2', -90);
    const note = host.querySelector<HTMLElement>('.war-calendar__rejection')!;
    expect(note.dir).toBe('rtl');
    expect(note.getAttribute('aria-hidden')).toBe('true');
    expect(note.contains(document.activeElement)).toBe(false);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(host.querySelector('.war-calendar__rejection')).toBeNull();
  });

  it('shows nothing in mode none but still announces, and many refusals leave one message', async () => {
    await make({ rejectionFeedback: { mode: 'none' } });
    drag('a2', -90);
    drag('a2', -90);
    expect(host.querySelector('.war-calendar__rejection')).toBeNull();
    await vi.waitFor(() => expect(spoken()).not.toBe(''));
    expect(host.querySelectorAll('.war-calendar__rejection-alert').length).toBe(1);
  });
});

describe('custom constraints', () => {
  const twoADay = { id: 'two-a-day', message: 'No more than 2 a day.', validate: ({ change, events: held, resource }: import('./rule-guard.js').CalendarConstraintContext) => held.filter((e) => e.id !== change.id && e.resourceIds.includes(resource!.id) && e.start.getDate() === change.start.getDate()).length < 2 };

  it('adds and removes rules at run time', async () => {
    const heard = await make();
    calendar.addEvent(event('a3', at(9, 0, 13), at(10, 0, 13), 'a'));
    calendar.addConstraint(twoADay);
    calendar.flush();
    await new Promise((done) => setTimeout(done, 20));
    expect(interactions().commit(calendar.getEventById('a3'), 'move', -1, 300)).toBe(false);
    expect(heard.refused[0]!.reasons).toMatchObject([{ rule: 'two-a-day', message: 'No more than 2 a day.' }]);
    calendar.removeConstraint('two-a-day');
    calendar.flush();
    expect(interactions().commit(calendar.getEventById('a3'), 'move', -1, 300)).toBe(true);
  });

  it('refuses when a rule throws, and a rule cannot change the store', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const heard = await make({
      constraints: [
        { id: 'writes', validate: ({ events: held }) => void held[0]!.start.setFullYear(1999) },
        { id: 'throws', validate: () => { throw new Error('broken'); } },
      ],
    });
    expect(drag('a1', 60)).toBe(false);
    expect(heard.refused[0]!.reasons.map((r) => r.rule)).toEqual(['throws']);
    expect(heard.reasons).toEqual(['not-allowed']);
    expect(error).toHaveBeenCalled();
    expect(startOf('a1')).toBe(at(9).getTime());
  });

  it('lets beforeeventchange and eventAllow refuse too', async () => {
    const heard = await make({ rejectionFeedback: {}, eventAllow: () => Promise.resolve(false) });
    expect(drag('a1', 30)).toBe(true);
    await vi.waitFor(() => expect(heard.refused.length).toBe(1));
    expect(startOf('a1')).toBe(at(9).getTime());
    calendar.on('beforeeventchange', () => false);
    expect(drag('a1', 30)).toBe(false);
  });
});

describe('capacity', () => {
  const studio = [{ id: 's', title: 'Studio', capacity: 2 }];
  const held = [event('x', at(9), at(10), 's'), { ...event('y', at(11), at(12), 's'), extendedProps: { load: 1 } }, event('z', at(13), at(14), 's')];

  it('accepts what fits and refuses what does not, naming what is left', async () => {
    const heard = await make({ resources: studio, events: [...held, { ...event('w', at(15), at(16), 's'), extendedProps: { load: 2 } }], eventOverlap: false });
    expect(drag('y', -120)).toBe(true);
    calendar.flush();
    expect(drag('z', -240)).toBe(false);
    expect(heard.refused[0]!.reasons).toMatchObject([{ rule: 'capacity', params: { remaining: 0, capacity: 2 } }]);
    expect(drag('w', -360)).toBe(false);
    expect(heard.refused[1]!.reasons[0]!.message).toBe('Studio has 0 of 2 left at that time.');
  });

  it('refuses a load that is not a positive number', async () => {
    const heard = await make({ resources: studio, events: [{ ...event('x', at(9), at(10), 's'), extendedProps: { load: -1 } }] });
    expect(drag('x', 60)).toBe(false);
    expect(heard.refused[0]!.reasons.map((r) => r.rule)).toEqual(['invalid-load']);
  });
});

describe('where a refusal is shown', () => {
  it('puts a tooltip by the event and slides it back', async () => {
    const animate = vi.fn();
    Object.assign(HTMLElement.prototype, { animate });
    await make({ rejectionFeedback: { mode: 'tooltip' }, revertOnReject: 'animate' });
    drag('a2', -90);
    expect(host.querySelector('.war-calendar__rejection--tooltip')!.textContent).toMatch(/Room A/);
    expect(animate).toHaveBeenCalledWith([{ transform: expect.stringContaining('translate') as string }, { transform: 'translate(0, 0)' }], expect.anything());
    delete (HTMLElement.prototype as { animate?: unknown }).animate;
  });
});

describe('a rule or a text function that misbehaves', () => {
  it('passes a rule that answers null', async () => {
    const heard = await make({ constraints: [{ id: 'none', validate: () => null }] });
    expect(drag('a1', 30)).toBe(true);
    expect(heard.refused).toEqual([]);
  });

  it('refuses with the built-in text when formatRejection throws or messages holds no string', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const heard = await make({ messages: { overlap: 5 } as unknown as Record<string, string>, formatRejection: () => { throw new Error('broken'); } });
    expect(drag('a2', -90)).toBe(false);
    expect(startOf('a2')).toBe(at(11).getTime());
    expect(heard.refused[0]!.reasons[0]!.message).toMatch(/^Room A is already booked/);
    expect(error).toHaveBeenCalled();
  });

  it('marks with the built-in text when conflictTooltip throws', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    await make({ conflictDetection: { enabled: true }, conflictTooltip: () => { throw new Error('broken'); }, events: [event('x', at(9), at(10), 'a'), event('y', at(9), at(10), 'a')] });
    await vi.waitFor(() => expect(host.querySelector('.war-calendar__conflict-text')?.textContent).toMatch(/^Conflicts with 1 event/));
    expect(error).toHaveBeenCalled();
  });

  it('leaves no message, listener or timer behind when destroyed', async () => {
    await make({ rejectionFeedback: { duration: 100_000 } });
    const added = vi.spyOn(document, 'addEventListener');
    const removed = vi.spyOn(document, 'removeEventListener');
    drag('a2', -90);
    const listener = added.mock.calls.find((call) => call[0] === 'keydown')![1];
    const timers = vi.spyOn(globalThis, 'clearTimeout');
    calendar.destroy();
    expect(removed.mock.calls.some((call) => call[0] === 'keydown' && call[1] === listener)).toBe(true);
    expect(timers.mock.calls.length).toBeGreaterThanOrEqual(2);
  });
});
