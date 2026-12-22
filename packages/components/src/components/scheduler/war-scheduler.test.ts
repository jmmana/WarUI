import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-scheduler.js';
import '../../locales/es.js';
import type { WarScheduler } from './war-scheduler.js';
import type {
  WarSchedulerChangeDetail,
  WarSchedulerEvent,
} from './scheduler-types.js';

const EVENTS: WarSchedulerEvent[] = [
  {
    id: 'a',
    title: 'Check-up',
    start: '2026-03-03T14:00:00Z',
    end: '2026-03-03T15:00:00Z',
    resourceId: 'r1',
  },
  {
    id: 'b',
    title: 'Follow-up',
    start: '2026-03-03T14:30:00Z',
    end: '2026-03-03T15:30:00Z',
    resourceId: 'r2',
  },
  {
    id: 'c',
    title: 'Course',
    start: '2026-03-04',
    end: '2026-03-05',
    allDay: true,
  },
];

const BASE = {
  events: EVENTS,
  date: '2026-03-03',
  timeZone: 'UTC',
  now: '2026-03-03T10:00:00Z',
};

async function mount(props: Partial<WarScheduler> = {}, lang = 'en-US') {
  const scheduler = document.createElement('war-scheduler');
  scheduler.lang = lang;
  Object.assign(scheduler, BASE, props);
  document.body.append(scheduler);
  await scheduler.updateComplete;
  return scheduler;
}

const all = (host: WarScheduler, selector: string) =>
  Array.from(host.shadowRoot!.querySelectorAll<HTMLElement>(selector));
const one = (host: WarScheduler, selector: string) =>
  host.shadowRoot!.querySelector<HTMLElement>(selector)!;
const event = (host: WarScheduler, key: string) =>
  one(host, `[data-key="${key}"]`);
const press = (
  target: HTMLElement,
  key: string,
  more: KeyboardEventInit = {},
) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...more,
    }),
  );
const detailsOf = <T>(host: WarScheduler, name: string) => {
  const seen: T[] = [];
  host.addEventListener(name, (e) => seen.push((e as CustomEvent<T>).detail));
  return seen;
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('war-scheduler views', () => {
  it('shows a week of the locale with events and one tab stop per group', async () => {
    const scheduler = await mount();
    const headings = all(scheduler, '[part="column-header"]');
    expect(headings).toHaveLength(7);
    expect(headings[0]!.getAttribute('aria-label')).toContain('Sunday');
    expect(all(scheduler, '[data-key]')).toHaveLength(3);
    expect(all(scheduler, '[role="gridcell"][tabindex="0"]')).toHaveLength(1);
    await vi.waitFor(() =>
      expect(all(scheduler, '[data-key][tabindex="0"]')).toHaveLength(1),
    );
    expect(event(scheduler, 'a').getAttribute('aria-label')).toContain(
      'Check-up, Tuesday, March 3, 2:00 PM',
    );
  });

  it('starts the week on Monday in Spain and speaks Spanish', async () => {
    const scheduler = await mount({}, 'es-ES');
    const first = one(scheduler, '[part="column-header"]');
    expect(first.getAttribute('aria-label')).toContain('lunes');
    expect(one(scheduler, '.views').textContent).toContain('Semana laboral');
  });

  it('shows five days in the work week and switches views for the user', async () => {
    const scheduler = await mount({ view: 'work-week' });
    expect(all(scheduler, '[part="column-header"]')).toHaveLength(5);
    const changes = detailsOf(scheduler, 'war-view-change');
    one(scheduler, '[data-view="agenda"]').click();
    await scheduler.updateComplete;
    expect(changes).toEqual([{ view: 'agenda', previous: 'work-week' }]);
    expect(all(scheduler, '.agenda h3')).toHaveLength(3);
  });

  it('lets the application keep the date', async () => {
    const scheduler = await mount();
    scheduler.addEventListener('war-date-change', (e) => e.preventDefault());
    scheduler.next();
    expect(scheduler.date).toBe('2026-03-03');
  });

  it('shows resources as columns of the day view', async () => {
    const scheduler = await mount({
      view: 'day',
      resources: [
        { id: 'r1', title: 'Room 1' },
        { id: 'r2', title: 'Room 2' },
      ],
    });
    const headings = all(scheduler, '[part="column-header"]').map((h) =>
      h.textContent.trim(),
    );
    expect(headings).toEqual(['Room 1', 'Room 2']);
    expect(
      event(scheduler, 'b').closest('[data-col]')!.getAttribute('data-col'),
    ).toBe('1');
  });

  it('counts what a month day hides and opens the day', async () => {
    const events = ['a', 'b', 'c', 'd'].map((id) => ({
      id,
      title: id,
      start: '2026-03-10T09:00:00Z',
    }));
    const scheduler = await mount({ view: 'month', events });
    const more = one(scheduler, '[data-more]');
    expect(more.textContent.trim()).toBe('+2 more');
    more.click();
    await scheduler.updateComplete;
    expect(scheduler.view).toBe('day');
    expect(scheduler.date).toBe('2026-03-10');
  });

  it('shows repeated events in the chosen zone across the DST change', async () => {
    const scheduler = await mount({
      timeZone: 'America/New_York',
      date: '2026-03-09',
      events: [
        {
          id: 's',
          title: 'Weekly',
          start: '2026-03-02T09:00',
          end: '2026-03-02T10:00',
          timeZone: 'America/Bogota',
          recurrence: { frequency: 'weekly' },
        },
      ],
    });
    expect(event(scheduler, 's@2026-03-09').textContent).toContain('10:00');
  });
});

describe('war-scheduler data and actions', () => {
  it('asks the provider once for each range and retries after a failure', async () => {
    const provider = vi
      .fn()
      .mockRejectedValueOnce(new Error('no'))
      .mockResolvedValue(EVENTS);
    const scheduler = await mount({ provider });
    await vi.waitFor(() =>
      expect(one(scheduler, '[part="retry"]')).not.toBeNull(),
    );
    one(scheduler, '[part="retry"]').click();
    await vi.waitFor(() =>
      expect(all(scheduler, '[data-key]')).toHaveLength(3),
    );
    expect(provider).toHaveBeenCalledTimes(2);
    expect(provider.mock.calls[0]![0]).toMatchObject({
      start: '2026-03-01T00:00:00.000Z',
      end: '2026-03-08T00:00:00.000Z',
    });
  });

  it('reports a chosen slot and opens the details slot', async () => {
    const scheduler = await mount();
    scheduler.innerHTML = '<form slot="details"></form>';
    const chosen = detailsOf(scheduler, 'war-slot-select');
    one(scheduler, '[data-col="2"][data-row="18"]').click();
    await scheduler.updateComplete;
    expect(chosen[0]).toMatchObject({
      start: '2026-03-03T09:00:00Z',
      end: '2026-03-03T09:30:00Z',
      allDay: false,
    });
    expect((one(scheduler, 'dialog') as HTMLDialogElement).open).toBe(true);
  });

  it('chooses several slots with the keyboard', async () => {
    const scheduler = await mount();
    const chosen = detailsOf(scheduler, 'war-slot-select');
    one(scheduler, '[data-col="0"][data-row="0"]').click();
    press(one(scheduler, '[data-col="0"][data-row="0"]'), 'ArrowDown', {
      shiftKey: true,
    });
    await scheduler.updateComplete;
    press(one(scheduler, '[data-col="0"][data-row="1"]'), 'Enter');
    expect(chosen[1]).toMatchObject({
      start: '2026-03-01T00:00:00Z',
      end: '2026-03-01T01:00:00Z',
    });
  });

  it('moves and resizes with the keyboard and keeps the change', async () => {
    const scheduler = await mount();
    const changes = detailsOf<WarSchedulerChangeDetail>(
      scheduler,
      'war-event-change',
    );
    press(event(scheduler, 'a'), 'ArrowDown', { altKey: true });
    await vi.waitFor(() => expect(changes).toHaveLength(1));
    await scheduler.updateComplete;
    press(event(scheduler, 'a'), 'ArrowDown', { shiftKey: true });
    await vi.waitFor(() => expect(changes).toHaveLength(2));
    expect(scheduler.events[0]).toMatchObject({
      start: '2026-03-03T14:30:00Z',
      end: '2026-03-03T16:00:00Z',
    });
    expect(changes.map((c) => c.kind)).toEqual(['move', 'resize']);
  });

  it('keeps the event when the change is canceled, blocked or read only', async () => {
    const scheduler = await mount({
      blockedTimes: [
        { start: '2026-03-04T00:00:00Z', end: '2026-03-05T00:00:00Z' },
      ],
    });
    const changes = detailsOf(scheduler, 'war-event-change');
    press(event(scheduler, 'a'), 'ArrowRight', { altKey: true });
    scheduler.addEventListener('war-event-change', (e) => e.preventDefault());
    press(event(scheduler, 'a'), 'ArrowDown', { altKey: true });
    await vi.waitFor(() => expect(changes).toHaveLength(1));
    scheduler.readonly = true;
    press(event(scheduler, 'a'), 'ArrowDown', { altKey: true });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(changes).toHaveLength(1);
    expect(scheduler.events).toBe(EVENTS);
  });

  it('turns one moved occurrence into its own event', async () => {
    const series: WarSchedulerEvent = {
      id: 's',
      title: 'Daily',
      start: '2026-03-02T09:00:00Z',
      end: '2026-03-02T10:00:00Z',
      recurrence: { frequency: 'daily', count: 3 },
    };
    const scheduler = await mount({ events: [series] });
    press(event(scheduler, 's@2026-03-03'), 'ArrowDown', { altKey: true });
    await vi.waitFor(() => expect(scheduler.events).toHaveLength(2));
    expect(scheduler.events[0]!.recurrence!.exceptions).toEqual(['2026-03-03']);
    expect(scheduler.events[1]).toMatchObject({
      id: 's~2026-03-03',
      start: '2026-03-03T09:30:00Z',
    });
  });

  it('takes properties set before the element is defined', async () => {
    const late = document.createElement('war-scheduler-late') as WarScheduler;
    Object.assign(late, BASE, { view: 'agenda' });
    document.body.append(late);
    const { WarScheduler: Base } = await import('./war-scheduler.js');
    customElements.define('war-scheduler-late', class extends Base {});
    await late.updateComplete;
    expect(all(late, '.agenda [data-key]').length).toBeGreaterThan(0);
  });
});
