import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { createDataViewState } from './corestate.js';
import './war-data-view.js';
import {
  accessor,
  columnValue,
  defineColumns,
  type FieldPath,
  type ItemId,
  type PathValue,
} from './coretypes.js';
import { checkSizeBudget, compareReports, runBenchmarks } from './coreperf.js';
import { OffMainThread, matches, sortOrder } from './coreworker.js';
import {
  hydrate,
  isServer,
  renderToStream,
  renderToString,
} from './coressr.js';
import {
  createDataView,
  definePlugin,
  filterPlugin,
  resolvePlugins,
  selectionPlugin,
  sortPlugin,
} from './core.js';

const items = [
  { id: 1, name: 'b', qty: 2 },
  { id: 2, name: 'a', qty: 9 },
  { id: 3, name: 'c', qty: 5 },
];
const make = () =>
  createDataViewState({
    items,
    columns: [{ field: 'name' }, { field: 'qty', header: 'Qty' }],
    getItemId: (item) => item.id,
  });

describe('WarDataView DATA-A13 headless state', () => {
  it('DATA-A13-F11 exposes snapshot, subscribe, select, dispatch and models', () => {
    const store = make();
    const seen = vi.fn();
    const stop = store.subscribe(seen);
    store.setSort([{ field: 'name', direction: 'asc' }]);
    expect(store.getRowModel().map((r) => r.id)).toEqual([2, 1, 3]);
    store.setFilter('B');
    expect(store.getRowModel().map((r) => r.id)).toEqual([1]);
    store.setFilter('');
    store.toggleSelect(3);
    expect(store.select((s) => s.selection)).toEqual([3]);
    expect(store.getRowModel().find((r) => r.id === 3)?.selected).toBe(true);
    expect(store.getHeaderModel()[0]).toMatchObject({
      field: 'name',
      sortDirection: 'asc',
    });
    expect(store.getHeaderModel()[1]?.header).toBe('Qty');
    expect(store.getA11yProps('header', 'name')['aria-sort']).toBe('ascending');
    expect(store.getA11yProps('grid')['aria-rowcount']).toBe('4');
    expect(store.getA11yProps('row', 3)['aria-selected']).toBe('true');
    stop();
    store.dispatch({ type: 'clearSelection' });
    expect(seen).toHaveBeenCalledTimes(4);
  });
  it('DATA-A13-F12 serializes, restores and migrates versions', () => {
    const store = make();
    store.setSort([{ field: 'qty', direction: 'desc' }]);
    store.toggleSelect(2);
    const text = store.serialize();
    const other = make();
    const restored = vi.fn();
    other.onRestored = restored;
    expect(other.restore(text)).toBe(true);
    expect(other.getSnapshot().sort[0]?.field).toBe('qty');
    expect(restored).toHaveBeenCalled();
    expect(other.restore('not json')).toBe(false);
    const v2 = createDataViewState({
      items,
      columns: [{ field: 'name' }],
      getItemId: (i) => i.id,
      stateVersion: 2,
      migrateState: (old) => ({ filter: (old as { q: string }).q }),
    });
    expect(v2.restore(JSON.stringify({ version: 1, q: 'a' }))).toBe(true);
    expect(v2.getSnapshot().filter).toBe('a');
    const strict = createDataViewState({
      items,
      columns: [],
      getItemId: (i) => i.id,
      stateVersion: 3,
    });
    expect(strict.restore(JSON.stringify({ version: 1 }))).toBe(false);
  });
  it('DATA-A13-F14 applies add, update and remove transactions by stable id', () => {
    const store = make();
    store.toggleSelect(1);
    const applied = vi.fn();
    store.onTransaction = applied;
    const summary = store.applyTransaction({
      add: [
        { id: 4, name: 'd', qty: 1 },
        { id: 1, name: 'dup', qty: 0 },
      ],
      update: [
        { id: 2, name: 'A2', qty: 9 },
        { id: 99, name: 'x', qty: 0 },
      ],
      remove: [1, 50],
    });
    expect(summary).toEqual({ added: 1, updated: 1, removed: 1 });
    expect(applied).toHaveBeenCalledWith(summary);
    expect(store.getSnapshot().items.map((i) => i.id)).toEqual([2, 3, 4]);
    expect(store.getSnapshot().selection).toEqual([]);
    expect(store.getSnapshot().items.find((i) => i.id === 2)?.name).toBe('A2');
  });
});

describe('WarDataView DATA-A13 core and plugins', () => {
  const data = [
    { id: 1, name: 'b', qty: 2 },
    { id: 2, name: 'a', qty: 9 },
  ];
  const columns = [{ field: 'name' as const }, { field: 'qty' as const }];
  it('DATA-A13-F01 mounts, updates in place and destroys cleanly', () => {
    const host = document.createElement('div');
    document.body.append(host);
    const view = createDataView({
      items: data,
      columns,
      getItemId: (i) => i.id,
    });
    const events: string[] = [];
    view.on('ready', () => events.push('ready'));
    view.on('destroy', () => events.push('destroy'));
    view.destroy();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    view.mount(host);
    view.mount(host);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(host.children).toHaveLength(1);
    const element = view.element;
    view.update([...data, { id: 3, name: 'c', qty: 1 }]);
    expect(view.element).toBe(element);
    expect((element as unknown as { data: unknown[] }).data).toHaveLength(3);
    view.destroy();
    expect(host.children).toHaveLength(0);
    expect(events).toEqual(['ready', 'destroy']);
    warn.mockRestore();
    host.remove();
  });
  it('DATA-A13-F10 gates actions by plugin and resolves dependencies', () => {
    const view = createDataView({
      items: data,
      columns,
      getItemId: (i) => i.id as number,
      plugins: [sortPlugin, filterPlugin],
    });
    expect(view.hasPlugin('sort')).toBe(true);
    expect(view.hasPlugin('selection')).toBe(false);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    view.toggleSelect(1);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('"selection" plugin'),
    );
    expect(view.store.getSnapshot().selection).toEqual([]);
    view.setSort([{ field: 'name', direction: 'asc' }]);
    expect(view.store.getSnapshot().sort).toHaveLength(1);
    warn.mockRestore();
    const a = definePlugin({ name: 'a', dependsOn: ['b'] });
    const b = definePlugin({ name: 'b' });
    expect(resolvePlugins([a, b]).map((p) => p.name)).toEqual(['b', 'a']);
    expect(() => resolvePlugins([a])).toThrow(/needs plugin "b"/);
    expect(() =>
      resolvePlugins([
        definePlugin({ name: 'x', dependsOn: ['y'] }),
        definePlugin({ name: 'y', dependsOn: ['x'] }),
      ]),
    ).toThrow(/circular/);
    expect(selectionPlugin.name).toBe('selection');
  });
  it('DATA-A13-F21 runs plugin hooks, actions and rejects wrong API versions', () => {
    const calls: string[] = [];
    const plugin = definePlugin<(typeof data)[number]>({
      name: 'custom',
      onInit: () => calls.push('init'),
      onDestroy: () => calls.push('destroy'),
      decorateColumns: (cols) => [
        ...cols,
        { field: 'qty' as const, header: 'Quantity' },
      ],
      transformRows: (rows) => rows.filter((row) => row.qty > 2),
      actions: { hello: () => 'hi' },
    });
    const host = document.createElement('div');
    const view = createDataView({
      items: data,
      columns: [{ field: 'name' }],
      getItemId: (i) => i.id,
      plugins: [plugin],
    });
    view.mount(host);
    expect((view.element as unknown as { data: unknown[] }).data).toHaveLength(
      1,
    );
    expect((view as unknown as { hello(): string }).hello()).toBe('hi');
    view.destroy();
    expect(calls).toEqual(['init', 'destroy']);
    expect(() => definePlugin({ name: 'old', pluginApiVersion: 99 })).toThrow(
      /plugin API/,
    );
    expect(() => definePlugin({ name: '' })).toThrow();
  });
  it('DATA-A13-F13 skips unchanged rows and reports render stats', () => {
    const view = createDataView({
      items: data,
      columns,
      getItemId: (i) => i.id,
      memo: true,
    });
    const host = document.createElement('div');
    view.mount(host);
    expect(view.getRenderStats()).toEqual({
      renders: 1,
      rowsRendered: 2,
      rowsSkipped: 0,
    });
    view.update([data[0]!, { id: 2, name: 'a', qty: 10 }]);
    expect(view.getRenderStats()).toEqual({
      renders: 2,
      rowsRendered: 3,
      rowsSkipped: 1,
    });
    const events: unknown[] = [];
    view.on('transaction-applied', (detail) => events.push(detail));
    view.applyTransaction({ remove: [1] });
    expect(events).toEqual([{ added: 0, updated: 0, removed: 1 }]);
    view.destroy();
  });
});

describe('WarDataView DATA-A13 ssr and hydration', () => {
  const data = [
    { id: 1, name: '<b>x</b>', qty: 2 },
    { id: 2, name: 'a', qty: 9 },
    { id: 3, name: 'c', qty: 1 },
  ];
  const columns = [{ field: 'name' as const }, { field: 'qty' as const }];
  const options = {
    items: data,
    columns,
    getItemId: (i: { id: number }) => i.id,
  };
  it('DATA-A13-F15 renders escaped first-window markup, streams and serializes state', async () => {
    const html = renderToString({
      ...options,
      ssr: { initialWindow: 2, serializeState: true },
      state: { a: '</script>' },
    });
    expect(html).toContain('role="grid"');
    expect(html).toContain('&lt;b&gt;x&lt;/b&gt;');
    expect(html.match(/data-key=/g)).toHaveLength(2);
    expect(html).toContain('data-war-count="3"');
    expect(html).toContain('data-war-state');
    expect(html).not.toContain('</script></script>');
    let streamed = '';
    for await (const chunk of renderToStream(options)) streamed += chunk;
    expect(streamed).toBe(renderToString(options));
    expect(isServer()).toBe(false);
  });
  it('DATA-A13-F16 hydrates by strategy, reports mismatches and swaps once', async () => {
    const host = document.createElement('div');
    host.innerHTML = renderToString({ ...options, items: data.slice(0, 2) });
    document.body.append(host);
    const view = createDataView({ ...options });
    const mismatches: unknown[] = [];
    const events: string[] = [];
    host.addEventListener('hydrated', () => events.push('hydrated'));
    const handle = hydrate(host, view, {
      strategy: 'interaction',
      onMismatch: (d) => mismatches.push(d),
    });
    expect(host.hasAttribute('data-war-hydrating')).toBe(true);
    expect(view.element).toBeUndefined();
    host.dispatchEvent(new Event('pointerdown'));
    await handle.done;
    expect(mismatches).toEqual([{ expected: 3, found: 2 }]);
    expect(host.querySelector('[data-war-hydration]')).toBeNull();
    expect(host.querySelector('war-data-view')).not.toBeNull();
    expect(events).toEqual(['hydrated']);
    view.destroy();
    const idleHost = document.createElement('div');
    const other = createDataView({ ...options });
    const idle = hydrate(idleHost, other, { strategy: 'idle' });
    idle.cancel();
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(other.element).toBeUndefined();
    host.remove();
  });
});

describe('WarDataView DATA-A13 off-main-thread work', () => {
  const rows = Array.from({ length: 50 }, (_, id) => ({
    id,
    name: `n${id % 7}`,
    qty: (id * 13) % 17,
  }));
  it('DATA-A13-F17 sorts below and above the threshold, sets aria-busy and cancels stale sorts', async () => {
    const events: string[] = [];
    const small = new OffMainThread({
      threshold: 100,
      onEvent: (event) => events.push(event),
    });
    const sorted = (await small.sort(rows, [
      { field: 'qty', direction: 'desc' },
    ]))!;
    expect(sorted[0]!.qty).toBe(16);
    expect(events).toEqual(['sort-start', 'sort-end']);
    const big = new OffMainThread({ threshold: 10 });
    const element = document.createElement('div');
    const pending = big.sort(
      rows,
      [{ field: 'qty', direction: 'asc' }],
      element,
    );
    expect(element.getAttribute('aria-busy')).toBe('true');
    const stale = big.sort(rows, [{ field: 'qty', direction: 'desc' }]);
    expect(await pending).toBeUndefined();
    expect((await stale)![0]!.qty).toBe(16);
    expect(element.hasAttribute('aria-busy')).toBe(false);
    expect(
      sortOrder(rows, [{ field: 'name', direction: 'asc' }]).slice(0, 2),
    ).toEqual([0, 7]);
  });
  it('DATA-A13-F18 filters with debounce, cancellation and a filtered count', async () => {
    vi.useFakeTimers();
    try {
      const events: string[] = [];
      const off = new OffMainThread({
        threshold: 10,
        sliceSize: 10,
        onEvent: (event) => events.push(event),
      });
      const first = off.filter(
        rows,
        { field: 'name', op: 'eq', value: 'n1' },
        30,
      );
      const second = off.filter(
        rows,
        { field: 'qty', op: 'gt', value: 14 },
        30,
      );
      await vi.advanceTimersByTimeAsync(100);
      expect(await first).toBeUndefined();
      const result = (await second)!;
      expect(result.every((row) => row.qty > 14)).toBe(true);
      expect(off.getFilteredCount()).toBe(result.length);
      expect(events.filter((event) => event === 'filter-end')).toHaveLength(1);
      expect(
        matches(
          { name: 'Abc' },
          { field: 'name', op: 'contains', value: 'bc' },
        ),
      ).toBe(true);
      expect(matches({ n: 2 }, { field: 'n', op: 'in', value: [1, 2] })).toBe(
        true,
      );
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('WarDataView DATA-A13 budgets and benchmarks', () => {
  it('DATA-A13-F19 flags entries over budget and reports plugin totals', () => {
    const manifest = {
      schema: 1 as const,
      entries: {
        core: {
          budget: 1000,
          plugins: { sort: { bytes: 300 }, filter: { bytes: 200 } },
        },
        react: { budget: 500 },
        ghost: { budget: 10 },
      },
    };
    const result = checkSizeBudget(manifest, { core: 900, react: 650 });
    expect(result.ok).toBe(false);
    expect(result.violations).toEqual([
      { entry: 'react', size: 650, budget: 500, over: 150 },
    ]);
    expect(result.missing).toEqual(['ghost']);
    expect(result.pluginTotals.core).toBe(500);
    expect(
      checkSizeBudget({ schema: 1, entries: { a: { budget: 5 } } }, { a: 5 })
        .ok,
    ).toBe(true);
  });
  it('DATA-A13-F20 runs scenarios into a schema-shaped report and compares releases', async () => {
    let tick = 0;
    const report = await runBenchmarks(
      [
        { name: 'noop', run: () => undefined },
        { name: 'sum', setup: () => 3, run: (n) => (n as number) + 1 },
      ],
      { runs: 3, release: '1.0.0', now: () => (tick += 2) },
    );
    expect(report.schema).toBe(1);
    expect(report.results.map((r) => r.name)).toEqual(['noop', 'sum']);
    expect(report.results[0]).toMatchObject({
      runs: 3,
      medianMs: 2,
      opsPerSec: 500,
    });
    const slower = {
      ...report,
      results: report.results.map((r) => ({ ...r, medianMs: r.medianMs * 2 })),
    };
    expect(compareReports(report, slower).map((r) => r.name)).toEqual([
      'noop',
      'sum',
    ]);
    expect(compareReports(report, report)).toEqual([]);
    const real = await runBenchmarks(undefined, { runs: 1 });
    expect(real.results.length).toBeGreaterThanOrEqual(3);
    expect(
      (JSON.parse(JSON.stringify(real)) as { schema: number }).schema,
    ).toBe(1);
  });
});

describe('WarDataView DATA-A13 typed generics', () => {
  interface Order {
    id: number;
    code: string;
    customer: { name: string; address: { city: string } };
    tags: string[];
  }
  it('DATA-A13-F08 checks field paths, accessors and ids against the item type', () => {
    expectTypeOf<FieldPath<Order>>().toEqualTypeOf<
      | 'id'
      | 'code'
      | 'customer'
      | 'customer.name'
      | 'customer.address'
      | 'customer.address.city'
      | 'tags'
    >();
    expectTypeOf<
      PathValue<Order, 'customer.address.city'>
    >().toEqualTypeOf<string>();
    expectTypeOf<ItemId<Order, 'id'>>().toEqualTypeOf<number>();
    expectTypeOf<ItemId<Order, 'tags'>>().toEqualTypeOf<never>();
    const columns = defineColumns<Order>()([
      { id: 'city', field: 'customer.address.city' },
      { id: 'code', accessor: (o) => o.code.toUpperCase() },
    ]);
    // @ts-expect-error unknown field path
    defineColumns<Order>()([{ id: 'bad', field: 'customer.zip' }]);
    const order: Order = {
      id: 1,
      code: 'ab',
      customer: { name: 'n', address: { city: 'Lima' } },
      tags: [],
    };
    expect(columnValue(columns[0] as never, order)).toBe('Lima');
    expect(columnValue(columns[1] as never, order)).toBe('AB');
    expect(accessor<Order, 'customer.name'>('customer.name')(order)).toBe('n');
    expectTypeOf(accessor<Order, 'id'>('id')).returns.toEqualTypeOf<number>();
  });
});
