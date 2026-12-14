/* eslint-disable @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument, @typescript-eslint/unbound-method */
import { html } from 'lit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import './war-data-view.js';
import './exports.js';

function view(): WarDataView {
  const element = document.createElement(
    'war-data-view',
  ) as unknown as WarDataView;
  element.keyField = 'id';
  return element;
}
async function mount(element: WarDataView): Promise<void> {
  document.body.append(element);
  await element.updateComplete;
}
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const tickets = [
  { id: 1, status: 'open', owner: { team: 'a' }, rep: 'x' },
  { id: 2, status: 'closed', owner: { team: 'b' }, rep: 'y' },
  { id: 3, status: 'open', owner: { team: 'b' }, rep: 'y' },
];

describe('WarDataView DATA-A05 grouping', () => {
  it('DATA-A05-F01 groups by a field in first-occurrence order and emits groupsChange', async () => {
    const element = view();
    const changes = vi.fn();
    element.addEventListener('war-groups-change', (e) =>
      changes((e as CustomEvent).detail),
    );
    element.data = tickets;
    element.groupBy = 'status';
    await mount(element);
    expect(element.getGroups().map((g) => [g.key, g.count])).toEqual([
      ['open', 2],
      ['closed', 1],
    ]);
    expect(changes).toHaveBeenCalledTimes(1);
    element.groupBy = undefined;
    await element.updateComplete;
    expect(element.getGroups()).toEqual([]);
    expect(element.shadowRoot!.querySelectorAll('[part="group"]')).toHaveLength(
      0,
    );
  });
  it('DATA-A05-F01 resolves dot paths and sends missing paths to Ungrouped', async () => {
    const element = view();
    element.data = tickets;
    element.groupBy = 'owner.team';
    await mount(element);
    expect(element.getGroups().map((g) => g.key)).toEqual(['a', 'b']);
    element.groupBy = 'nope';
    await element.updateComplete;
    expect(element.getGroups().map((g) => g.key)).toEqual(['__null__']);
  });
  it('DATA-A05-F01 keeps mixed-type values distinct and formats labels', async () => {
    const element = view();
    element.data = [
      { id: 1, v: 1 },
      { id: 2, v: '1' },
    ];
    element.groupBy = 'v';
    element.groupHeaderLabel = (key) => `G ${key}`;
    await mount(element);
    expect(element.getGroups()).toHaveLength(2);
    expect(element.getGroups()[0]!.label).toBe('G 1');
  });
  it('DATA-A05-F02 nests levels with level, parentKey and aria attributes', async () => {
    const element = view();
    element.data = tickets;
    element.groupBy = ['status', 'owner.team'];
    await mount(element);
    const groups = element.getGroups();
    expect(groups.map((g) => g.level)).toEqual([0, 1, 1, 0, 1]);
    expect(groups[1]!.parentKey).toBe('open');
    expect(groups[1]!.keyPath).toEqual(['open', 'a']);
    const levels = [
      ...element.shadowRoot!.querySelectorAll<HTMLElement>('[part="group"]'),
    ].map((g) => g.dataset.level);
    expect(levels).toEqual(['0', '1', '1', '0', '1']);
    const header = element.shadowRoot!.querySelector('[part="group-header"]')!;
    expect(header.getAttribute('aria-level')).toBe('3');
  });
  it('DATA-A05-F02 ignores duplicate fields with a warning and collapses descendants', async () => {
    const element = view();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    element.data = tickets;
    element.groupBy = ['status', 'status'];
    await mount(element);
    expect(warn).toHaveBeenCalled();
    expect(element.getGroups().every((g) => g.level === 0)).toBe(true);
    element.groupBy = ['status', 'rep'];
    element.collapsedGroups = ['open'];
    await element.updateComplete;
    const rendered = element.shadowRoot!.querySelectorAll('[part="group"]');
    expect(rendered).toHaveLength(3);
  });
  it('DATA-A05-F03 supports key functions with labels, mixed levels and equality', async () => {
    const element = view();
    const keyFn = vi.fn((item: Record<string, unknown>) => ({
      key: (item.id as number) > 1 ? 'late' : 'early',
      label: (item.id as number) > 1 ? 'Late ones' : 'Early',
    }));
    element.data = tickets;
    element.groupBy = [keyFn, 'status'];
    await mount(element);
    await element.updateComplete;
    expect(keyFn).toHaveBeenCalledTimes(3);
    const top = element.getGroups().filter((g) => g.level === 0);
    expect(top.map((g) => [g.key, g.label])).toEqual([
      ['early', 'Early'],
      ['late', 'Late ones'],
    ]);
    element.groupBy = (item) => new Date(2020, 0, (item.id as number) % 2);
    element.groupKeyEquals = (a, b) =>
      (a as Date).getTime() === (b as Date).getTime();
    await element.updateComplete;
    expect(element.getGroups()).toHaveLength(2);
  });
});

describe('WarDataView DATA-A05-F04 group ordering', () => {
  const rows = [
    { id: 1, k: 'b' },
    { id: 2, k: 'a' },
    { id: 3, k: 'c' },
    { id: 4, k: 'c' },
    { id: 5, k: 'a' },
    { id: 6, k: 'c' },
  ];
  const keys = (element: WarDataView): string[] =>
    element.getGroups().map((g) => g.key);
  it('DATA-A05-F04 orders by key, count, source and explicit order', async () => {
    const element = view();
    element.data = rows;
    element.groupBy = 'k';
    await mount(element);
    expect(keys(element)).toEqual(['b', 'a', 'c']);
    element.groupOptions = { groupSort: 'asc' };
    await element.updateComplete;
    expect(keys(element)).toEqual(['a', 'b', 'c']);
    element.groupOptions = { groupSort: 'desc' };
    await element.updateComplete;
    expect(keys(element)).toEqual(['c', 'b', 'a']);
    element.groupOptions = { groupSort: 'desc', groupSortBy: 'count' };
    await element.updateComplete;
    expect(keys(element)).toEqual(['c', 'a', 'b']);
    element.groupOptions = { groupSort: 'asc', groupSortBy: 'count' };
    await element.updateComplete;
    expect(keys(element)).toEqual(['b', 'a', 'c']);
    element.groupOptions = { groupSort: 'source' };
    await element.updateComplete;
    expect(keys(element)).toEqual(['b', 'a', 'c']);
    element.groupOptions = { groupOrder: ['c', 'zzz'], groupSort: 'asc' };
    await element.updateComplete;
    expect(keys(element)).toEqual(['c', 'a', 'b']);
  });
  it('DATA-A05-F04 supports a comparator and per-level sorts without moving items', async () => {
    const element = view();
    element.data = rows.map((r) => ({ ...r, s: r.id % 2 ? 'odd' : 'even' }));
    element.groupBy = ['s', 'k'];
    element.groupOptions = {
      groupSort: ['desc', (a, b) => b.key.localeCompare(a.key)],
    };
    await mount(element);
    expect(keys(element)).toEqual([
      'odd',
      '["odd","c"]',
      '["odd","b"]',
      '["odd","a"]',
      'even',
      '["even","c"]',
      '["even","a"]',
    ]);
    const total = element.getGroups().filter((g) => g.level === 0);
    expect(total.map((g) => g.count)).toEqual([3, 3]);
  });
});

describe('WarDataView DATA-A05-F05 collapse and expand', () => {
  const data = [
    { id: 1, a: 'x', b: 'p' },
    { id: 2, a: 'x', b: 'q' },
    { id: 3, a: 'y', b: 'p' },
  ];
  const rendered = (element: WarDataView): number =>
    element.shadowRoot!.querySelectorAll('[part="group"]').length;
  it('DATA-A05-F05 toggles on header click and emits keyPath, expanded and source', async () => {
    const element = view();
    const seen = vi.fn();
    element.groupToggle = seen;
    element.data = data;
    element.groupBy = ['a', 'b'];
    await mount(element);
    expect(rendered(element)).toBe(5);
    element
      .shadowRoot!.querySelector<HTMLButtonElement>(
        '[part="group-header"] button',
      )!
      .click();
    await element.updateComplete;
    expect(seen).toHaveBeenCalledWith(
      expect.objectContaining({
        keyPath: ['x'],
        expanded: false,
        source: 'user',
      }),
    );
    expect(rendered(element)).toBe(3);
    element.expandGroup(['x']);
    await element.updateComplete;
    expect(rendered(element)).toBe(5);
  });
  it('DATA-A05-F05 keeps descendant state and batches expandAll/collapseAll', async () => {
    const element = view();
    const events = vi.fn();
    element.addEventListener('war-group-toggle', events);
    element.data = data;
    element.groupBy = ['a', 'b'];
    await mount(element);
    element.collapseGroup(['x', 'p']);
    element.collapseGroup(['x']);
    element.expandGroup(['x']);
    expect(element.collapsedGroups).toContain('["x","p"]');
    events.mockClear();
    element.collapseAll();
    await element.updateComplete;
    expect(events).toHaveBeenCalledTimes(1);
    expect(rendered(element)).toBe(2);
    element.expandAll(0);
    await element.updateComplete;
    expect(events).toHaveBeenCalledTimes(2);
  });
  it('DATA-A05-F05 honours per-level defaults and controlled expandedGroups', async () => {
    const element = view();
    element.data = data;
    element.groupBy = ['a', 'b'];
    element.groupOptions = { groupsExpandedByDefault: [true, false] };
    await mount(element);
    expect(rendered(element)).toBe(5);
    element.groupOptions = { groupsExpandedByDefault: false };
    await element.updateComplete;
    expect(rendered(element)).toBe(2);
    element.expandedGroups = ['x'];
    await element.updateComplete;
    expect(rendered(element)).toBe(4);
    element.toggleGroup(['y']);
    await element.updateComplete;
    expect(element.expandedGroups).toEqual(['x']);
    expect(rendered(element)).toBe(4);
  });
});

describe('WarDataView DATA-A05-F06 persisted expansion', () => {
  const data = [
    { id: 1, a: 'x' },
    { id: 2, a: 'y' },
  ];
  const memoryAdapter = (initial: Record<string, string> = {}) => {
    const map = new Map(Object.entries(initial));
    return {
      map,
      get: (k: string) => map.get(k) ?? null,
      set: (k: string, v: string) => void map.set(k, v),
      remove: (k: string) => void map.delete(k),
    };
  };
  it('DATA-A05-F06 restores before the first paint and debounces writes', async () => {
    vi.useFakeTimers();
    const adapter = memoryAdapter({
      k: JSON.stringify({ v: 1, collapsed: ['x'], expanded: [] }),
    });
    const element = view();
    const restore = vi.fn();
    element.addEventListener('war-expansion-restore', (e) =>
      restore((e as CustomEvent).detail),
    );
    element.data = data;
    element.groupBy = 'a';
    element.groupOptions = {
      expansionPersistence: { storage: adapter, key: 'k' },
    };
    await mount(element);
    expect(restore).toHaveBeenCalledWith({ restored: true });
    expect(element.collapsedGroups).toEqual(['x']);
    element.collapseGroup(['y']);
    element.collapseGroup(['y']);
    expect(JSON.parse(adapter.map.get('k')!).collapsed).toEqual(['x']);
    vi.advanceTimersByTime(300);
    expect(JSON.parse(adapter.map.get('k')!).collapsed).toEqual(['x', 'y']);
    element.clearPersistedExpansion();
    expect(adapter.map.has('k')).toBe(false);
    vi.useRealTimers();
  });
  it('DATA-A05-F06 discards a version mismatch and prunes missing keys', async () => {
    vi.useFakeTimers();
    const adapter = memoryAdapter({
      k: JSON.stringify({ v: 1, collapsed: ['x'], expanded: [] }),
    });
    const element = view();
    const restore = vi.fn();
    element.addEventListener('war-expansion-restore', (e) =>
      restore((e as CustomEvent).detail),
    );
    element.data = data;
    element.groupBy = 'a';
    element.groupOptions = {
      expansionPersistence: { storage: adapter, key: 'k', version: 2 },
    };
    await mount(element);
    expect(restore).toHaveBeenCalledWith({
      restored: false,
      reason: 'version',
    });
    element.collapsedGroups = ['gone'];
    element.collapseGroup(['x']);
    vi.advanceTimersByTime(300);
    expect(JSON.parse(adapter.map.get('k')!)).toEqual({
      v: 2,
      collapsed: ['x'],
      expanded: [],
    });
    vi.useRealTimers();
  });
  it('DATA-A05-F06 survives storage failures', async () => {
    vi.useFakeTimers();
    const element = view();
    element.data = data;
    element.groupBy = 'a';
    element.groupOptions = {
      expansionPersistence: {
        storage: {
          get: () => {
            throw new Error('denied');
          },
          set: () => {
            throw new Error('quota');
          },
          remove: () => {},
        },
        key: 'k',
      },
    };
    await mount(element);
    element.collapseGroup(['x']);
    expect(() => vi.advanceTimersByTime(300)).not.toThrow();
    expect(element.collapsedGroups).toEqual(['x']);
    vi.useRealTimers();
  });
});

describe('WarDataView DATA-A05-F07 sticky group headers', () => {
  const data = [
    { id: 1, a: 'x', b: 'p' },
    { id: 2, a: 'y', b: 'p' },
  ];
  it('DATA-A05-F07 pins selected levels and stacks them below their parents', async () => {
    const element = view();
    element.data = data;
    element.groupBy = ['a', 'b'];
    element.stickyGroupHeaders = { levels: [0, 1], offsetTop: 10 };
    await mount(element);
    const headers = [
      ...element.shadowRoot!.querySelectorAll<HTMLElement>(
        '[part="group-header"]',
      ),
    ];
    expect(headers.every((h) => h.dataset.sticky === 'true')).toBe(true);
    expect(headers[0]!.style.insetBlockStart).toContain('10px');
    expect(headers[1]!.style.insetBlockStart).toContain('1 *');
    element.stickyGroupHeaders = { levels: [0] };
    await element.updateComplete;
    const second = element.shadowRoot!.querySelectorAll<HTMLElement>(
      '[part="group-header"]',
    )[1]!;
    expect(second.dataset.sticky).toBe('false');
  });
  it('DATA-A05-F07 emits sticky-header-change once per pinned group, per frame', async () => {
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      frames.push(cb);
      return frames.length;
    });
    const element = view();
    const changes = vi.fn();
    element.addEventListener('war-sticky-header-change', (e) =>
      changes((e as CustomEvent).detail),
    );
    element.data = data;
    element.groupBy = 'a';
    element.stickyGroupHeaders = true;
    await mount(element);
    const headers = [
      ...element.shadowRoot!.querySelectorAll<HTMLElement>(
        '[part="group-header"]',
      ),
    ];
    element.getBoundingClientRect = () => ({ top: 0 }) as DOMRect;
    headers[0]!.getBoundingClientRect = () => ({ top: -20 }) as DOMRect;
    headers[1]!.getBoundingClientRect = () => ({ top: 40 }) as DOMRect;
    element.dispatchEvent(new Event('scroll'));
    element.dispatchEvent(new Event('scroll'));
    expect(frames).toHaveLength(1);
    frames.shift()!(0);
    expect(changes).toHaveBeenCalledWith({ key: 'x', keyPath: ['x'] });
    element.dispatchEvent(new Event('scroll'));
    frames.shift()!(0);
    expect(changes).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
});

describe('WarDataView DATA-A05-F08 header counts', () => {
  const data = [
    { id: 1, a: 'x', b: 'p' },
    { id: 2, a: 'x', b: 'q' },
    { id: 3, a: 'x', b: 'q' },
  ];
  const header = (element: WarDataView, at = 0): string =>
    element
      .shadowRoot!.querySelectorAll('[part="group-header"] button')
      [at]!.textContent.trim();
  it('DATA-A05-F08 shows leaf counts by default, also when collapsed', async () => {
    const element = view();
    element.data = data;
    element.groupBy = 'a';
    await mount(element);
    expect(header(element)).toBe('x (3)');
    element.collapseGroup(['x']);
    await element.updateComplete;
    expect(header(element)).toBe('x (3)');
    expect(element.getGroups()[0]!.leafCount).toBe(3);
  });
  it('DATA-A05-F08 counts children, hides the count and formats as text', async () => {
    const element = view();
    element.data = data;
    element.groupBy = ['a', 'b'];
    element.groupOptions = { groupCount: 'children' };
    await mount(element);
    expect(header(element)).toBe('x (2)');
    element.groupOptions = { groupCount: false };
    await element.updateComplete;
    expect(header(element)).toBe('x');
    element.groupOptions = {
      groupCountFormat: (n, g) => `<b>${n}</b> of ${g.label}`,
    };
    await element.updateComplete;
    expect(header(element)).toBe('x <b>3</b> of x');
    expect(
      element.shadowRoot!.querySelector('[part="group-header"] b'),
    ).toBeNull();
  });
  it('DATA-A05-F08 formats numbers with the configured locale', async () => {
    const element = view();
    element.data = Array.from({ length: 1500 }, (_, id) => ({ id, a: 'x' }));
    element.groupBy = 'a';
    element.groupOptions = { locale: 'de-DE' };
    await mount(element);
    expect(header(element)).toBe('x (1.500)');
  });
});

describe('WarDataView DATA-A05-F09 group aggregates', () => {
  const data = [
    { id: 1, a: 'x', b: 'p', v: 10 },
    { id: 2, a: 'x', b: 'q', v: 20 },
    { id: 3, a: 'x', b: 'q', v: null },
    { id: 4, a: 'y', b: 'p', v: 30 },
  ];
  const groupOf = (element: WarDataView, key: string) =>
    element.getGroups().find((g) => g.key === key)!;
  it('DATA-A05-F09 computes sum, avg, min, max, count and distinct from leaves', async () => {
    const element = view();
    element.data = data;
    element.groupBy = ['a', 'b'];
    element.groupOptions = {
      groupAggregates: [
        { id: 'sum', field: 'v', fn: 'sum' },
        { id: 'avg', field: 'v', fn: 'avg' },
        { id: 'min', field: 'v', fn: 'min' },
        { id: 'max', field: 'v', fn: 'max' },
        { id: 'n', fn: 'count' },
        { id: 'd', field: 'b', fn: 'distinct' },
      ],
    };
    await mount(element);
    expect(groupOf(element, 'x').aggregates).toEqual({
      sum: 30,
      avg: 15,
      min: 10,
      max: 20,
      n: 3,
      d: 2,
    });
    expect(groupOf(element, '["x","q"]').aggregates!.avg).toBe(20);
  });
  it('DATA-A05-F09 supports reducers, nullAsZero and aggregate sorting', async () => {
    const element = view();
    element.data = data.map((r) => (r.id === 4 ? { ...r, v: 40 } : r));
    element.groupBy = 'a';
    element.groupOptions = {
      groupSortBy: 'sum',
      groupSort: 'desc',
      groupAggregates: [
        {
          id: 'sum',
          field: 'v',
          fn: {
            init: () => 0,
            reduce: (acc, item) => (acc as number) + Number(item.v ?? 0),
          },
        },
        { id: 'avg0', field: 'v', fn: 'avg', nullAsZero: true },
      ],
    };
    await mount(element);
    expect(element.getGroups().map((g) => g.key)).toEqual(['y', 'x']);
    expect(groupOf(element, 'x').aggregates!.avg0).toBe(10);
  });
  it('DATA-A05-F09 renders header, footer, grand total and emits aggregatesChange', async () => {
    const element = view();
    const changes = vi.fn();
    element.addEventListener('war-aggregates-change', (e) =>
      changes((e as CustomEvent).detail),
    );
    element.data = data;
    element.groupBy = 'a';
    element.groupOptions = {
      groupSummaryPosition: 'both',
      grandTotal: true,
      locale: 'en-US',
      groupAggregates: [
        {
          id: 'sum',
          label: 'Total',
          field: 'v',
          fn: 'sum',
          format: { style: 'currency', currency: 'USD' },
        },
      ],
    };
    await mount(element);
    const root = element.shadowRoot!;
    expect(root.querySelector('[part="group-header"]')!.textContent).toContain(
      'Total: $30.00',
    );
    expect(root.querySelectorAll('[part="group-footer"]')).toHaveLength(2);
    expect(root.querySelector('[part="grand-total"]')!.textContent).toContain(
      '$60.00',
    );
    expect(changes).toHaveBeenCalledWith({
      aggregates: { x: { sum: 30 }, y: { sum: 30 } },
    });
  });
});

describe('WarDataView DATA-A05-F10 custom group templates', () => {
  const data = [
    { id: 1, a: 'x', v: 1 },
    { id: 2, a: 'y', v: 2 },
  ];
  it('DATA-A05-F10 passes a rich context and keeps button semantics on the container', async () => {
    const element = view();
    const contexts: unknown[] = [];
    element.data = data;
    element.groupBy = 'a';
    element.groupHeaderTemplate = (ctx) => {
      contexts.push(ctx);
      return html`<span class="t">${ctx.label}</span
        ><button class="inner" type="button">act</button>`;
    };
    await mount(element);
    const container = element.shadowRoot!.querySelector<HTMLElement>(
      '[part="group-header"] [role="button"]',
    )!;
    expect(container.getAttribute('aria-expanded')).toBe('true');
    expect(contexts[0]).toMatchObject({ level: 0, expanded: true, count: 1 });
    element.shadowRoot!.querySelector<HTMLElement>('.inner')!.click();
    await element.updateComplete;
    expect(container.getAttribute('aria-expanded')).toBe('true');
    element.shadowRoot!.querySelector<HTMLElement>('.t')!.click();
    await element.updateComplete;
    expect(
      element
        .shadowRoot!.querySelector('[part="group-header"] [role="button"]')!
        .getAttribute('aria-expanded'),
    ).toBe('false');
    container.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await element.updateComplete;
    expect(
      element
        .shadowRoot!.querySelector('[part="group-header"] [role="button"]')!
        .getAttribute('aria-expanded'),
    ).toBe('true');
  });
  it('DATA-A05-F10 renders footers and per-level header classes', async () => {
    const element = view();
    element.data = data;
    element.groupBy = 'a';
    element.groupOptions = {
      groupHeaderClass: (g) => `lvl-${g.level}`,
      groupFooterTemplate: (g) => html`<em>end ${g.label}</em>`,
    };
    await mount(element);
    expect(
      element.shadowRoot!.querySelector('[part="group-header"].lvl-0'),
    ).not.toBeNull();
    expect(
      element.shadowRoot!.querySelectorAll('[part="group-footer"] em'),
    ).toHaveLength(2);
    element.collapseGroup(['x']);
    await element.updateComplete;
    expect(
      element.shadowRoot!.querySelectorAll('[part="group-footer"] em'),
    ).toHaveLength(1);
  });
});

describe('WarDataView DATA-A05-F11 null and empty values', () => {
  const data = [
    { id: 1, k: 'a' },
    { id: 2, k: null },
    { id: 3, k: '' },
    { id: 4 },
    { id: 5, k: 'b' },
  ];
  it('DATA-A05-F11 keeps every item and shares one null bucket', async () => {
    const element = view();
    element.data = data;
    element.groupBy = 'k';
    await mount(element);
    const groups = element.getGroups();
    expect(groups.reduce((n, g) => n + g.count, 0)).toBe(5);
    const nul = groups.find((g) => g.key === '__null__')!;
    expect(nul.count).toBe(2);
    expect(nul.label).toBe('Ungrouped');
    expect(groups.find((g) => g.key === '')!.count).toBe(1);
    element.groupOptions = {
      treatEmptyStringAsNull: true,
      nullGroupLabel: 'No value',
      nullGroupPosition: 'last',
    };
    await element.updateComplete;
    const next = element.getGroups();
    expect(next.at(-1)).toMatchObject({
      key: '__null__',
      count: 3,
      label: 'No value',
    });
    element.groupOptions = { nullGroupPosition: 'first' };
    await element.updateComplete;
    expect(element.getGroups()[0]!.key).toBe('__null__');
  });
  it('DATA-A05-F11 renders predefined empty groups with a message', async () => {
    const element = view();
    element.data = [{ id: 1, k: 'a' }];
    element.groupBy = 'k';
    element.groupOptions = {
      groupKeys: ['b', 'a', 'c'],
      showEmptyGroups: true,
      emptyGroupMessage: 'Nothing here',
    };
    await mount(element);
    expect(element.getGroups().map((g) => [g.key, g.count])).toEqual([
      ['b', 0],
      ['a', 1],
      ['c', 0],
    ]);
    expect(
      element.shadowRoot!.querySelectorAll('[part="group-empty"]'),
    ).toHaveLength(2);
    element.groupOptions = { groupKeys: ['b'] };
    await element.updateComplete;
    expect(element.getGroups().map((g) => g.key)).toEqual(['a']);
  });
  it('DATA-A05-F11 sends throwing key functions to the null group', async () => {
    const element = view();
    element.data = [{ id: 1 }, { id: 2 }];
    element.groupBy = (item) => {
      if (item.id === 2) throw new Error('boom');
      return 'ok';
    };
    await mount(element);
    expect(element.getGroups().map((g) => g.key)).toEqual(['ok', '__null__']);
  });
});

describe('WarDataView DATA-A05-F12 group-by panel', () => {
  const fields = [
    { field: 'a', label: 'Area' },
    { field: 'b', label: 'Bucket' },
    { field: 'c' },
  ];
  const data = [{ id: 1, a: 'x', b: 'p', c: 'm' }];
  const panelOf = (element: WarDataView) =>
    element.shadowRoot!.querySelector('[part="group-panel"]')!;
  it('DATA-A05-F12 adds, reorders and removes chips and emits groupByChange', async () => {
    const element = view();
    const changes = vi.fn();
    element.addEventListener('war-group-by-change', (e) =>
      changes((e as CustomEvent).detail),
    );
    element.data = data;
    element.groupOptions = { groupPanel: true, groupableFields: fields };
    await mount(element);
    const select = panelOf(element).querySelector('select')!;
    select.value = 'a';
    select.dispatchEvent(new Event('change'));
    await element.updateComplete;
    select.value = 'b';
    select.dispatchEvent(new Event('change'));
    await element.updateComplete;
    expect(element.groupBy).toEqual(['a', 'b']);
    expect(changes).toHaveBeenLastCalledWith({
      groupBy: ['a', 'b'],
      source: 'panel',
    });
    const disabled = [...select.options]
      .filter((o) => o.disabled)
      .map((o) => o.value);
    expect(disabled).toEqual(['a', 'b']);
    const chip = panelOf(element).querySelector<HTMLElement>(
      '[part="group-chip"]',
    )!;
    chip.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', altKey: true }),
    );
    await element.updateComplete;
    expect(element.groupBy).toEqual(['b', 'a']);
    const remove = (label: string) =>
      panelOf(element).querySelector<HTMLButtonElement>(
        `[aria-label="${label}"]`,
      )!;
    remove('Remove Bucket').click();
    await element.updateComplete;
    expect(element.groupBy).toEqual(['a']);
    remove('Remove Area').click();
    await element.updateComplete;
    expect(element.groupBy).toBeUndefined();
    expect(element.getGroups()).toEqual([]);
  });
  it('DATA-A05-F12 reflects programmatic changes and honours the field allow-list', async () => {
    const element = view();
    element.data = data;
    element.groupOptions = {
      groupPanel: { fields: ['a', 'c'] },
      groupableFields: fields,
    };
    await mount(element);
    const values = [...panelOf(element).querySelectorAll('option')].map(
      (o) => o.value,
    );
    expect(values).toEqual(['', 'a', 'c']);
    element.groupBy = ['c'];
    await element.updateComplete;
    expect(
      panelOf(element).querySelectorAll('[part="group-chip"]'),
    ).toHaveLength(1);
  });
});

describe('WarDataView DATA-A05-F13 index bar', () => {
  const data = [
    { id: 1, n: 'Zed' },
    { id: 2, n: 'alpha' },
    { id: 3, n: 'Beta' },
  ];
  const bar = (element: WarDataView) => [
    ...element.shadowRoot!.querySelectorAll<HTMLElement>(
      '[part="index-letter"]',
    ),
  ];
  it('DATA-A05-F13 derives letters, disables missing ones and jumps with expansion', async () => {
    const element = view();
    const jumps = vi.fn();
    element.addEventListener('war-index-jump', (e) =>
      jumps((e as CustomEvent).detail),
    );
    element.data = data;
    element.groupBy = 'n';
    element.groupOptions = { indexBar: true, groupSort: 'asc' };
    await mount(element);
    expect(bar(element).map((b) => b.textContent.trim())).toEqual([
      'A',
      'B',
      'Z',
    ]);
    element.collapseGroup(['Beta']);
    const scrolled = vi.fn();
    const header = element.shadowRoot!.querySelector<HTMLElement>(
      '[part="group-header"][data-key="Beta"]',
    )!;
    header.scrollIntoView = scrolled;
    await element.updateComplete;
    bar(element)[1]!.click();
    await element.updateComplete;
    expect(jumps).toHaveBeenCalledWith({ letter: 'B', key: 'Beta' });
    expect(element.collapsedGroups).not.toContain('Beta');
  });
  it('DATA-A05-F13 shows explicit alphabets with aria-disabled letters', async () => {
    const element = view();
    element.data = data;
    element.groupBy = 'n';
    element.groupOptions = {
      indexBar: { alphabet: ['A', 'C', 'Z'] },
      indexJumpExpands: false,
    };
    await mount(element);
    const letters = bar(element);
    expect(letters.map((b) => b.getAttribute('aria-disabled'))).toEqual([
      'false',
      'true',
      'false',
    ]);
    expect(letters[1]!.tabIndex).toBe(-1);
    expect(element.scrollToIndex('C')).toBe(false);
    expect(element.scrollToIndex('Z')).toBe(true);
  });
});

describe('WarDataView DATA-A05-F14 sectioned grid', () => {
  const data = Array.from({ length: 6 }, (_, id) => ({
    id,
    k: id < 4 ? 'a' : 'b',
  }));
  it('DATA-A05-F14 keeps sections separate and applies per-section columns and gaps', async () => {
    const element = view();
    element.layout = 'grid';
    element.data = data;
    element.groupBy = 'k';
    element.groupOptions = {
      itemGap: 8,
      sectionGap: 24,
      sectionOptions: (g) =>
        g.key === 'b' ? { columns: 2 } : { itemSize: 120 },
    };
    await mount(element);
    const regions = [
      ...element.shadowRoot!.querySelectorAll<HTMLElement>(
        '[part="group"] > [role="group"]',
      ),
    ];
    expect(regions).toHaveLength(2);
    expect(
      regions[0]!.style.getPropertyValue('--war-data-view-section-columns'),
    ).toContain('minmax(120px');
    expect(regions[1]!.style.getPropertyValue('--war-data-view-columns')).toBe(
      '2',
    );
    expect(
      regions[0]!.style.getPropertyValue('--war-data-view-section-gap'),
    ).toBe('8px');
    const section =
      element.shadowRoot!.querySelector<HTMLElement>('[part="group"]')!;
    expect(
      section.style.getPropertyValue('--war-data-view-section-spacing'),
    ).toBe('24px');
    expect(regions[0]!.querySelectorAll('[role="row"]')).toHaveLength(4);
    expect(regions[1]!.querySelectorAll('[role="row"]')).toHaveLength(2);
  });
});

describe('WarDataView DATA-A05-F15 tree expansion', () => {
  const rows = () => [
    { id: 1, parent: null, n: 'root' },
    { id: 2, parent: 1, n: 'child' },
    { id: 3, parent: 2, n: 'leaf' },
    { id: 4, parent: null, n: 'other' },
  ];
  const keys = (element: WarDataView): string[] =>
    [
      ...element.shadowRoot!.querySelectorAll<HTMLElement>(
        '[role="row"][data-key]',
      ),
    ].map((r) => r.dataset.key!);
  it('DATA-A05-F15 shows flat parentId data as a collapsible tree', async () => {
    const element = view();
    const toggles = vi.fn();
    element.addEventListener('war-item-toggle', (e) =>
      toggles((e as CustomEvent).detail),
    );
    element.data = rows();
    element.treeData = { idField: 'id', parentIdField: 'parent' };
    await mount(element);
    expect(keys(element)).toEqual(['1', '4']);
    const row = element.shadowRoot!.querySelector('[data-key="1"]')!;
    expect(row.getAttribute('aria-expanded')).toBe('false');
    expect(
      element
        .shadowRoot!.querySelector('[data-key="4"]')!
        .hasAttribute('aria-expanded'),
    ).toBe(false);
    element
      .shadowRoot!.querySelector<HTMLButtonElement>(
        '[data-key="1"] [part="tree-toggle"]',
      )!
      .click();
    await element.updateComplete;
    expect(keys(element)).toEqual(['1', '2', '4']);
    expect(toggles).toHaveBeenCalledWith({
      key: 1,
      expanded: true,
      source: 'user',
    });
    expect(
      element
        .shadowRoot!.querySelector('[data-key="2"]')!
        .getAttribute('aria-level'),
    ).toBe('2');
    element.collapseItem(1);
    await element.updateComplete;
    expect(keys(element)).toEqual(['1', '4']);
  });
  it('DATA-A05-F15 renders nested children identically and expands to an item', async () => {
    const element = view();
    element.data = [
      { id: 1, children: [{ id: 2, children: [{ id: 3 }] }] },
      { id: 4 },
    ];
    element.treeData = { childrenField: 'children' };
    await mount(element);
    expect(keys(element)).toEqual(['1', '4']);
    element.expandToItem(3);
    await element.updateComplete;
    expect(keys(element)).toEqual(['1', '2', '3', '4']);
    expect(
      element
        .shadowRoot!.querySelector('[data-key="3"]')!
        .getAttribute('aria-level'),
    ).toBe('3');
  });
  it('DATA-A05-F15 supports controlled expansion, lazy affordance, orphans and cycles', async () => {
    const element = view();
    const errors = vi.fn();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    element.addEventListener('war-tree-error', (e) =>
      errors((e as CustomEvent).detail),
    );
    element.data = [
      { id: 1, parent: 9 },
      { id: 2, parent: 3, lazy: true },
      { id: 3, parent: 2 },
    ];
    element.treeData = {
      idField: 'id',
      parentIdField: 'parent',
      hasChildrenField: 'lazy',
    };
    element.expandedItems = [];
    await mount(element);
    expect(keys(element)).toContain('1');
    expect(warn).toHaveBeenCalled();
    expect(errors).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'cycle' }),
    );
    expect(
      element
        .shadowRoot!.querySelector('[data-key="2"]')!
        .getAttribute('aria-expanded'),
    ).toBe('false');
    element.expandItem(2);
    await element.updateComplete;
    expect(element.expandedItems).toEqual([]);
  });
});

describe('WarDataView DATA-A05-F16 lazy tree children', () => {
  const root = () => [{ id: 1, parent: null, lazy: true }];
  const base = {
    idField: 'id',
    parentIdField: 'parent',
    hasChildrenField: 'lazy',
  };
  const flush = async (element: WarDataView): Promise<void> => {
    await new Promise((r) => setTimeout(r, 0));
    await element.updateComplete;
  };
  it('DATA-A05-F16 loads once per cache lifetime and survives rapid toggling', async () => {
    const element = view();
    const loader = vi.fn(() => Promise.resolve([{ id: 2 }, { id: 3 }]));
    const loaded = vi.fn();
    element.addEventListener('war-children-load', (e) =>
      loaded((e as CustomEvent).detail),
    );
    element.data = root();
    element.treeData = { ...base, loadChildren: loader };
    await mount(element);
    element.expandItem(1);
    element.collapseItem(1);
    element.expandItem(1);
    await flush(element);
    element.collapseItem(1);
    element.expandItem(1);
    await flush(element);
    expect(loader).toHaveBeenCalledTimes(2);
    expect(loaded).toHaveBeenCalledWith({ key: 1, count: 2, cached: false });
    const rows = [
      ...element.shadowRoot!.querySelectorAll('[role="row"][data-key]'),
    ];
    expect(rows).toHaveLength(3);
  });
  it('DATA-A05-F16 aborts on collapse, drops late results and hides empty nodes', async () => {
    const element = view();
    let signal!: AbortSignal;
    let resolve!: (items: Record<string, unknown>[]) => void;
    element.data = root();
    element.treeData = {
      ...base,
      loadChildren: (_item, ctx) => {
        signal = ctx.signal;
        return new Promise((r) => (resolve = r));
      },
    };
    await mount(element);
    element.expandItem(1);
    element.collapseItem(1);
    expect(signal.aborted).toBe(true);
    resolve([{ id: 9 }]);
    await flush(element);
    expect(
      element.shadowRoot!.querySelectorAll('[role="row"][data-key]'),
    ).toHaveLength(1);
    element.treeData = { ...base, loadChildren: () => Promise.resolve([]) };
    await element.updateComplete;
    element.expandItem(1);
    await flush(element);
    expect(
      element
        .shadowRoot!.querySelector('[data-key="1"]')!
        .hasAttribute('aria-expanded'),
    ).toBe(false);
  });
  it('DATA-A05-F16 reports errors, offers retry and reloads on demand', async () => {
    const element = view();
    const failed = vi.fn();
    let fail = true;
    const loader = vi.fn(() =>
      fail ? Promise.reject(new Error('down')) : Promise.resolve([{ id: 2 }]),
    );
    element.addEventListener('war-children-load-error', (e) =>
      failed((e as CustomEvent).detail),
    );
    element.data = root();
    element.treeData = { ...base, loadChildren: loader };
    await mount(element);
    element.expandItem(1);
    await flush(element);
    expect(failed).toHaveBeenCalledWith(expect.objectContaining({ key: 1 }));
    fail = false;
    element
      .shadowRoot!.querySelector<HTMLButtonElement>('[part="tree-retry"]')!
      .click();
    await flush(element);
    expect(
      element.shadowRoot!.querySelectorAll('[role="row"][data-key]'),
    ).toHaveLength(2);
    element.reloadChildren(1);
    await flush(element);
    expect(loader).toHaveBeenCalledTimes(3);
    expect(
      element.shadowRoot!.querySelectorAll('[role="row"][data-key]'),
    ).toHaveLength(2);
  });
});

describe('WarDataView DATA-A05-F17 master-detail panels', () => {
  const data = [
    { id: 1, n: 'a' },
    { id: 2, n: 'b', locked: true },
    { id: 3, n: 'c' },
  ];
  const panels = (element: WarDataView) => [
    ...element.shadowRoot!.querySelectorAll<HTMLElement>('[part="detail"]'),
  ];
  it('DATA-A05-F17 renders panels lazily, with single mode and toggle events', async () => {
    const element = view();
    const template = vi.fn(({ item }) => html`<p>detail ${item.n}</p>`);
    const toggles = vi.fn();
    element.addEventListener('war-detail-toggle', (e) =>
      toggles((e as CustomEvent).detail),
    );
    element.data = data;
    element.detail = {
      template,
      mode: 'single',
      isAvailable: (item) => item.locked !== true,
    };
    await mount(element);
    expect(template).not.toHaveBeenCalled();
    const buttons = element.shadowRoot!.querySelectorAll<HTMLButtonElement>(
      '[part="detail-toggle"]',
    );
    expect(buttons).toHaveLength(2);
    buttons[0]!.click();
    await element.updateComplete;
    expect(template).toHaveBeenCalledTimes(1);
    expect(panels(element)[0]!.hidden).toBe(false);
    element.openDetail(3);
    await element.updateComplete;
    expect(toggles).toHaveBeenCalledWith({
      key: 1,
      open: false,
      source: 'api',
    });
    expect(panels(element).filter((p) => !p.hidden)).toHaveLength(1);
    element.openDetail(2);
    await element.updateComplete;
    expect(panels(element).filter((p) => !p.hidden)).toHaveLength(1);
  });
  it('DATA-A05-F17 follows items across sorting, supports close() and controlled state', async () => {
    const element = view();
    element.data = data;
    element.detail = {
      template: ({ item, close }) =>
        html`<button class="close" @click=${close}>close ${item.n}</button>`,
    };
    await mount(element);
    element.openDetail(1);
    element.openDetail(3);
    await element.updateComplete;
    element.sortOptions = [{ field: 'n', label: 'N' }];
    element.sortDescriptors = [{ field: 'n', direction: 'desc' }];
    await element.updateComplete;
    const order = panels(element).map((p) => p.dataset.detailFor);
    expect(order).toEqual(['3', '1']);
    element.shadowRoot!.querySelector<HTMLButtonElement>('.close')!.click();
    await element.updateComplete;
    expect(panels(element).filter((p) => !p.hidden)).toHaveLength(1);
    element.detail = { ...element.detail, expanded: [2] };
    await element.updateComplete;
    element.closeDetail(2);
    expect(
      panels(element).some((p) => p.dataset.detailFor === '2' && !p.hidden),
    ).toBe(true);
  });
  it('DATA-A05-F17 preloads hidden panels when asked', async () => {
    const element = view();
    element.data = data;
    element.detail = { template: () => html`<i>x</i>`, preload: true };
    await mount(element);
    expect(panels(element)).toHaveLength(3);
    expect(panels(element).every((p) => p.hidden)).toBe(true);
  });
});

describe('WarDataView DATA-A05-F20 group selection', () => {
  const data = [
    { id: 1, a: 'x', b: 'p' },
    { id: 2, a: 'x', b: 'q' },
    { id: 3, a: 'y', b: 'p' },
  ];
  const box = (element: WarDataView, at = 0) =>
    element.shadowRoot!.querySelectorAll<HTMLInputElement>(
      '[part="group-checkbox"]',
    )[at]!;
  it('DATA-A05-F20 shows tri-state headers that select and clear descendants', async () => {
    const element = view();
    const changes = vi.fn();
    element.addEventListener('war-selection-change', (e) =>
      changes((e as CustomEvent).detail),
    );
    element.data = data;
    element.groupBy = ['a', 'b'];
    element.groupOptions = { groupSelectable: true };
    await mount(element);
    box(element, 0).click();
    await element.updateComplete;
    expect(element.selectedKeys).toEqual([1, 2]);
    expect(changes).toHaveBeenLastCalledWith(
      expect.objectContaining({ groupScopes: [['x']] }),
    );
    expect(box(element, 0).checked).toBe(true);
    element.deselectGroup(['x', 'q']);
    await element.updateComplete;
    expect(box(element, 0).indeterminate).toBe(true);
    expect(box(element, 0).getAttribute('aria-checked')).toBe('mixed');
    expect(box(element, 1).checked).toBe(true);
    element.collapseGroup(['x']);
    await element.updateComplete;
    expect(element.selectedKeys).toEqual([1]);
    box(element, 0).click();
    await element.updateComplete;
    expect(element.selectedKeys).toEqual([1, 2]);
    box(element, 0).click();
    await element.updateComplete;
    expect(element.selectedKeys).toEqual([]);
  });
  it('DATA-A05-F20 reports selections hidden by the filter', async () => {
    const element = view();
    element.data = data;
    element.groupBy = 'a';
    element.groupOptions = { groupSelectable: true };
    await mount(element);
    element.selectGroup(['x']);
    element.filter = (item) => item.a === 'y';
    await element.updateComplete;
    expect(element.getSelection()).toMatchObject({
      ids: [1, 2],
      hiddenIds: [1, 2],
    });
    element.groupOptions = {
      groupSelectable: true,
      selectionRespectsFilter: true,
    };
    expect(element.getSelection()!.ids).toEqual([]);
    expect(element.getSelection()!.hiddenIds).toEqual([1, 2]);
  });
});

describe('WarDataView DATA-A05-F21 search-aware grouping', () => {
  const data = [
    { id: 1, a: 'x', n: 'apple' },
    { id: 2, a: 'y', n: 'banana' },
    { id: 3, a: 'z', n: 'apricot' },
  ];
  it('DATA-A05-F21 hides empty groups, auto-expands and restores on clear', async () => {
    const element = view();
    const summaries = vi.fn();
    element.addEventListener('war-search-result-summary', (e) =>
      summaries((e as CustomEvent).detail),
    );
    element.data = data;
    element.groupBy = 'a';
    element.searchable = true;
    element.groupOptions = { autoExpandOnSearch: true };
    await mount(element);
    element.collapseGroup(['x']);
    element.collapseGroup(['z']);
    await element.updateComplete;
    element.searchText = 'ap';
    await element.updateComplete;
    await element.updateComplete;
    expect(element.getGroups().map((g) => g.key)).toEqual(['x', 'z']);
    expect(element.collapsedGroups).toEqual([]);
    expect(summaries).toHaveBeenCalledWith({
      query: 'ap',
      matches: 2,
      groups: 2,
    });
    element.searchText = '';
    await element.updateComplete;
    await element.updateComplete;
    expect(element.collapsedGroups.sort()).toEqual(['x', 'z']);
    expect(element.getGroups()).toHaveLength(3);
  });
  it('DATA-A05-F21 keeps expansion when restoreExpansionOnClear is off', async () => {
    const element = view();
    element.data = data;
    element.groupBy = 'a';
    element.searchable = true;
    element.groupOptions = {
      autoExpandOnSearch: true,
      restoreExpansionOnClear: false,
    };
    await mount(element);
    element.collapseGroup(['x']);
    element.searchText = 'ap';
    await element.updateComplete;
    await element.updateComplete;
    element.searchText = '';
    await element.updateComplete;
    await element.updateComplete;
    expect(element.collapsedGroups).toEqual([]);
  });
});

describe('WarDataView DATA-A05-F22 export and view state', () => {
  const data = [
    { id: 1, a: 'x', b: 'p', v: 10, note: '=SUM(A1)' },
    { id: 2, a: 'x', b: 'q', v: 20, note: 'say "hi", ok' },
    { id: 3, a: 'y', b: 'p', v: 5, note: 'z' },
  ];
  it('DATA-A05-F22 exports CSV with levels, subtotals, escaping and formula protection', async () => {
    const element = view();
    element.data = data;
    element.groupBy = ['a'];
    element.groupOptions = {
      groupAggregates: [{ id: 'sum', field: 'v', fn: 'sum' }],
    };
    await mount(element);
    const csv = element.exportGroupedView({ format: 'csv', bom: true });
    const lines = csv.slice(1).split('\r\n');
    expect(csv.startsWith('﻿')).toBe(true);
    expect(lines[0]).toBe('level,type,label,count,sum,id,a,b,v,note');
    expect(lines[1]).toBe('0,group,x,2,30,,,,,');
    expect(lines[2]).toContain("'=SUM(A1)");
    expect(lines[3]).toContain('"say ""hi"", ok"');
    element.collapseGroup(['x']);
    await element.updateComplete;
    const folded = element.exportGroupedView({
      format: 'csv',
      includeCollapsed: false,
      indentGroups: true,
    });
    expect(
      folded.split('\r\n').filter((l) => l.includes(',item,')),
    ).toHaveLength(1);
    expect(folded).toContain('0,group,x,2,30');
  });
  it('DATA-A05-F22 exports nested JSON and omits aggregates when asked', async () => {
    const element = view();
    element.data = data;
    element.groupBy = ['a', 'b'];
    element.groupOptions = {
      groupAggregates: [{ id: 'sum', field: 'v', fn: 'sum' }],
    };
    await mount(element);
    const json = JSON.parse(element.exportGroupedView({ format: 'json' }));
    expect(json.groups[0].children[0].items[0].id).toBe(1);
    expect(json.groups[0].aggregates).toEqual({ sum: 30 });
    const bare = JSON.parse(
      element.exportGroupedView({ format: 'json', includeAggregates: false }),
    );
    expect(bare.groups[0].aggregates).toBeUndefined();
  });
  it('DATA-A05-F22 round-trips the view state onto a second instance', async () => {
    const first = view();
    first.data = data;
    first.groupBy = ['a', 'b'];
    first.searchable = true;
    await mount(first);
    first.collapseGroup(['x']);
    first.searchText = 'p';
    first.sortDescriptors = [{ field: 'v', direction: 'desc' }];
    await first.updateComplete;
    const state = first.getViewState()!;
    const second = view();
    const changes = vi.fn();
    second.addEventListener('war-view-state-change', (e) =>
      changes((e as CustomEvent).detail),
    );
    second.data = data;
    second.searchable = true;
    await mount(second);
    second.setViewState(JSON.parse(JSON.stringify(state)));
    await second.updateComplete;
    expect(second.getViewState()).toEqual(state);
    expect(second.getGroups()).toEqual(first.getGroups());
    expect(changes).toHaveBeenCalled();
  });
});
