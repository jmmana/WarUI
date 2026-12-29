import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getBrokenLinks, getLinkIndex } from './dependency-rules.js';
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
const event = (id: string, from: Date, to: Date, resource = 'r') => ({ id, title: `Event ${id}`, start: from, end: to, resourceIds: [resource] });
const events = [event('a', at(9), at(10)), event('b', at(11), at(12), 's')];
const resources = [{ id: 'r', title: 'Room' }, { id: 's', title: 'Studio' }];

type Violation = import('./rule-types.js').CalendarLinkViolation;
type Validity = import('./rule-types.js').CalendarDragValidity;
const wait = (): Promise<unknown> => new Promise((done) => setTimeout(done, 60));

/** The shading is done in slices of a frame: wait for the last one. */
const waitForShading = (): Promise<void> => {
  const { rules } = calendar as unknown as { rules: { guard: { feedback: { shading: number } } } };
  return vi.waitFor(() => expect(rules.guard.feedback.shading).toBe(0), { timeout: 5000 });
};

/** The rules are downloaded on demand: wait for them when the options ask, then for the layout they follow. */
async function waitForRules(): Promise<void> {
  const { rules } = calendar as unknown as { rules: { isAsked(): boolean; guard?: unknown } };
  if (rules.isAsked()) await vi.waitFor(() => expect(rules.guard).toBeDefined(), { timeout: 5000 });
  await new Promise((done) => setTimeout(done, 20));
}

async function make(options: WarCalendarOptions = {}): Promise<{ violations: Violation[]; targets: Validity[]; messages: string[] }> {
  const seen = { violations: [] as Violation[], targets: [] as Validity[], messages: [] as string[] };
  calendar = new WarCalendar(host, { initialWidth: 700, initialHeight: 500, view: 'week', date: at(0), editable: true, events, resources, ...options });
  calendar.on('dependencyViolation', (d) => void seen.violations.push(d));
  calendar.on('dragValidity', (d) => void seen.targets.push(d));
  calendar.on('eventchangerejected', (d) => void seen.messages.push(d.reasons[0]!.message));
  calendar.mount();
  await waitForRules();
  return seen;
}
const drag = (id: string, minutes: number): boolean =>
  (calendar as unknown as { interactions: { commit(e: unknown, k: string, d: number, m: number): boolean } }).interactions.commit(calendar.getEventById(id), 'move', 0, minutes);
const element = (id: string): HTMLElement => host.querySelector<HTMLElement>(`[data-event-id="${id}"]`)!;
const described = (id: string): string => (element(id).getAttribute('aria-describedby') ?? '').split(' ').map((i) => document.getElementById(i)?.textContent ?? '').join();
const shaded = (): number[] => [...host.querySelectorAll<HTMLElement>('.war-calendar__cell--invalid[data-date="2025-03-12"]')].map((c) => Number(c.dataset['minutes']));
const pointer = (target: EventTarget, type: string, x: number, y: number): void =>
  void target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, clientX: x, clientY: y }));

describe('dependencies', () => {
  // [type, lag, moved event, minutes it may move, minutes it may not]
  it.each([
    ['FS', 0, 'b', -60, -90],
    ['SS', 0, 'b', -120, -150],
    ['FF', 0, 'b', -120, -150],
    ['SF', 0, 'b', -180, -210],
    ['FS', 30, 'b', -30, -60],
    ['FS', -30, 'b', -90, -120],
  ] as const)('evaluates %s with lag %i', async (type, lag, id, allowed, refused) => {
    const seen = await make({ dependencies: [{ from: 'a', to: 'b', type, lag }] });
    expect(drag(id, refused)).toBe(false);
    expect(seen.violations.at(-1)).toMatchObject({ reason: 'broken', dependencies: [{ from: 'a', to: 'b' }] });
    expect(drag(id, allowed)).toBe(true);
  });

  it('refuses moving a predecessor too, says why and highlights the link and the other event', async () => {
    const seen = await make({ dependencies: [{ from: 'a', to: 'b', lag: 30 }], showDependencies: true });
    expect(host.querySelectorAll('svg.war-calendar__dependency[aria-hidden="true"]')).toHaveLength(1);
    expect(drag('a', 60)).toBe(false);
    expect(seen.messages).toEqual(['Event b cannot start until 30 minutes after Event a ends.']);
    expect(host.querySelector('svg.war-calendar__dependency')!.hasAttribute('data-violated')).toBe(true);
    expect(element('b').classList).toContain('war-calendar__event--dependency-violated');
  });

  it('describes predecessors and successors, without arrows unless asked', async () => {
    await make({ dependencies: [{ from: 'a', to: 'b' }] });
    expect(described('a')).toContain('Successors: Event b');
    expect(described('b')).toContain('Predecessors: Event a');
    expect(host.querySelector('svg.war-calendar__dependency')).toBeNull();
  });

  it('reports a circle and a missing event when the data loads and does not enforce them', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const links = [{ from: 'a', to: 'b' }, { from: 'b', to: 'a' }, { from: 'a', to: 'gone' }];
    const seen = await make({ dependencies: links });
    expect(seen.violations.map((v) => [v.reason, v.dependencies.length])).toEqual([['cycle', 2], ['missing', 1]]);
    expect(warn).toHaveBeenCalledTimes(2);
    expect(drag('b', -150)).toBe(true);
    calendar.flush();
    await wait();
    expect(seen.violations).toHaveLength(2);
  });

  it('lets an already broken link be repaired step by step, not made worse', async () => {
    await make({ dependencies: [{ from: 'a', to: 'b', lag: 180 }] });
    expect(drag('b', -30)).toBe(false);
    expect(drag('b', 30)).toBe(true);
  });
});

describe('live feedback', () => {
  const linked = { dependencies: [{ from: 'a', to: 'b' }] };

  // jsdom has no layout: the pointer stays over the event and each pixel of dy is 1.25 minutes at 48px per hour.
  async function start(options: WarCalendarOptions): Promise<{ targets: Validity[]; minutes: (by: number) => Promise<void> }> {
    const seen = await make(options);
    const grabbed = element('b');
    pointer(grabbed, 'pointerdown', 10, 500);
    const ppm = (calendar as unknown as { geometry: { slotHeight: number; slotMinutes: number } }).geometry;
    return {
      targets: seen.targets,
      minutes: async (by) => {
        pointer(grabbed, 'pointermove', 10, 500 + by * (ppm.slotHeight / ppm.slotMinutes));
        await wait();
      },
    };
  }

  it('reports each new target, marks the ghost and shows the reason by the pointer', async () => {
    const { targets, minutes } = await start({ ...linked, dragFeedback: { cursor: true } });
    await minutes(-90);
    await minutes(-90);
    expect(targets.map((t) => t.validity)).toEqual(['invalid']);
    expect(document.body.style.cursor).toBe('not-allowed');
    expect(host.querySelector('.war-calendar__drag-reason')!.textContent).toBe('Event b cannot start until Event a ends.');
    await minutes(-60);
    expect(targets.map((t) => t.validity)).toEqual(['invalid', 'valid']);
    expect(host.querySelector('.war-calendar__drag-reason')).toBeNull();
    pointer(document, 'pointerup', 10, 500);
    expect(document.body.style.cursor).toBe('');
  });

  it('shades exactly the slots the drop refuses and clears them', async () => {
    const { minutes } = await start({ ...linked, dragFeedback: { shadeInvalid: true } });
    await minutes(-30);
    await waitForShading();
    const bad = shaded();
    expect(bad).toContain(9 * 60 + 30);
    expect(bad).not.toContain(10 * 60);
    pointer(document, 'keydown', 0, 0);
    pointer(document, 'pointerup', 10, 500);
    expect(shaded()).toEqual([]);
    for (const slot of [8 * 60, 9 * 60 + 30, 10 * 60, 14 * 60]) {
      const start = calendar.getEventById('b')!.start;
      const delta = slot - start.getHours() * 60 - start.getMinutes();
      expect([slot, delta === 0 || drag('b', delta)]).toEqual([slot, !bad.includes(slot)]);
      calendar.flush();
    }
  });

  it('shows an asynchronous eventAllow as checking, then its answer', async () => {
    let answer: (ok: boolean) => void = () => {};
    const { targets, minutes } = await start({ dragFeedback: { cursor: true }, eventAllow: () => new Promise<boolean>((done) => (answer = done)) });
    await minutes(60);
    expect(targets.at(-1)!.validity).toBe('checking');
    expect(host.querySelector('.war-calendar__drag-reason')!.textContent).toBe('Checking…');
    answer(false);
    await wait();
    expect(targets.at(-1)!.validity).toBe('invalid');
    // Destroyed in the middle of the drag, the pointer must come back.
    calendar.destroy();
    expect(document.body.style.cursor).toBe('');
  });

  it('shades the slots where a new event cannot be created', async () => {
    await make({ dragFeedback: { shadeInvalid: true }, selectable: true, blackouts: [{ start: at(12), end: at(13) }] });
    const cell = host.querySelector<HTMLElement>('.war-calendar__slot[data-date="2025-03-12"][data-minutes="480"]')!;
    pointer(cell, 'pointerdown', 10, 10);
    pointer(cell, 'pointermove', 10, 40);
    await waitForShading();
    expect(shaded()).toEqual([12 * 60, 12 * 60 + 30]);
    pointer(document, 'pointerup', 10, 40);
    expect(shaded()).toEqual([]);
  });

  it('reports every step of a keyboard move', async () => {
    const seen = await make({ ...linked, dragFeedback: {} });
    for (const key of ['ArrowUp', 'ArrowUp', 'ArrowUp']) {
      element('b').dispatchEvent(new KeyboardEvent('keydown', { key, altKey: true, bubbles: true }));
      await wait();
    }
    expect(seen.targets.map((t) => t.validity)).toEqual(['valid', 'valid', 'invalid']);
    expect(seen.messages).toEqual(['Event b cannot start until Event a ends.']);
  });
});

describe('before the rules have arrived', () => {
  it('holds back a form that is saved, and then judges it', async () => {
    const options: WarCalendarOptions = { initialWidth: 700, initialHeight: 500, view: 'week', date: at(0), editable: true, events, eventOverlap: false, resources: [{ id: 'r', title: 'Room', eventOverlap: false }] };
    calendar = new WarCalendar(host, options);
    calendar.mount();
    const save = (hour: number): boolean =>
      (calendar as unknown as { editor: { commitForm(e: null, v: object): boolean } }).editor.commitForm(null, { title: 'N', start: at(hour, 15), end: at(hour, 45), allDay: false, resourceIds: ['r'] });
    expect(save(9)).toBe(false);
    expect(save(15)).toBe(false);
    await waitForRules();
    expect(calendar.getEvents()).toHaveLength(2);
    expect(save(15)).toBe(true);
  });
});

describe('many links', () => {
  const chain = (length: number) => Array.from({ length }, (_, i) => ({ from: `e${i}`, to: `e${i + 1}` }));
  const circle = (...ids: string[]) => ids.map((from, i) => ({ from, to: ids[(i + 1) % ids.length]! }));

  it.each([[['a']], [['a', 'b']], [['a', 'b', 'c']]])('finds the circle of %j', (ids) => {
    const links = circle(...ids);
    expect([...getLinkIndex(links).cyclic]).toEqual(links);
  });

  it('leaves the tails of a circle enforced', () => {
    const tails = [{ from: 'c', to: 'd' }, { from: 'z', to: 'a' }];
    const links = [...circle('a', 'b', 'c'), ...tails];
    const { cyclic } = getLinkIndex(links);
    expect(cyclic.size).toBe(3);
    expect(tails.some((tail) => cyclic.has(tail))).toBe(false);
  });

  it('asks only for the events beside the changed one in a chain of 2,000, and indexes it once', () => {
    const links = chain(2000);
    const getEvent = vi.fn((id: string) => ({ id, title: id, start: at(9), renderEnd: at(10) }));
    const fake = { options: () => ({ dependencies: links }), getEvent } as unknown as Parameters<typeof getBrokenLinks>[0];
    const change = { kind: 'move' as const, id: 'e1000', start: at(7), end: at(8), allDay: false, resourceIds: [] };
    expect(getBrokenLinks(fake, change).map((broken) => broken.link.to)).toEqual(['e1000']);
    expect(getEvent).toHaveBeenCalledTimes(4);
    expect(getLinkIndex(links)).toBe(getLinkIndex(links));
    expect(getLinkIndex(links).cyclic.size).toBe(0);
  });
});

describe('a gesture the browser takes over', () => {
  it('clears the feedback, commits nothing and lets the next drag work', async () => {
    const seen = await make({ dependencies: [{ from: 'a', to: 'b' }], dragFeedback: { shadeInvalid: true, cursor: true } });
    const { slotHeight, slotMinutes } = (calendar as unknown as { geometry: { slotHeight: number; slotMinutes: number } }).geometry;
    const gesture = async (by: number, end: string): Promise<void> => {
      const grabbed = element('b');
      pointer(grabbed, 'pointerdown', 10, 500);
      pointer(grabbed, 'pointermove', 10, 500 + by * (slotHeight / slotMinutes));
      await wait();
      pointer(document, end, 10, 500);
    };
    await gesture(-90, 'pointercancel');
    expect([shaded(), host.querySelector('.war-calendar__drag-reason'), host.querySelector('.war-calendar__ghost'), host.querySelector('[data-dragging]'), document.body.style.cursor]).toEqual([[], null, null, null, '']);
    pointer(document, 'pointerup', 10, 500);
    await wait();
    expect(calendar.getEventById('b')!.start.getTime()).toBe(at(11).getTime());
    expect(seen.messages).toEqual([]);
    await gesture(60, 'pointerup');
    expect(calendar.getEventById('b')!.start.getTime()).toBe(at(12).getTime());
  });
});
