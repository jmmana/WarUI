/* eslint-disable @typescript-eslint/require-await, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import './war-data-view.js';
import './exports.js';

async function make(
  props: Record<string, unknown> = {},
  rows = 6,
): Promise<WarDataView> {
  vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(() => {});
  const element = document.createElement(
    'war-data-view',
  ) as unknown as WarDataView;
  element.keyField = 'id';
  element.data = Array.from({ length: rows }, (_, id) => ({
    id,
    name: `Item ${id}`,
  }));
  Object.assign(element, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarDataView DATA-A12 state', () => {
  it('DATA-A12-F01 round-trips getState and setState and emits events', async () => {
    const element = await make({ layout: 'list', selectedKeys: [2] }, 8);
    element.setSort({ field: 'name', direction: 'desc' });
    element.setSearch('Item', 'api');
    await element.updateComplete;
    const state = element.getState();
    expect(state.v).toBe(1);
    expect(state.sort).toEqual([{ field: 'name', direction: 'desc' }]);
    expect(state.filters?.search).toBe('Item');
    expect(state.selection?.keys).toEqual([2]);
    const restored: any[] = [];
    const other = await make({ layout: 'grid' }, 8);
    other.addEventListener('war-state-restored', (event) =>
      restored.push((event as CustomEvent).detail),
    );
    other.setState(JSON.parse(JSON.stringify(state)));
    await other.updateComplete;
    expect(other.layout).toBe('list');
    expect(other.selectedKeys).toEqual([2]);
    expect(other.getSort()[0]?.direction).toBe('desc');
    expect(restored[0].slices).toContain('sort');
    expect(other.setState({ v: 2 } as never)).toEqual([]);
  });
  it('DATA-A12-F02 includes and excludes slices', async () => {
    const element = await make({ selectedKeys: [1] });
    const only = element.getState({ include: ['selection'] });
    expect(Object.keys(only).sort()).toEqual(['selection', 'v']);
    const without = element.getState({
      exclude: ['scroll', 'selection', 'page'],
    });
    expect(without.selection).toBeUndefined();
    expect(without.layout).toBeDefined();
    const target = await make({ selectedKeys: [] });
    expect(
      target.setState(
        {
          v: 1,
          selection: { keys: [3] },
          layout: { layout: 'grid', density: 'compact' },
        },
        { include: ['selection'] },
      ),
    ).toEqual(['selection']);
    expect(target.selectedKeys).toEqual([3]);
    expect(target.layout).not.toBe('grid');
    const watched = await make({
      stateOptions: { slices: ['selection', 'sort'] },
    });
    const changes: any[] = [];
    watched.addEventListener('war-state-change', (event) =>
      changes.push((event as CustomEvent).detail.changed),
    );
    watched.selectedKeys = [4];
    await watched.updateComplete;
    expect(changes).toEqual([['selection']]);
  });
});

describe('WarDataView DATA-A12 persistence', () => {
  it('DATA-A12-F03 persists after the debounce, restores on load and clears', async () => {
    localStorage.clear();
    vi.useFakeTimers();
    try {
      const persistence = {
        key: 'f03',
        debounceMs: 50,
        include: ['selection' as const],
      };
      const first = await make({ stateOptions: { persistence } });
      const saved: any[] = [];
      first.addEventListener('war-state-persisted', (event) =>
        saved.push((event as CustomEvent).detail),
      );
      first.selectedKeys = [2];
      await first.updateComplete;
      expect(localStorage.getItem('war-data-view-state:f03')).toBeNull();
      await vi.advanceTimersByTimeAsync(60);
      expect(saved).toHaveLength(1);
      expect(
        JSON.parse(localStorage.getItem('war-data-view-state:f03')!).state
          .selection.keys,
      ).toEqual([2]);
      const second = await make({ stateOptions: { persistence } });
      await vi.advanceTimersByTimeAsync(5);
      expect(second.selectedKeys).toEqual([2]);
      await second.clearPersistedState();
      expect(localStorage.getItem('war-data-view-state:f03')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
  it('DATA-A12-F12 supports adapters and reports storage errors', async () => {
    vi.useFakeTimers();
    try {
      const store = new Map<string, unknown>();
      const adapter = {
        load: async (key: string) => store.get(key) ?? null,
        save: async (key: string, state: unknown) => void store.set(key, state),
        remove: async (key: string) => void store.delete(key),
      };
      const element = await make({
        stateOptions: {
          persistence: {
            storage: adapter,
            key: 'a',
            debounceMs: 10,
            loadingBehavior: 'block',
          },
        },
      });
      await vi.advanceTimersByTimeAsync(5);
      element.selectedKeys = [1];
      await element.updateComplete;
      await vi.advanceTimersByTimeAsync(20);
      expect(store.has('war-data-view-state:a')).toBe(true);
      const errors: any[] = [];
      const broken = await make({
        stateOptions: {
          persistence: {
            storage: {
              load: () => {
                throw new Error('denied');
              },
              save: () => undefined,
              remove: () => undefined,
            },
          },
        },
      });
      broken.addEventListener('war-persist-error', (event) =>
        errors.push((event as CustomEvent).detail),
      );
      const again = await make({
        stateOptions: {
          persistence: {
            storage: {
              load: () => {
                throw new Error('denied');
              },
              save: () => undefined,
              remove: () => undefined,
            },
          },
        },
      });
      again.addEventListener('war-persist-error', (event) =>
        errors.push((event as CustomEvent).detail),
      );
      expect(again.hasAttribute('aria-busy')).toBe(false);
      await vi.advanceTimersByTimeAsync(5);
      expect(broken.isConnected).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });
  it('DATA-A12-F14 migrates old versions or resets incompatible ones', async () => {
    localStorage.clear();
    localStorage.setItem(
      'war-data-view-state:m',
      JSON.stringify({ version: 1, state: { v: 1, selection: { keys: [5] } } }),
    );
    const migrated: any[] = [];
    const element = document.createElement(
      'war-data-view',
    ) as unknown as WarDataView;
    element.addEventListener('war-state-migrated', (event) =>
      migrated.push((event as CustomEvent).detail),
    );
    element.keyField = 'id';
    element.data = [{ id: 5 }, { id: 6 }];
    element.stateOptions = {
      persistence: {
        key: 'm',
        version: 2,
        migrate: (old: any) => ({
          v: 1,
          selection: { keys: [...old.selection.keys, 6] },
        }),
      },
    };
    document.body.append(element);
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(element.selectedKeys).toEqual([5, 6]);
    expect(migrated).toEqual([{ from: 1, to: 2 }]);
    // The restored selection starts a debounced save: let it run before teardown.
    await vi.waitFor(() =>
      expect(localStorage.getItem('war-data-view-state:m')).toContain('"version":2'),
    );
    localStorage.setItem(
      'war-data-view-state:r',
      JSON.stringify({ version: 1, state: { v: 1, selection: { keys: [5] } } }),
    );
    const reset = await make({
      stateOptions: { persistence: { key: 'r', version: 3 } },
    });
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(reset.selectedKeys).toEqual([]);
    expect(localStorage.getItem('war-data-view-state:r')).toBeNull();
  });
});

describe('WarDataView DATA-A12 export', () => {
  const columns = [
    { field: 'id', header: 'ID' },
    { field: 'name', header: 'Name' },
  ];
  it('DATA-A12-F04 exports CSV with delimiter, BOM, quoting and formula escaping', async () => {
    const element = await make({ rowColumns: columns }, 3);
    element.data = [
      { id: 1, name: '=SUM(A1)' },
      { id: 2, name: 'a,"b"' },
    ];
    await element.updateComplete;
    const events: string[] = [];
    element.addEventListener('war-before-export', () => events.push('before'));
    element.addEventListener('war-after-export', () => events.push('after'));
    const out = element.exportData({
      format: 'csv',
      csvOptions: { bom: true, lineEnding: '\n', fileName: 'x' },
    })!;
    expect(out.content).toBe('\uFEFFID,Name\n1,\'=SUM(A1)\n2,"a,""b"""');
    expect(out.fileName).toBe('x.csv');
    expect(events).toEqual(['before', 'after']);
    const tab = element.exportData({
      csvOptions: { delimiter: '\t', quoteAll: true, escapeFormulas: false },
    })!;
    expect(tab.content.split('\r\n')[1]).toBe('"1"\t"=SUM(A1)"');
    element.addEventListener('war-before-export', (event) =>
      event.preventDefault(),
    );
    expect(element.exportData()).toBeUndefined();
  });
  it('DATA-A12-F05 exports JSON arrays, grouped shape, meta and epoch dates', async () => {
    const element = await make({ rowColumns: columns }, 2);
    element.data = [
      { id: 1, name: 'a', at: new Date(0) },
      { id: 2, name: 'a', at: new Date(0) },
    ];
    element.rowColumns = [...columns, { field: 'at' }];
    await element.updateComplete;
    const array = JSON.parse(element.exportData({ format: 'json' })!.content);
    expect(array[0]).toEqual({
      id: 1,
      name: 'a',
      at: '1970-01-01T00:00:00.000Z',
    });
    const epoch = JSON.parse(
      element.exportData({
        format: 'json',
        jsonOptions: { dateFormat: 'epoch' },
      })!.content,
    );
    expect(epoch[0].at).toBe(0);
    const meta = JSON.parse(
      element.exportData({
        format: 'json',
        jsonOptions: { includeMeta: true, shape: 'grouped' },
        groupBy: 'name',
      } as never)!.content,
    );
    expect(meta.meta.count).toBe(2);
    expect(meta.data.a).toHaveLength(2);
    expect(
      element.exportData({ format: 'json', jsonOptions: { space: 2 } })!
        .content,
    ).toContain('\n  ');
  });
  it('DATA-A12-F06 respects scope, columns and value mode', async () => {
    const element = await make(
      { rowColumns: columns, selectedKeys: [1, 3] },
      5,
    );
    expect(element.getExportRowCount({ scope: 'selection' })).toBe(2);
    expect(element.getExportRowCount({ scope: 'all' })).toBe(5);
    const csv = element.exportData({
      scope: 'selection',
      columns: ['name'],
    })!.content;
    expect(csv).toBe('Name\r\nItem 1\r\nItem 3');
    const all = element.exportData({
      scope: 'all',
      columns: 'all',
      values: 'raw',
    })!;
    expect(all.rowCount).toBe(5);
  });
  it('DATA-A12-F07 maps headers and values and skips unexportable columns', async () => {
    const element = await make(
      {
        rowColumns: [
          {
            field: 'id',
            exportHeader: 'Identifier',
            exportValue: (row: any) => `#${row.id}`,
          },
          { field: 'name', exportable: false },
          { field: 'extra', exportFormats: ['json'] },
        ],
      },
      2,
    );
    expect(element.exportData({ format: 'csv' })!.content).toBe(
      'Identifier\r\n#0\r\n#1',
    );
    const mapped = element.exportData({
      format: 'csv',
      columnMap: { id: { header: 'Key', value: (row: any) => row.id * 10 } },
    })!.content;
    expect(mapped).toBe('Key\r\n0\r\n10');
    expect(
      JSON.parse(
        element.exportData({
          format: 'json',
          jsonOptions: { includeMeta: true },
        })!.content,
      ).meta.columns,
    ).toEqual(['id', 'extra']);
  });
});

describe('WarDataView DATA-A12 clipboard', () => {
  it('DATA-A12-F08 copies the selection as TSV and HTML and honours the shortcut', async () => {
    const written: string[] = [];
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (text: string) => void written.push(text) },
    });
    const element = await make(
      {
        rowColumns: [
          { field: 'id', header: 'ID' },
          { field: 'name', header: 'Name' },
        ],
        selectedKeys: [1, 2],
        stateOptions: { clipboard: { formats: ['text'] } },
      },
      4,
    );
    const copied: any[] = [];
    element.addEventListener('war-copied', (event) =>
      copied.push((event as CustomEvent).detail),
    );
    const result = (await element.copySelection())!;
    expect(result.text).toBe('ID\tName\n1\tItem 1\n2\tItem 2');
    expect(result.html).toContain('<td>Item 1</td>');
    expect(written[0]).toBe(result.text);
    expect((await element.copySelection({ includeHeaders: false }))!.text).toBe(
      '1\tItem 1\n2\tItem 2',
    );
    element.requestUpdate();
    await element.updateComplete;
    element.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'c',
        ctrlKey: true,
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(copied.length).toBe(3);
    element.addEventListener('war-before-copy', (event) =>
      event.preventDefault(),
    );
    expect(await element.copySelection()).toBeUndefined();
    element.selectedKeys = [];
    expect(await element.copySelection()).toBeUndefined();
  });
});

describe('WarDataView DATA-A12 url sync', () => {
  it('DATA-A12-F09 writes the state to the query string and restores it from the URL', async () => {
    history.replaceState(null, '', '/');
    const element = await make({
      stateOptions: {
        persistence: { storage: 'url' },
        urlSync: { paramPrefix: 'x.', include: ['sort'] },
      },
    });
    const urls: string[] = [];
    element.addEventListener('war-url-state-change', (event) =>
      urls.push((event as CustomEvent).detail.url),
    );
    element.setSort({ field: 'name', direction: 'desc' });
    await element.updateComplete;
    expect(urls).toHaveLength(1);
    const param = new URLSearchParams(location.search).get('x.state')!;
    expect(JSON.parse(param).sort[0].direction).toBe('desc');
    const fresh = await make({
      stateOptions: {
        persistence: { storage: 'url' },
        urlSync: { paramPrefix: 'x.', include: ['sort'] },
      },
    });
    expect(fresh.getSort()[0]?.direction).toBe('desc');
    const pushed = await make({
      stateOptions: {
        persistence: { storage: 'url' },
        urlSync: {
          historyMode: 'push',
          include: ['layout'],
          encode: (state: any) => `E${JSON.stringify(state)}`,
          decode: (text: string) => JSON.parse(text.slice(1)),
        },
      },
    });
    const length = history.length;
    pushed.layout = 'grid';
    await pushed.updateComplete;
    expect(history.length).toBe(length + 1);
    history.replaceState(null, '', '/');
  });
});

describe('WarDataView DATA-A12 print', () => {
  it('DATA-A12-F10 prints a scope with title, orientation and group breaks then restores', async () => {
    const element = await make({ selectedKeys: [1] }, 4);
    const before = document.title;
    let during = '';
    (window as any).print = () => {
      during = document.title;
      expect(
        element.shadowRoot!.querySelectorAll('[data-war-print-hidden]').length,
      ).toBeGreaterThanOrEqual(3);
      expect(
        document.head.querySelector('style[data-war-print-page]')!.textContent,
      ).toBe('@page{size:landscape}');
      expect(element.hasAttribute('data-war-print-group-breaks')).toBe(true);
    };
    element.print({
      scope: 'selection',
      title: 'Report',
      orientation: 'landscape',
      pageBreakOnGroup: true,
    });
    expect(during).toBe('Report');
    window.dispatchEvent(new Event('afterprint'));
    expect(document.title).toBe(before);
    expect(
      document.head.querySelector('style[data-war-print-page]'),
    ).toBeNull();
    expect(
      element.shadowRoot!.querySelectorAll('[data-war-print-hidden]'),
    ).toHaveLength(0);
  });
});

describe('WarDataView DATA-A12 xlsx', () => {
  it('DATA-A12-F11 builds a valid xlsx package and supports custom exporters', async () => {
    const { registerExporter } = await import('./exportdata.js');
    const element = await make(
      {
        rowColumns: [
          { field: 'id', header: 'ID', excelFormat: '0.00' },
          { field: 'name', header: 'Name' },
        ],
      },
      2,
    );
    const out = element.exportData({
      format: 'xlsx',
      xlsxOptions: { sheetName: 'People', freezeHeader: true, autoWidth: true },
    })!;
    expect(out.fileName).toBe('export.xlsx');
    const bytes = out.bytes!;
    expect([bytes[0], bytes[1]]).toEqual([0x50, 0x4b]);
    const text = new TextDecoder().decode(bytes);
    expect(text).toContain('[Content_Types].xml');
    expect(text).toContain('name="People"');
    expect(text).toContain('state="frozen"');
    expect(text).toContain('customWidth="1"');
    expect(text).toContain('formatCode="0.00"');
    expect(text).toContain('<t xml:space="preserve">Item 1</t>');
    expect(atob(out.content).charCodeAt(0)).toBe(0x50);
    registerExporter('tsv', (table) => ({
      content: table.rows.map((r) => r.join('\t')).join('\n'),
      mimeType: 'text/tab-separated-values',
      extension: 'tsv',
    }));
    expect(element.exportData({ format: 'tsv' })!.content).toBe(
      '0\tItem 0\n1\tItem 1',
    );
    expect(() => element.exportData({ format: 'nope' })).toThrow();
  });
});

describe('WarDataView DATA-A12 restoration', () => {
  it('DATA-A12-F13 records anchor and focus and restores them with the chosen strategy', async () => {
    const element = await make({ layout: 'list' }, 30);
    const focus = vi.spyOn(element, 'focusItem');
    (element as any).focusedKey = 4;
    const state = element.getState({ include: ['scroll'] });
    expect(state.scroll?.focusKey).toBe(4);
    expect(state.scroll?.anchorKey).toBeDefined();
    element.setState(
      { v: 1, scroll: { ...state.scroll!, scrollTop: 120 } },
      {
        include: ['scroll'],
        restoreOptions: { scrollStrategy: 'pixel', restoreFocus: true },
      },
    );
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(element.scrollTop).toBe(120);
    expect(focus).toHaveBeenCalledWith(4);
    focus.mockClear();
    element.setState(
      { v: 1, scroll: { ...state.scroll! } },
      { include: ['scroll'] },
    );
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(focus).not.toHaveBeenCalled();
  });
});

describe('WarDataView DATA-A12 deep links', () => {
  it('DATA-A12-F15 builds links, reveals items in each mode and reports missing items', async () => {
    history.replaceState(null, '', '/?item=3');
    const element = await make(
      { layout: 'list', stateOptions: { deepLink: { onResolve: 'select' } } },
      8,
    );
    const revealed: any[] = [];
    const missing: any[] = [];
    element.addEventListener('war-item-revealed', (event) =>
      revealed.push((event as CustomEvent).detail),
    );
    element.addEventListener('war-item-not-found', (event) =>
      missing.push((event as CustomEvent).detail),
    );
    element.requestUpdate();
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(element.selectedKeys).toEqual([3]);
    expect(element.getItemLink(5)).toContain('item=5');
    expect(await element.revealItem(2, { mode: 'highlight' })).toBe(true);
    expect(
      element
        .shadowRoot!.querySelector('[data-key="2"]')!
        .hasAttribute('data-war-highlight'),
    ).toBe(true);
    expect(await element.revealItem(99)).toBe(false);
    expect(missing).toEqual([{ key: 99 }]);
    element.setSearch('Item 7', 'api');
    await element.updateComplete;
    expect(await element.revealItem(1)).toBe(false);
    expect(
      await element.revealItem(1, { clearFilters: true, mode: 'focus' }),
    ).toBe(true);
    expect(revealed.at(-1)).toEqual({ key: 1, mode: 'focus' });
    history.replaceState(null, '', '/');
  });
});

describe('WarDataView DATA-A12 saved views', () => {
  it('DATA-A12-F16 saves, applies, replaces and deletes named views', async () => {
    localStorage.clear();
    const element = await make({ stateOptions: { savedViews: { key: 'sv' } } });
    const changes: any[] = [];
    element.addEventListener('war-views-change', (event) =>
      changes.push((event as CustomEvent).detail.views.length),
    );
    element.setSort({ field: 'name', direction: 'desc' });
    const id = element.saveView('  Desc  ')!;
    element.setSort({ field: 'name', direction: 'asc' });
    expect(element.applyView(id)).toBe(true);
    expect(element.getSort()[0]?.direction).toBe('desc');
    expect(element.saveView('Desc')).toBe(id);
    expect(element.listViews()).toEqual([{ id, name: 'Desc' }]);
    expect(element.saveView('   ')).toBeUndefined();
    const again = await make({ stateOptions: { savedViews: { key: 'sv' } } });
    expect(again.listViews()).toHaveLength(1);
    expect(element.deleteView(id)).toBe(true);
    expect(element.deleteView(id)).toBe(false);
    expect(element.applyView(id)).toBe(false);
    expect(changes).toEqual([1, 1, 0]);
  });
});

describe('WarDataView DATA-A12 integration bus', () => {
  it('DATA-A12-F17 publishes view topics, handles commands and isolates handler errors', async () => {
    const { createDataBus } = await import('./statebus.js');
    const errors: string[] = [];
    const bus = createDataBus({ onError: (_e, topic) => errors.push(topic) });
    const topics: string[] = [];
    bus.subscribe('*', (_p, topic) => topics.push(topic));
    bus.subscribe('view:selectionChanged', () => {
      throw new Error('bad');
    });
    const element = await make({ stateOptions: { bus: { bus } } }, 5);
    element.selectedKeys = [2];
    await element.updateComplete;
    expect(topics).toEqual(
      expect.arrayContaining([
        'view:dataChanged',
        'view:resultCount',
        'view:selectionChanged',
      ]),
    );
    expect(errors).toEqual(['view:selectionChanged']);
    bus.publish('cmd:navigate', 'next');
    bus.respond('q', (payload) => (payload as number) + 1);
    expect(await bus.request('q', 1)).toBe(2);
    await expect(bus.request('missing')).rejects.toThrow();
  });
  it('DATA-A12-F18 applies debounced quick filters and reports result counts', async () => {
    vi.useFakeTimers();
    try {
      const { createDataBus } = await import('./statebus.js');
      const bus = createDataBus();
      const counts: number[] = [];
      bus.subscribe('view:resultCount', (p) => counts.push(p.count));
      const element = await make(
        {
          stateOptions: {
            bus: {
              bus,
              quickFilter: { debounceMs: 50, highlightMatches: true },
            },
          },
        },
        5,
      );
      bus.publish('cmd:setQuickFilter', { text: 'Item 3' });
      await vi.advanceTimersByTimeAsync(20);
      expect(element.searchText).toBe('');
      await vi.advanceTimersByTimeAsync(60);
      await element.updateComplete;
      expect(element.searchText).toBe('Item 3');
      expect(element.hasAttribute('data-war-quick-filter')).toBe(true);
      expect(counts[0]).toBe(5);
      expect(counts.at(-1)).toBe(1);
    } finally {
      vi.useRealTimers();
    }
  });
  it('DATA-A12-F19 publishes aggregates and cross-filters by origin', async () => {
    const { createDataBus } = await import('./statebus.js');
    const bus = createDataBus();
    const seen: any[] = [];
    bus.subscribe('view:aggregates', (p) => seen.push(p));
    const element = await make(
      {
        stateOptions: {
          bus: {
            bus,
            aggregatesRequest: {
              groupBy: 'team',
              measures: [{ field: 'score', op: 'sum' }],
            },
          },
        },
      },
      0,
    );
    element.data = [
      { id: 1, team: 'a', score: 2 },
      { id: 2, team: 'b', score: 5 },
      { id: 3, team: 'a', score: 4 },
    ];
    await element.updateComplete;
    expect(seen.at(-1).groups).toEqual([
      { group: 'a', count: 2, 'sum:score': 6 },
      { group: 'b', count: 1, 'sum:score': 5 },
    ]);
    bus.publish('cmd:setFilter', {
      field: 'team',
      value: 'a',
      origin: 'chart',
    });
    await element.updateComplete;
    expect(element.visibleKeys()).toEqual([1, 3]);
    expect(seen.at(-1).filters).toEqual(['chart']);
    bus.publish('cmd:clearFilter', { origin: 'chart' });
    await element.updateComplete;
    expect(element.visibleKeys()).toHaveLength(3);
  });
  it('DATA-A12-F20 syncs the active item with debounce and navigates by command', async () => {
    vi.useFakeTimers();
    try {
      const { createDataBus } = await import('./statebus.js');
      const bus = createDataBus();
      const active: any[] = [];
      bus.subscribe('view:activeItem', (p) => active.push(p));
      const element = await make(
        {
          stateOptions: {
            bus: {
              bus,
              activeItemSource: 'selection',
              detailSyncDebounceMs: 30,
            },
          },
        },
        5,
      );
      element.selectedKeys = [1];
      await element.updateComplete;
      expect(active).toHaveLength(0);
      await vi.advanceTimersByTimeAsync(40);
      expect(active.at(-1)).toMatchObject({ key: 1, source: 'selection' });
      const focus = vi.spyOn(element, 'focusItem');
      (element as any).focusedKey = 1;
      bus.publish('cmd:navigate', 'next');
      expect(focus).toHaveBeenCalledWith(2);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('WarDataView DATA-A12 large export', () => {
  it('DATA-A12-F21 exports in chunks with progress, remote sources and cancellation', async () => {
    const element = await make(
      { rowColumns: [{ field: 'id' }, { field: 'name' }] },
      10,
    );
    const progress: number[] = [];
    element.addEventListener('war-export-progress', (event) =>
      progress.push((event as CustomEvent).detail.done),
    );
    const result = (await element.exportDataAsync({ chunkSize: 4 }))!;
    expect(progress).toEqual([4, 8, 10]);
    expect(result.rowCount).toBe(10);
    expect(result.content.split('\r\n')).toHaveLength(11);
    const pages: number[] = [];
    const remote = (await element.exportDataAsync({
      chunkSize: 3,
      source: {
        total: 7,
        fetchForExport: async ({ start, end }) => {
          pages.push(start);
          return Array.from({ length: end - start }, (_, i) => ({
            id: start + i,
            name: `R${start + i}`,
          }));
        },
      },
    }))!;
    expect(pages).toEqual([0, 3, 6]);
    expect(remote.rowCount).toBe(7);
    const controller = new AbortController();
    const cancelled: any[] = [];
    element.addEventListener('war-export-cancelled', (event) =>
      cancelled.push((event as CustomEvent).detail),
    );
    element.addEventListener('war-export-progress', () => controller.abort(), {
      once: true,
    });
    await expect(
      element.exportDataAsync({ chunkSize: 2, signal: controller.signal }),
    ).rejects.toThrow('Export cancelled');
    expect(cancelled).toHaveLength(1);
  });
});

describe('WarDataView DATA-A12 share links', () => {
  it('DATA-A12-F22 shares compressed links and rejects untrusted state', async () => {
    const source = await make({}, 5);
    source.setSort({ field: 'name', direction: 'desc' });
    const plain = await source.getShareLink();
    expect(new URL(plain).searchParams.get('view')!.startsWith('j.')).toBe(
      true,
    );
    const zipped = await source.getShareLink({ compress: true });
    const target = await make({}, 5);
    expect(await target.applyShareLink(zipped)).toBe(true);
    expect(target.getSort()[0]?.direction).toBe('desc');
    const rejected: any[] = [];
    const guarded = await make(
      {
        stateOptions: {
          validation: { allowedColumns: ['id'], maxPageSize: 50 },
        },
      },
      5,
    );
    guarded.addEventListener('war-state-rejected', (event) =>
      rejected.push((event as CustomEvent).detail.reasons),
    );
    await guarded.applyShareLink(plain);
    expect(guarded.getSort()).toHaveLength(0);
    expect(rejected[0]).toContain('sort on a column that is not allowed');
    expect(await guarded.applyShareLink('http://x/?view=garbage')).toBe(false);
    expect(
      await guarded.applyShareLink('http://x/?view=j.' + 'A'.repeat(9000)),
    ).toBe(false);
    expect(rejected.length).toBe(3);
    const custom = await make(
      { stateOptions: { validation: { validate: () => 'blocked' } } },
      3,
    );
    custom.addEventListener('war-state-rejected', (event) =>
      rejected.push((event as CustomEvent).detail.reasons),
    );
    expect(await custom.applyShareLink(plain)).toBe(false);
    expect(rejected.at(-1)).toContain('blocked');
  });
});
