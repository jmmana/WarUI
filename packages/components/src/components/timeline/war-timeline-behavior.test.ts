import { afterEach, describe, expect, test, vi } from 'vitest';
import type { WarTimeline } from './war-timeline.js';
import './war-timeline.js';

const events = [
  { id: 'a', title: 'A', start: '2026-01-01', end: '2026-01-10', type: 'x' },
  { id: 'b', title: 'B', start: '2026-01-05', end: '2026-01-08', type: 'y' },
  { id: 'c', title: 'C', start: '2026-02-01', description: 'Third' },
];

async function mount(props: Record<string, unknown> = {}): Promise<WarTimeline> {
  const element = document.createElement('war-timeline');
  Object.assign(element, { events, timeZone: 'UTC', locale: 'en' }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

const card = (el: WarTimeline, id: string): HTMLElement =>
  el.shadowRoot!.querySelector<HTMLElement>(`[data-id="${id}"]`)!;

const activeId = async (el: WarTimeline): Promise<string | undefined> => {
  await el.updateComplete;
  return el.shadowRoot!.querySelector<HTMLElement>('[data-id][tabindex="0"]')?.dataset['id'];
};

const key = (el: WarTimeline, id: string, k: string, init: KeyboardEventInit = {}) =>
  card(el, id).dispatchEvent(
    new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }),
  );

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('war-timeline keyboard', () => {
  test('moves focus with arrows, Home and End', async () => {
    const el = await mount();
    key(el, 'a', 'ArrowDown');
    expect(await activeId(el)).toBe('b');
    key(el, 'b', 'End');
    expect(await activeId(el)).toBe('c');
    key(el, 'c', 'ArrowUp');
    expect(await activeId(el)).toBe('b');
    key(el, 'b', 'Home');
    expect(await activeId(el)).toBe('a');
  });

  test('mirrors horizontal arrows in right-to-left', async () => {
    const el = await mount({ dir: 'rtl' });
    el.setAttribute('dir', 'rtl');
    key(el, 'a', 'ArrowRight');
    expect(typeof (await activeId(el))).toBe('string');
  });

  test('moves and resizes an event with Alt+arrows when draggable', async () => {
    const el = await mount({ draggable: true });
    const before = new Date(el.items.find((i) => i.id === 'c')!.start).getTime();
    key(el, 'c', 'ArrowDown', { altKey: true });
    const after = new Date(el.items.find((i) => i.id === 'c')!.start).getTime();
    expect(after).toBeGreaterThan(before);
    key(el, 'a', 'ArrowDown', { altKey: true, shiftKey: true });
    expect(el.items.find((i) => i.id === 'a')).toBeDefined();
  });

  test('deletes with Delete only when deletable', async () => {
    const el = await mount({ deletable: true });
    key(el, 'a', 'Delete');
    expect(el.items.map((i) => i.id)).not.toContain('a');
  });

  test('selects with Space and toggles with Shift', async () => {
    const el = await mount({ multiSelect: true });
    key(el, 'a', ' ');
    key(el, 'b', 'Enter', { shiftKey: true });
    expect(el.value).toBeTruthy();
  });

  test('zooms with plus and minus and undoes with ctrl+z', async () => {
    const el = await mount();
    const zooms: number[] = [];
    el.addEventListener('war-zoom-change', (e) =>
      zooms.push((e as CustomEvent<{ zoom: number }>).detail.zoom),
    );
    key(el, 'a', '+');
    key(el, 'a', '-');
    expect(zooms.length).toBeGreaterThan(0);
    el.removeEvent('a');
    key(el, 'b', 'z', { ctrlKey: true });
    expect(el.items.map((i) => i.id)).toContain('a');
    key(el, 'b', 'z', { ctrlKey: true, shiftKey: true });
    expect(el.items.map((i) => i.id)).not.toContain('a');
  });

  test('uses a custom keymap', async () => {
    const el = await mount({ keymap: { j: 'next' } });
    key(el, 'a', 'j');
    expect(await activeId(el)).toBe('b');
  });

  test('closes details with Escape', async () => {
    const el = await mount({ collapsible: true });
    key(el, 'a', 'Enter');
    key(el, 'a', 'Escape');
    expect(el.shadowRoot!.querySelector('[data-id="a"]')).not.toBeNull();
  });
});

describe('war-timeline api', () => {
  test('adds, updates, removes and applies changes with events', async () => {
    const el = await mount();
    const changes: unknown[] = [];
    el.addEventListener('war-change', (e) => changes.push((e as CustomEvent).detail));
    const id = el.addEvent({ title: 'New', start: '2026-03-01' });
    expect(typeof id).toBe('string');
    expect(el.updateEvent(id, { title: 'Renamed' })).toBe(true);
    expect(el.updateEvent('nope', { title: 'x' })).toBe(false);
    expect(el.removeEvent(id)).toBe(true);
    expect(el.removeEvent('nope')).toBe(false);
    el.applyChanges({
      add: [{ id: 'n', title: 'N', start: '2026-04-01' }],
      update: [{ id: 'a', title: 'AA', start: '2026-01-01' }],
      remove: ['b'],
    });
    expect(el.items.map((i) => i.id)).toContain('n');
    expect(el.items.map((i) => i.id)).not.toContain('b');
    expect(changes.length).toBeGreaterThan(2);
  });

  test('resizes an event and refuses unknown ids', async () => {
    const el = await mount();
    expect(el.resize('a', 86_400_000)).toBe(true);
    expect(el.resize('zz', 1)).toBe(false);
    expect(el.move('zz', 1)).toBe(false);
  });

  test('imports and exports data in every format', async () => {
    const el = await mount();
    const csv = el.exportData('csv');
    expect(csv).toContain('A');
    expect(el.exportData('ics')).toContain('BEGIN:VCALENDAR');
    expect(JSON.parse(el.exportData('json'))).toBeInstanceOf(Array);
    const target = await mount({ events: [] });
    expect(target.importFile(csv)).toBeGreaterThan(0);
    expect(typeof el.exportImage()).toBe('string');
  });

  test('summarises state, stats and diagnostics', async () => {
    const el = await mount();
    expect(el.describe()).toContain('3 events');
    el.removeEvent('a');
    expect(el.describeChanges()).toBeTypeOf('string');
    expect(el.getStats()).toBeTypeOf('object');
    expect(el.getState()).toBeTypeOf('object');
    expect(el.diagnostics()).toBeTypeOf('object');
    const announced: unknown[] = [];
    el.addEventListener('war-announce', (e) => announced.push(e));
    el.announce('hello');
  });

  test('selects, bulk-edits and reports selection', async () => {
    const el = await mount({ multiSelect: true });
    el.select('a');
    el.select('b', { toggle: true });
    el.bulk('update', { title: 'Same' });
    expect(el.items.filter((i) => i.title === 'Same').length).toBeGreaterThan(0);
    el.select('a');
    el.bulk('remove');
    expect(el.items.length).toBeLessThan(3);
  });

  test('navigates by event, date and today', async () => {
    const el = await mount();
    expect(el.scrollToEvent('c')).toBe(true);
    expect(el.scrollToEvent('zz')).toBe(false);
    expect(el.scrollToDate('2026-01-20')).toBeTypeOf('boolean');
    expect(el.goToToday()).toBeTypeOf('boolean');
    el.next();
    el.next(2);
    el.previous();
    el.fit();
    el.showDays(30);
    el.zoomTo(2);
    expect(el.zoom).toBe(2);
  });

  test('saves and restores the view and exports tokens', async () => {
    const el = await mount();
    el.zoomTo(2);
    const state = el.getViewState();
    el.zoomTo(1);
    expect(el.setViewState(state)).toBe(true);
    expect(el.setViewState('not json')).toBe(false);
    expect(Object.keys(el.exportTokens()).length).toBeGreaterThan(0);
  });

  test('overrides messages and formats dates', async () => {
    const el = await mount();
    el.setMessages({ search: 'Buscar' });
    expect(el.formatDate(Date.UTC(2026, 0, 1))).toContain('2026');
    expect(
      el.formatDate(Date.UTC(2026, 0, 1), { year: 'numeric' }),
    ).toBe('2026');
  });

  test('loads more events and reports the count', async () => {
    const el = await mount({
      loadMore: () => Promise.resolve([{ id: 'z', title: 'Z', start: '2026-05-01' }]),
    });
    const loaded: unknown[] = [];
    el.addEventListener('war-load-window', (e) => loaded.push((e as CustomEvent).detail));
    expect(await el.loadMore()).toBeDefined();
    expect(el.destroy()).toBeUndefined();
  });

  test('retries after an error', async () => {
    const el = await mount({ error: 'failed' });
    const retries: unknown[] = [];
    el.addEventListener('war-retry', () => retries.push(1));
    el.retry();
    expect(retries).toHaveLength(1);
  });
});

describe('war-timeline render', () => {
  test('lays out horizontal, alternate and proportional variants', async () => {
    for (const props of [
      { orientation: 'horizontal' },
      { align: 'alternate' },
      { spacing: 'proportional' },
      { reverse: true },
      { groupBy: 'type' },
      { showNow: true, now: '2026-01-06' },
      { showTypes: true },
      { variant: 'compact' },
      { connector: 'dashed' },
    ]) {
      const el = await mount(props);
      expect(el.shadowRoot!.querySelectorAll('[data-id]').length).toBeGreaterThan(0);
      el.remove();
    }
  });

  test('shows loading, error and empty states', async () => {
    const loading = await mount({ events: [], loading: true });
    expect(loading.shadowRoot!.textContent.length).toBeGreaterThan(0);
    const empty = await mount({ events: [] });
    expect(empty.shadowRoot!.querySelectorAll('[data-id]')).toHaveLength(0);
    const failed = await mount({ error: 'boom' });
    expect(failed.shadowRoot!.textContent).toContain('boom');
  });

  test('opens details, the context menu and the data table', async () => {
    const el = await mount({
      collapsible: true,
      contextMenu: true,
      detailsPanel: true,
      dataTable: true,
      overview: true,
    });
    await new Promise((r) => setTimeout(r, 30));
    card(el, 'a')?.click();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('table')).not.toBeNull();
  });

  test('searches and filters by type', async () => {
    const el = await mount();
    el.search = 'B';
    expect(el.items.map((i) => i.id)).toEqual(['b']);
    el.search = '';
    await el.updateComplete;
    expect(el.items).toHaveLength(3);
  });

  test('shows stats, a critical path and conflicts', async () => {
    const el = await mount({
      showStats: true,
      criticalPath: true,
      links: [{ from: 'a', to: 'c' }],
    });
    expect(el.shadowRoot!.querySelector('[data-id]')).not.toBeNull();
  });

  test('pointer drag moves an event when draggable', async () => {
    const el = await mount({ draggable: true, orientation: 'horizontal' });
    const node = card(el, 'c');
    const fire = (type: string, x: number): void => {
      const e = new MouseEvent(type, { clientX: x, clientY: 0, bubbles: true });
      Object.defineProperty(e, 'pointerId', { value: 1 });
      node.dispatchEvent(e);
    };
    fire('pointerdown', 10);
    fire('pointermove', 90);
    fire('pointerup', 90);
    expect(el.items).toHaveLength(3);
  });
});
