import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-view.js';
import type { WarDataView } from './war-data-view.js';
import { createDataBus, type WarDataBus } from './statebus.js';

type Props = Record<string, unknown>;
type Seen = Record<string, unknown>;

const rows = () => [
  { id: 1, team: 'a', name: 'José', score: 2 },
  { id: 2, team: null, name: 'b.c', score: 5 },
  { id: 3, team: 'a', name: 'Zoe', score: 4 },
];

async function mount(bus: WarDataBus, extra: Props = {}, props: Props = {}): Promise<WarDataView> {
  const element = document.createElement('war-data-view') as WarDataView;
  Object.assign(element, {
    keyField: 'id',
    selectionMode: 'multiple',
    stateOptions: { bus: { bus, ...extra } },
    data: rows(),
    ...props,
  });
  document.body.append(element);
  await vi.waitFor(() => expect(element.getExportRowCount()).toBeGreaterThan(0), { timeout: 5000 });
  await element.updateComplete;
  return element;
}

const listen = (bus: WarDataBus, topic: string): Seen[] => {
  const seen: Seen[] = [];
  bus.subscribe(topic, (payload) => seen.push(payload as Seen));
  return seen;
};

const settle = async (element: WarDataView) => {
  await new Promise((resolve) => setTimeout(resolve, 10));
  await element.updateComplete;
};

const aggregatesRequest = { groupBy: 'team', measures: [{ field: 'score', op: 'sum' }] };

afterEach(() => document.body.replaceChildren());

describe('DATA-A12-F17 event bus', () => {
  it('rejects commands that do not fit their topic', async () => {
    const bus = createDataBus();
    const errors = listen(bus, 'view:error');
    const element = await mount(bus);
    for (const [topic, payload] of [
      ['cmd:setFilter', { value: 1 }],
      ['cmd:setQuickFilter', { text: 7 }],
      ['cmd:select', { keys: 'all' }],
      ['cmd:reveal', {}],
      ['cmd:navigate', { to: 1 }],
      ['cmd:clearFilter', 'x'],
    ] as const)
      bus.publish(topic, payload);
    await settle(element);
    expect(errors.map((error) => error.topic)).toEqual([
      'cmd:setFilter', 'cmd:setQuickFilter', 'cmd:select', 'cmd:reveal', 'cmd:navigate', 'cmd:clearFilter',
    ]);
    expect(element.searchText).toBe('');
    expect(element.visibleKeys()).toEqual([1, 2, 3]);
  });

  it('selects and reveals by command, and does not answer the same state twice', async () => {
    const bus = createDataBus();
    const selected = listen(bus, 'view:selectionChanged');
    const element = await mount(bus);
    bus.subscribe('view:selectionChanged', (payload) => bus.publish('cmd:select', payload));
    const revealed: unknown[] = [];
    element.addEventListener('war-item-revealed', (event) => revealed.push((event as CustomEvent).detail));
    bus.publish('cmd:select', { keys: [2] });
    await settle(element);
    await settle(element);
    expect(element.selectedKeys).toEqual([2]);
    expect(selected).toEqual([{ keys: [2] }]);
    bus.publish('cmd:reveal', { key: 3 });
    await vi.waitFor(() => expect(revealed).toEqual([{ key: 3, mode: 'highlight' }]));
  });

  it('drops its subscriptions when the view leaves the page and takes them again', async () => {
    const bus = createDataBus();
    const element = await mount(bus);
    element.remove();
    bus.publish('cmd:select', { keys: [1] });
    expect(element.selectedKeys).toEqual([]);
    document.body.append(element);
    await settle(element);
    bus.publish('cmd:select', { keys: [1] });
    expect(element.selectedKeys).toEqual([1]);
  });

  it('takes the new options of the bus and drops the old subscriptions', async () => {
    const bus = createDataBus();
    const element = await mount(bus, { busChannel: 'a' });
    element.stateOptions = { bus: { bus, busChannel: 'b' } };
    await settle(element);
    bus.publish('a/cmd:select', { keys: [1] });
    await settle(element);
    expect(element.selectedKeys).toEqual([]);
    bus.publish('b/cmd:select', { keys: [2] });
    await settle(element);
    expect(element.selectedKeys).toEqual([2]);
  });

  it('keeps the topics of a channel apart', async () => {
    const bus = createDataBus();
    const element = await mount(bus, { busChannel: 'left' });
    bus.publish('cmd:select', { keys: [1] });
    expect(element.selectedKeys).toEqual([]);
    bus.publish('left/cmd:select', { keys: [1] });
    expect(element.selectedKeys).toEqual([1]);
  });
});

describe('DATA-A12-F18 external search', () => {
  it('counts over all pages, marks matches and forgets the mark with the query', async () => {
    const bus = createDataBus();
    const counts = listen(bus, 'view:resultCount');
    const element = await mount(bus, { quickFilter: { fields: ['name', 'team'], highlightMatches: true } }, {
      paging: { pageSize: 1 },
      rowColumns: [{ field: 'name' }, { field: 'team' }],
      layout: 'table',
    });
    expect(counts.at(-1)).toEqual({ count: 3 });
    bus.publish('cmd:setQuickFilter', 'b.c');
    await settle(element);
    expect(counts.at(-1)).toEqual({ count: 1 });
    expect(element.highlightMatches).toBe(true);
    expect([...element.renderRoot.querySelectorAll('mark')].map((mark) => mark.textContent)).toEqual(['b.c']);
    bus.publish('cmd:setQuickFilter', '');
    await settle(element);
    expect(element.searchText).toBe('');
    expect(element.highlightMatches).toBe(false);
    expect(element.renderRoot.querySelector('mark')).toBeNull();
  });
});

describe('DATA-A12-F19 linked chart', () => {
  it('adds up every filtered row, keeps null as null and says who filtered', async () => {
    const bus = createDataBus();
    const seen = listen(bus, 'view:aggregates');
    const element = await mount(bus, { aggregatesRequest }, { paging: { pageSize: 1 } });
    expect(seen.at(-1)).toMatchObject({
      groups: [{ group: 'a', count: 2, 'sum:score': 6 }, { group: null, count: 1, 'sum:score': 5 }],
      partial: false,
    });
    const before = seen.length;
    element.data = rows().map((row) => ({ ...row, score: row.score * 2 }));
    await settle(element);
    expect(seen.length).toBe(before + 1);
    bus.publish('cmd:setFilter', { field: 'team', value: 'a', origin: 'chart' });
    await settle(element);
    expect(seen.at(-1)).toMatchObject({ filters: ['chart'], filterOrigin: 'chart' });
    const after = seen.length;
    bus.publish('cmd:setFilter', { field: 'team', value: 'a', origin: 'chart' });
    await settle(element);
    expect(seen.length).toBe(after);
  });

  it('says partial when the source holds more rows than the view', async () => {
    const bus = createDataBus();
    const seen = listen(bus, 'view:aggregates');
    await mount(bus, { aggregatesRequest }, { data: [], paging: { pageSize: 3, load: () => Promise.resolve({ items: rows(), total: 90 }) } });
    await vi.waitFor(() => expect(seen.at(-1)).toMatchObject({ partial: true, total: 90 }));
  });
});

describe('DATA-A12-F20 detail panel', () => {
  it('says where the active item is, and whether there is a next one', async () => {
    const bus = createDataBus();
    const active = listen(bus, 'view:activeItem');
    const element = await mount(bus, { activeItemSource: 'selection' }, { paging: { pageSize: 2 } });
    element.selectedKeys = [3, 1];
    await settle(element);
    expect(active.at(-1)).toMatchObject({ key: 3, position: 3, total: 3, hasNext: false, hasPrevious: true, selectedCount: 2 });
    element.filter = (item) => (item as { id: number }).id !== 3;
    await settle(element);
    expect(active.at(-1)).toMatchObject({ key: 1, position: 1, total: 2, hasNext: true });
    element.filter = (item) => (item as { id: number }).id === 2;
    await settle(element);
    expect(active.at(-1)).toMatchObject({ key: undefined, total: 1, hasNext: true });
  });

  it('follows focus, keeps focus outside with keepFocus, and writes the deep link', async () => {
    history.replaceState(null, '', location.pathname);
    const bus = createDataBus();
    const active = listen(bus, 'view:activeItem');
    const element = await mount(bus, { keepFocus: true });
    element.stateOptions = { ...element.stateOptions, deepLink: {} };
    element.shadowRoot!.querySelector<HTMLElement>('[data-war-row][data-key="1"]')!.dispatchEvent(
      new FocusEvent('focusin', { bubbles: true, composed: true }),
    );
    await settle(element);
    expect(active.at(-1)).toMatchObject({ key: 1, source: 'focus', position: 1 });
    expect(new URL(location.href).searchParams.get('item')).toBe('1');
    const button = document.body.appendChild(document.createElement('button'));
    button.focus();
    bus.publish('cmd:navigate', 'next');
    await settle(element);
    expect(active.at(-1)).toMatchObject({ key: 2, position: 2 });
    expect(document.activeElement).toBe(button);
    expect(new URL(location.href).searchParams.get('item')).toBe('2');
    history.replaceState(null, '', location.pathname);
  });
});

describe('DATA-A12-F20 inside another component', () => {
  it('moves the focus with cmd:navigate when the view has it, also inside a shadow root', async () => {
    const bus = createDataBus();
    const element = await mount(bus, { keepFocus: true });
    const shell = document.body.appendChild(document.createElement('div')).attachShadow({ mode: 'open' });
    shell.append(element);
    await settle(element);
    element.focusItem(1);
    await settle(element);
    expect(shell.activeElement).toBe(element);
    bus.publish('cmd:navigate', 'next');
    await settle(element);
    expect((element.renderRoot as ShadowRoot).activeElement?.getAttribute('data-key')).toBe('2');
  });
});
