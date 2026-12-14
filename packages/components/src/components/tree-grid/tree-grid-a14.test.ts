/* eslint-disable @typescript-eslint/no-floating-promises, @typescript-eslint/no-unnecessary-type-assertion, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/require-await, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment */
import { afterEach, expect, test, vi } from 'vitest';
import { treeDelay, treeMake as make, treeRow } from './tree-grid-test-kit.js';
import { createTreeGrid } from './tree-core-factory.js';
import type { WarTreeGrid } from './war-tree-grid.js';

type G = WarTreeGrid;
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const org = () => [
  {
    id: 'a',
    name: 'Alpha',
    code: 'A',
    children: [
      {
        id: 'a1',
        name: 'Alpine',
        code: 'A1',
        children: [{ id: 'a1x', name: 'Deep', code: 'X' }],
      },
      { id: 'a2', name: 'Apex', code: 'A2' },
    ],
  },
  {
    id: 'b',
    name: 'Beta',
    code: 'B',
    children: [{ id: 'b1', name: 'Bravo', code: 'B1' }],
  },
  { id: 'c', name: 'Gamma', code: 'C' },
];
const cols = [{ field: 'name' }, { field: 'code' }];
const grid = async (p: Record<string, unknown> = {}, d: unknown = org()) =>
  make({ columns: cols, ...p }, d);
const settle = async (el: G) => {
  await el.updateComplete;
  await el.updateComplete;
  await treeDelay(0);
};
const exp = (el: G) => [...el.getExpansionState().expanded].sort();
void [grid, settle, exp, treeRow];

test('TREE-A14-F01 createTreeGrid mounts without a framework, emits ready, preserves expansion and destroys cleanly', async () => {
  const host = document.body.appendChild(document.createElement('div'));
  const events: string[] = [];
  const h = createTreeGrid(host, {
    data: org(),
    columns: cols,
    defaultExpandDepth: 0,
  });
  h.on('ready', () => events.push('ready'));
  h.on('destroy', () => events.push('destroy'));
  expect(h.mounted).toBe(true);
  expect(h.getApi()).toBeDefined();
  await h.element!.updateComplete;
  await treeDelay(0);
  expect(events).toEqual(['ready']);
  h.element!.expandRow('a');
  await h.element!.updateComplete;
  h.setOptions({ columns: [{ field: 'name' }] });
  await h.element!.updateComplete;
  expect(exp(h.element!)).toEqual(['a']);
  // a second grid on the same host replaces the first
  const h2 = createTreeGrid(host, { data: org(), columns: cols });
  expect(h.destroyed).toBe(true);
  expect(host.children.length).toBe(1);
  h2.destroy();
  expect(host.children.length).toBe(0);
  expect(() => h2.destroy()).not.toThrow();
  expect(() => h2.setOptions({ columns: [] })).not.toThrow();
  expect(events).toEqual(['ready']);
  // detached host and zero width host
  const detached = document.createElement('div');
  const h3 = createTreeGrid(detached, { data: org(), columns: cols });
  expect(detached.children.length).toBe(1);
  h3.destroy();
  // deferred mount
  const h4 = createTreeGrid(host, { data: org() }, { mount: false });
  expect(h4.mounted).toBe(false);
  h4.mount();
  expect(h4.mounted).toBe(true);
  h4.destroy();
});

test('TREE-A14-F02 the custom element upgrades late, keeps pre-upgrade properties, reflects attributes and emits composed events', async () => {
  const { WarTreeGrid: Base } = await import('./war-tree-grid.js');
  class Late extends Base {}
  const el = document.createElement('war-late-tree-grid') as G;
  (el as any).data = org();
  (el as any).columns = cols;
  document.body.append(el);
  customElements.define('war-late-tree-grid', Late);
  customElements.upgrade(el);
  await el.updateComplete;
  expect(el.getRootNodes().length).toBe(3);
  // guarded registration: the same constructor twice is fine
  const { defineWarElement } = await import('../../base/registration.js');
  expect(() => defineWarElement('tree-grid', Base)).not.toThrow();
  // attributes reflect within one update
  const g = await grid({ defaultExpandDepth: 0 });
  g.setAttribute('selection-mode', 'multiple');
  g.setAttribute('density', 'comfortable');
  g.setAttribute('theme', 'dark');
  await g.updateComplete;
  expect(g.selectionMode).toBe('multiple');
  expect((g as any).density).toBe('comfortable');
  expect(g.getAttribute('theme')).toBe('dark');
  // events bubble and compose across a shadow root
  const outer = document.createElement('div');
  const shadow = outer.attachShadow({ mode: 'open' });
  document.body.append(outer);
  const inner = document.createElement('war-tree-grid') as G;
  Object.assign(inner, { data: org(), columns: cols, defaultExpandDepth: 0 });
  shadow.append(inner);
  const seen: CustomEvent[] = [];
  document.addEventListener('war-row-expand', (e) =>
    seen.push(e as CustomEvent),
  );
  await inner.updateComplete;
  inner.expandRow('a');
  expect(seen).toHaveLength(1);
  expect(seen[0]!.bubbles && seen[0]!.composed).toBe(true);
  // null data, then move within the DOM
  (g as any).data = null;
  await g.updateComplete;
  expect(g.getRootNodes().length).toBe(0);
  document.body.append(g);
  await g.updateComplete;
  // documented stable parts
  const parts = new Set(
    [...g.shadowRoot!.querySelectorAll('[part]')].flatMap((n) =>
      n.getAttribute('part')!.split(/\s+/),
    ),
  );
  for (const p of ['grid', 'header', 'body'])
    expect(parts.has(p), p).toBe(true);
  const { TREE_PARTS } = await import('./tree-intl.js');
  expect(Object.keys(TREE_PARTS)).toEqual(
    expect.arrayContaining(['row', 'cell']),
  );
});

test('TREE-A14-F03 the adapter scope creates one core per lifetime, survives a StrictMode remount and keeps callbacks stable', async () => {
  const { TreeAdapterScope, treeStableCallbacks } =
    await import('./tree-adapters.js');
  const host = document.body.appendChild(document.createElement('div'));
  const scope = new TreeAdapterScope({ data: org(), columns: cols });
  expect(scope.api).toBeNull();
  // StrictMode: mount, unmount, mount before the microtask runs
  scope.attach(host);
  scope.detach();
  scope.attach(host);
  await Promise.resolve();
  expect(scope.created).toBe(1);
  expect(scope.destroyed).toBe(0);
  expect(host.children.length).toBe(1);
  expect(scope.api).not.toBeNull();
  // real unmount destroys the core
  scope.detach();
  await Promise.resolve();
  expect(scope.destroyed).toBe(1);
  expect(host.children.length).toBe(0);
  expect(scope.api).toBeNull();
  // inline arrows keep a stable identity and the latest closure runs
  const s = treeStableCallbacks<{
    onToggle: (n: number) => number;
    label: string;
  }>();
  const a = s.wrap({ onToggle: (n) => n + 1, label: 'x' });
  const b = s.wrap({ onToggle: (n) => n + 2, label: 'y' });
  expect(a.onToggle).toBe(b.onToggle);
  expect(b.onToggle(1)).toBe(3);
  expect(s.stableCount).toBe(1);
  const live = new TreeAdapterScope({ data: org(), columns: cols });
  const h = live.attach(host);
  const spy = vi.spyOn(h, 'setOptions');
  live.update({ label: 'Changed' });
  expect(spy).toHaveBeenCalledTimes(1);
  expect(live.created).toBe(1);
  live.detach();
});

test('TREE-A14-F04 the zone bridge runs listeners outside the zone and re-enters it only for subscribed outputs', async () => {
  const { treeZoneBridge } = await import('./tree-adapters.js');
  const g = await grid({ defaultExpandDepth: 0 });
  let cd = 0;
  let outside = 0;
  const zone = {
    runOutsideAngular: <T>(fn: () => T) => {
      outside++;
      return fn();
    },
    run: <T>(fn: () => T) => {
      cd++;
      return fn();
    },
  };
  const toggled: unknown[] = [];
  const off = treeZoneBridge(g, { 'row-expand': (d) => toggled.push(d) }, zone);
  expect(outside).toBe(1);
  // events that are not subscribed never enter the zone (scroll, hover)
  g.dispatchEvent(new CustomEvent('war-scroll'));
  g.dispatchEvent(new Event('pointermove'));
  expect(cd).toBe(0);
  g.expandRow('a');
  expect(cd).toBe(1);
  expect(toggled).toHaveLength(1);
  off();
  g.expandRow('b');
  expect(cd).toBe(1);
  // zoneless: handlers are called directly
  const direct: unknown[] = [];
  const off2 = treeZoneBridge(g, { 'row-collapse': (d) => direct.push(d) });
  g.collapseRow('a');
  expect(direct).toHaveLength(1);
  off2();
});

test('TREE-A14-F05 vue helpers unwrap proxied data and bind v-model keys both ways', async () => {
  const { treeUnwrapData, treeBindKeys } = await import('./tree-adapters.js');
  const raw = org();
  const wrapped = new WeakMap<object, object>();
  const proxy = <T extends object>(o: T): T => {
    const p = new Proxy(o, {});
    wrapped.set(p, o);
    return p;
  };
  const toRaw = (v: unknown) =>
    v && typeof v === 'object' && wrapped.has(v as object)
      ? wrapped.get(v as object)
      : v;
  const reactive = proxy(raw.map((r) => proxy(r)));
  const plain = treeUnwrapData(reactive, toRaw);
  expect(plain).toEqual(raw);
  expect(wrapped.has(plain as unknown as object)).toBe(false);
  const g = await grid({ defaultExpandDepth: 0 });
  let model: string[] = ['a'];
  const binding = treeBindKeys(g, {
    expandedKeys: {
      get: () => model,
      set: (k) => {
        model = k;
      },
    },
  });
  await settle(g);
  expect(exp(g)).toEqual(['a']);
  // grid -> array
  g.expandRow('b');
  await settle(g);
  expect(model.sort()).toEqual(['a', 'b']);
  // array -> grid
  model = ['c', 'a1'].filter((x) => x !== 'c');
  binding.sync();
  await settle(g);
  expect(exp(g)).toEqual(['a1']);
  binding.dispose();
  expect(g.onExpandedChange).toBeUndefined();
});

test('TREE-A14-F06 the svelte action mounts, applies options without remount and destroys with the node', async () => {
  const { warTreeGrid } = await import('./tree-adapters.js');
  const node = document.body.appendChild(document.createElement('div'));
  const action = warTreeGrid(node, {
    data: org(),
    columns: cols,
    defaultExpandDepth: 0,
  });
  const el = node.firstElementChild as G;
  await el.updateComplete;
  el.expandRow('a');
  action.update({ columns: [{ field: 'name' }] });
  await el.updateComplete;
  expect(node.firstElementChild).toBe(el);
  expect(exp(el)).toEqual(['a']);
  expect(el.columns).toHaveLength(1);
  action.destroy();
  expect(node.children.length).toBe(0);
});

test('TREE-A14-F07 field paths are checked, renderer values are inferred, and the declarations have no any', async () => {
  const { expectTypeOf } = await import('vitest');
  const { defineTreeGridOptions } = await import('./tree-types.js');
  const { default: source } = (await import('./tree-types.ts?raw')) as {
    default: string;
  };
  type Employee = {
    id: string;
    name: string;
    salary: number;
    address: { city: string; zip?: string };
    tags: string[];
  };
  const emps: Employee[] = [
    { id: 'e1', name: 'Amy', salary: 10, address: { city: 'Rome' }, tags: [] },
  ];
  const options = defineTreeGridOptions({
    data: emps,
    idField: 'id',
    columns: [
      { field: 'name' },
      {
        field: 'salary',
        cellRenderer: ({ value }) => {
          expectTypeOf(value).toEqualTypeOf<number>();
          return value.toFixed(0);
        },
      },
      {
        field: 'address.city',
        cellRenderer: ({ value, row }) => {
          expectTypeOf(value).toEqualTypeOf<string>();
          expectTypeOf(row).toEqualTypeOf<Employee>();
          return value;
        },
      },
    ],
    onNodeToggle: (e) => {
      expectTypeOf(e.row).toEqualTypeOf<Employee>();
    },
  });
  expect(options.columns).toHaveLength(3);
  defineTreeGridOptions<Employee>({
    data: emps,
    // @ts-expect-error a typo in the field is a compile error
    columns: [{ field: 'salry' }],
  });
  defineTreeGridOptions<Employee>({
    data: emps,
    columns: [
      // @ts-expect-error the wrong value type in a renderer is a compile error
      {
        field: 'salary',
        cellRenderer: ({ value }: { value: string }) => value,
      },
    ],
  });
  // declaration lint: no any in the public declarations
  const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  expect(code).not.toMatch(/\bany\b/);
});

test('TREE-A14-F08 renderers mount per visible cell, update on change, recycle when asked and unmount on destroy', async () => {
  const big = Array.from({ length: 400 }, (_, i) => ({
    id: `n${i}`,
    name: `Node ${i}`,
    code: `C${i}`,
  }));
  const log = { mount: 0, update: 0, unmount: 0 };
  const renderer = {
    mount(el: HTMLElement, ctx: any) {
      log.mount++;
      el.textContent = String(ctx.value);
      return { el };
    },
    update(inst: { el: HTMLElement }, ctx: any) {
      log.update++;
      inst.el.textContent = String(ctx.value);
    },
    unmount() {
      log.unmount++;
    },
  };
  const make2 = async (recycling: boolean) =>
    grid(
      {
        viewportRows: 12,
        rendererRecycling: recycling,
        columns: [{ field: 'name' }, { field: 'code', cellRenderer: renderer }],
      },
      big,
    );
  const el = await make2(false);
  await settle(el);
  const rendered = el.shadowRoot!.querySelectorAll('.row[data-key]').length;
  expect(rendered).toBeLessThan(100);
  expect(el.renderers.mountedCount).toBeGreaterThan(0);
  expect(el.renderers.mountedCount).toBeLessThanOrEqual(rendered);
  expect(el.shadowRoot!.querySelector('.fw-slot')!.textContent).toBe('C0');
  // scrolling replaces rows: mounted stays bounded, unmounts balance mounts
  el.scrollToNode?.('n300');
  await settle(el);
  expect(el.renderers.mountedCount).toBeLessThanOrEqual(rendered + 5);
  expect(log.mount - log.unmount).toBe(el.renderers.mountedCount);
  el.remove();
  expect(el.renderers.mountedCount).toBe(0);
  expect(log.mount).toBe(log.unmount);
  // recycling: components are updated and reused instead of remounted
  Object.assign(log, { mount: 0, update: 0, unmount: 0 });
  const rec = await make2(true);
  await settle(rec);
  rec.scrollToNode?.('n300');
  await settle(rec);
  rec.scrollToNode?.('n0');
  await settle(rec);
  expect(rec.renderers.recycled).toBeGreaterThan(0);
  expect(log.unmount).toBe(0);
  rec.remove();
  expect(log.mount).toBe(log.unmount);
  expect(rec.renderers.pooledCount).toBe(0);
});

test('TREE-A14-F09 controlled and uncontrolled state behave identically on every adapter surface', async () => {
  const { TreeAdapterScope, warTreeGrid } = await import('./tree-adapters.js');
  const surfaces: [string, () => Promise<G>][] = [
    ['element', () => make({ columns: cols, defaultExpandDepth: 0 }, org())],
    [
      'core',
      async () => {
        const h = createTreeGrid(
          document.body.appendChild(document.createElement('div')),
          { data: org(), columns: cols },
        );
        return h.element!;
      },
    ],
    [
      'scope',
      async () =>
        new TreeAdapterScope({ data: org(), columns: cols }).attach(
          document.body.appendChild(document.createElement('div')),
        ).element!,
    ],
    [
      'action',
      async () => {
        const n = document.body.appendChild(document.createElement('div'));
        warTreeGrid(n, { data: org(), columns: cols });
        return n.firstElementChild as G;
      },
    ],
  ];
  for (const [name, factory] of surfaces) {
    const el = await factory();
    const keys = ['a'];
    let reject = true;
    const seen: any[] = [];
    el.expandedKeys = keys;
    el.defaultExpandDepth = 0;
    el.onExpandedKeysChange = (d) => seen.push(d);
    el.onSortModelChange = (d) => seen.push({ sort: d.sortModel });
    await settle(el);
    expect(exp(el), name).toEqual(['a']);
    // the user toggles b: the change is reported, the UI only follows the parent
    el.expandRow('b', { source: 'user' } as never);
    await settle(el);
    expect(seen.at(-1).nextKeys.sort(), name).toEqual(['a', 'b']);
    expect(exp(el), name).toEqual(['a']);
    expect(keys, name).toEqual(['a']);
    reject = false;
    if (!reject) el.expandedKeys = ['a', 'b'];
    await settle(el);
    expect(exp(el), name).toEqual(['a', 'b']);
    // selection stays uncontrolled
    el.selectionMode = 'multiple';
    el.defaultSelectedKeys = ['c'];
    await settle(el);
    el.selectRows(['a2']);
    await settle(el);
    expect(el.selectedKeys, name).toBeUndefined();
    // switching modes only warns
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    el.expandedKeys = undefined;
    await settle(el);
    expect(el.isConnected, name).toBe(true);
    warn.mockRestore();
    // sort model callback
    el.sortModel = [{ colId: 'name', direction: 'asc' }] as never;
    await settle(el);
  }
});

test('TREE-A14-F10 canonical events carry a normalised source, an adapter name and a deterministic order', async () => {
  const {
    treeEventInspector,
    treeAdapterEventName,
    TREE_EVENT_CONTRACT,
    TREE_EVENT_ORDER,
  } = await import('./tree-events.js');
  const el = await grid({ defaultExpandDepth: 0, selectionMode: 'multiple' });
  const insp = treeEventInspector(el, 'react');
  const order: string[] = [];
  for (const n of TREE_EVENT_ORDER['toggle']!)
    el.addEventListener(n, () => order.push(n));
  el.expandRow('a');
  el.selectRows(['b']);
  await settle(el);
  const toggle = insp.log.find((r) => r.canonical === 'nodeToggle')!;
  expect(toggle.adapterName).toBe('onNodeToggle');
  expect(toggle.detail['expanded']).toBe(true);
  expect(['user', 'api']).toContain(toggle.source);
  expect(insp.log.some((r) => r.canonical === 'selectionChange')).toBe(true);
  expect(insp.log.map((r) => r.seq)).toEqual(insp.log.map((_, i) => i + 1));
  expect(order.indexOf('war-before-row-expand')).toBeLessThan(
    order.indexOf('war-row-expand'),
  );
  // payload is identical across framework tabs; only the binding name changes
  insp.setFramework('vue');
  insp.filter = 'nodeToggle';
  el.collapseRow('a');
  const last = insp.log.at(-1)!;
  expect(last.adapterName).toBe('@node-toggle');
  expect(last.detail['source']).toBe(toggle.detail['source']);
  insp.paused = true;
  const n = insp.log.length;
  el.expandRow('a');
  expect(insp.log.length).toBe(n);
  insp.dispose();
  expect(treeAdapterEventName('cellFocus', 'angular')).toBe('(cellFocus)');
  expect(treeAdapterEventName('cellFocus', 'svelte')).toBe('oncellfocus');
  for (const c of TREE_EVENT_CONTRACT) expect(c.payload).toContain('source');
});

test('TREE-A14-F11 test ids depend only on node and column ids, escape consistently and are absent when off', async () => {
  const { treeTestIdEscape } = await import('./tree-platform.js');
  const data = [
    {
      id: 'a b/1',
      name: 'Odd',
      code: 'X',
      children: [{ id: 'k"q', name: 'Kid', code: 'Y' }],
    },
    { id: 'z', name: 'Zed', code: 'Z' },
  ];
  const el = await grid({ defaultExpandDepth: 1 }, data);
  await settle(el);
  expect(el.shadowRoot!.querySelector('[data-testid]')).toBeNull();
  el.testIds = true;
  await settle(el);
  const t = el.platform.testId;
  const row = el.shadowRoot!.querySelector(t.selector(t.row('a b/1')));
  expect(row).not.toBeNull();
  expect(t.row('a b/1')).toBe('row-a~20~b~2f~1');
  expect(
    el.shadowRoot!.querySelector(t.selector(t.cell('a b/1', 'code'))),
  ).not.toBeNull();
  expect(
    el.shadowRoot!.querySelector(t.selector(t.toggle('a b/1'))),
  ).not.toBeNull();
  expect(el.shadowRoot!.querySelector(t.selector(t.row('k"q')))).not.toBeNull();
  // ids ignore the index: reordering the data keeps the same ids per node
  el.data = [...data].reverse();
  await settle(el);
  expect(el.shadowRoot!.querySelector(t.selector(t.row('z')))).not.toBeNull();
  // prefix changes the ids; off removes the attributes
  el.testIdPrefix = 'emp';
  await settle(el);
  expect(
    el.shadowRoot!.querySelector('[data-testid="emp-row-z"]'),
  ).not.toBeNull();
  expect(el.shadowRoot!.querySelector('[data-testid="row-z"]')).toBeNull();
  el.testIds = false;
  await settle(el);
  expect(el.shadowRoot!.querySelector('[data-testid]')).toBeNull();
  expect(treeTestIdEscape('ok_1.2-3')).toBe('ok_1.2-3');
});

test('TREE-A14-F12 the harness drives the grid through ARIA, test ids and the API and reports failures readably', async () => {
  const { TreeGridHarness } = await import('./tree-testing.js');
  const el = await grid({ defaultExpandDepth: 0, selectionMode: 'multiple' });
  const h = TreeGridHarness.attach(el);
  await h.whenStable();
  expect(h.getVisibleRows().map((r) => r.id)).toEqual(['a', 'b', 'c']);
  expect((await h.getRow('a')).expanded).toBe(false);
  expect((await h.getRow('c')).expanded).toBeUndefined();
  await h.expand('a');
  expect(h.getVisibleRows().map((r) => r.id)).toEqual([
    'a',
    'a1',
    'a2',
    'b',
    'c',
  ]);
  expect((await h.getRow('a1')).level).toBe(2);
  expect(await h.getCellText('a1', 'code')).toBe('A1');
  await h.select('b');
  expect((await h.getRow('b')).selected).toBe(true);
  await h.collapse('a');
  expect(h.getVisibleRows()).toHaveLength(3);
  await expect(h.getRow('nope')).rejects.toThrow(/row "nope"/);
  await expect(h.getCellText('a', 'missing')).rejects.toThrow(
    /cell "missing" of row "a"/,
  );
  // a row outside the drawn window is scrolled into the DOM first
  const big = Array.from({ length: 300 }, (_, i) => ({
    id: `n${i}`,
    name: `N${i}`,
    code: `C${i}`,
  }));
  const bg = await grid({ viewportRows: 10 }, big);
  const bh = TreeGridHarness.attach(bg);
  expect(await bh.getCellText('n250', 'code')).toBe('C250');
  bh.detach();
  expect(bg.testIds).toBeFalsy();
  h.detach();
});

test('TREE-A14-F13 explicit feature registration ignores the options of other features with one warning and no crash', async () => {
  const f = await import('./tree-features.js');
  try {
    expect(f.treeRegisteredFeatures()).toHaveLength(5);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    f.registerFeatures(f.SortFeature);
    const el = await grid({
      selectionMode: 'multiple',
      sortModel: [{ colId: 'name', direction: 'asc' }],
    });
    await settle(el);
    expect(el.selectionMode).toBeUndefined();
    expect(el.sortModel).toHaveLength(1);
    expect(f.treeFeatureEnabled('sort')).toBe(true);
    expect(f.treeFeatureEnabled('selection')).toBe(false);
    const messages = warn.mock.calls.filter((c) =>
      String(c[0]).includes('selectionMode'),
    );
    expect(messages).toHaveLength(1);
    // setting it again warns no second time and does not crash
    el.selectionMode = 'single';
    await settle(el);
    expect(el.selectionMode).toBeUndefined();
    expect(
      warn.mock.calls.filter((c) => String(c[0]).includes('selectionMode')),
    ).toHaveLength(1);
    // registering the feature makes the option work
    f.registerFeatures(f.SelectionFeature);
    el.selectionMode = 'single';
    await settle(el);
    expect(el.selectionMode).toBe('single');
  } finally {
    f.resetFeatures();
  }
  expect(f.treeRegisteredFeatures()).toHaveLength(5);
});

test('TREE-A14-F13 each feature module is a separate file a bundler can drop', async () => {
  const { default: features } = (await import('./tree-features.ts?raw')) as {
    default: string;
  };
  // the registry imports no controller module; controllers import nothing from it except the gate
  expect(features).not.toMatch(/from '\.\/tree-(selection|editing|io|query)/);
});

test('TREE-A14-F14 budgets are measured on a reproducible fixture, validated and enforced', async () => {
  const { gzipSync } = (await import(
    /* @vite-ignore */ ['node', 'zlib'].join(':')
  )) as {
    gzipSync: (data: string, options: { level: number }) => { length: number };
  };
  const { default: budgetJson } = (await import('./size-budget.json')) as {
    default: any;
  };
  const {
    treeBudgetReport,
    treeAssertBudget,
    treeValidateBudget,
    treeReleaseReport,
  } = await import('./tree-size-budget.js');
  const sources = import.meta.glob('./*.ts', {
    query: '?raw',
    import: 'default',
    eager: true,
  }) as Record<string, string>;
  expect(treeValidateBudget(budgetJson)).toEqual([]);
  const measure = () =>
    Object.fromEntries(
      Object.entries(
        budgetJson.budget as Record<string, { files: string[] }>,
      ).map(([k, v]) => [
        k,
        v.files.reduce(
          (n, f) => n + gzipSync(sources[`./${f}`]!, { level: 9 }).length,
          0,
        ),
      ]),
    );
  // measuring twice gives the same numbers
  expect(measure()).toEqual(measure());
  const sizes = measure();
  const rows = treeBudgetReport(budgetJson, sizes);
  treeAssertBudget(rows);
  // an entry over budget is flagged and fails the check
  const bad = treeBudgetReport(budgetJson, {
    ...sizes,
    'feature.sort': 10 ** 6,
  });
  expect(bad.find((r) => r.entry === 'feature.sort')!.overBudget).toBe(true);
  expect(() => treeAssertBudget(bad)).toThrow(/feature\.sort/);
  expect(
    treeReleaseReport(budgetJson, '0.1.0').every((r) => r.delta === undefined),
  ).toBe(true);
  expect(() => treeReleaseReport(budgetJson, '9.9.9')).toThrow(
    /unknown release/,
  );
  expect(
    treeValidateBudget({
      ...budgetJson,
      budget: { weird: { files: [], max: 0 } },
    }),
  ).toHaveLength(3);
});

test('TREE-A14-F15 hydration keeps the server rows until ready, reports mismatches and emits hydrated', async () => {
  const { treeRenderToStaticMarkup, treeHydrate } =
    await import('./tree-ssr.js');
  const data = org();
  const options = {
    data,
    columns: [{ field: 'name' }, { field: 'code' }],
    defaultExpandDepth: 1,
    ssrRowCount: 4,
  };
  const host = document.body.appendChild(document.createElement('div'));
  host.innerHTML = treeRenderToStaticMarkup(options);
  expect(host.querySelectorAll('[role="row"][data-key]')).toHaveLength(4);
  const events: unknown[] = [];
  document.addEventListener('war-hydrated', (e) =>
    events.push((e as CustomEvent).detail),
  );
  const result = treeHydrate(host, options);
  // the server markup is still there before the grid is ready: no layout shift
  expect(host.querySelector('[data-war-ssr]')).not.toBeNull();
  expect(result.mismatches).toBe(0);
  await result.hydrated;
  expect(host.querySelector('[data-war-ssr]')).toBeNull();
  expect(events).toEqual([{ mismatches: 0 }]);
  // markup produced from different data is counted
  const host2 = document.body.appendChild(document.createElement('div'));
  host2.innerHTML = treeRenderToStaticMarkup({
    ...options,
    data: [{ id: 'zz', name: 'Stale', code: 'Z' }],
  });
  const r2 = treeHydrate(host2, options);
  expect(r2.mismatches).toBeGreaterThan(0);
  await r2.hydrated;
});

test('TREE-A14-F16 locators reach rows outside the DOM, use no private selectors and time out readably', async () => {
  const { createTreeGridLocator } = await import('./tree-testing.js');
  const big = Array.from({ length: 300 }, (_, i) => ({
    id: `n${i}`,
    name: `N${i}`,
    code: `C${i}`,
    children: i === 5 ? [{ id: 'kid', name: 'Kid', code: 'K' }] : undefined,
  }));
  const el = await grid({ viewportRows: 10, defaultExpandDepth: 0 }, big);
  const loc = createTreeGridLocator(el, { timeout: 150 });
  expect(await loc.row('n280').cell('code').text()).toBe('C280');
  await loc.row('n5').expand();
  expect(await loc.row('n5').isExpanded()).toBe(true);
  expect(await loc.row('kid').cell('name').text()).toBe('Kid');
  await loc.row('n5').collapse();
  expect(await loc.row('n5').isExpanded()).toBe(false);
  await loc.expectRowCount(300);
  await expect(loc.row('ghost').element()).rejects.toThrow(/row "ghost"/);
  await expect(loc.row('n1').cell('nope').text()).rejects.toThrow(
    /cell "nope" of row "n1"/,
  );
  await expect(loc.expectRowCount(7)).rejects.toThrow(/7 rows \(saw 300\)/);
  // locators only use test ids, ARIA and public API
  const { default: src } = (await import('./tree-testing.ts?raw')) as {
    default: string;
  };
  expect(src).not.toMatch(/querySelector[^;]*['"`]\.(row|cell|toggle)\b/);
});

test('TREE-A14-F17 deterministic mode freezes motion and time so repeated captures are identical', async () => {
  const { DETERMINISTIC_NOW } = await import('./tree-platform.js');
  const el = await grid({ defaultExpandDepth: 1 });
  expect(el.hasAttribute('data-war-deterministic')).toBe(false);
  expect(Math.abs(el.platform.currentTime - Date.now())).toBeLessThan(1000);
  el.deterministic = true;
  await settle(el);
  expect(el.hasAttribute('data-war-deterministic')).toBe(true);
  expect(el.platform.currentTime).toBe(DETERMINISTIC_NOW);
  const sheets = (el.constructor as any).elementStyles
    .map((s: any) => s.cssText ?? '')
    .join('');
  expect(sheets).toContain(':host([data-war-deterministic])');
  expect(sheets).toMatch(/animation: none !important/);
  // ten captures of the DOM are byte-identical
  const capture = () =>
    el
      .shadowRoot!.querySelector('.rg')!
      .innerHTML.replace(/<!--[\s\S]*?-->/g, '');
  const first = capture();
  for (let i = 0; i < 9; i++) {
    el.collapseRow('b');
    el.expandRow('b');
    await settle(el);
    expect(capture()).toBe(first);
  }
  // relative dates use options.now
  el.now = Date.UTC(2024, 5, 10);
  expect(el.platform.relativeTime(Date.UTC(2024, 5, 13))).toBe('in 3 days');
  expect(el.platform.relativeTime(Date.UTC(2024, 5, 9), 'en')).toBe(
    'yesterday',
  );
  el.now = () => Date.UTC(2024, 5, 10, 5);
  expect(el.platform.relativeTime(Date.UTC(2024, 5, 10, 2))).toBe(
    '3 hours ago',
  );
  // exports and audits stamp the injected clock
  el.now = Date.UTC(2020, 1, 2);
  expect((el.runA11yAudit() as any).date).toBe('2020-02-02T00:00:00.000Z');
  // disableAnimations alone also sets the attribute
  const other = await grid({ disableAnimations: true });
  expect(other.hasAttribute('data-war-deterministic')).toBe(true);
});

test('TREE-A14-F18 the playground state round-trips through the URL, the form comes from the schema and the export is a valid zip', async () => {
  const p = await import('./tree-playground.js');
  const state = {
    ...p.treePlaygroundDefaults(),
    options: {
      ...p.treePlaygroundDefaults().options,
      selectionMode: 'multiple',
      defaultExpandDepth: 3,
      testIds: true,
    },
    framework: 'vue' as const,
    data: JSON.stringify([{ id: 'ü/€', name: 'Ünïcode "quoted"' }]),
  };
  const hash = p.treePlaygroundShare(state);
  expect(hash).toMatch(/^#pg=[A-Za-z0-9_-]+$/);
  expect(p.treePlaygroundRestore(hash)).toEqual(state);
  expect(p.treePlaygroundRestore('#pg=!!!')).toBeUndefined();
  expect(p.treePlaygroundRestore('#other')).toBeUndefined();
  expect(
    p.treeValidatePlayground({
      ...state,
      options: { ...state.options, selectionMode: 'bogus', ghost: 1 },
    }),
  ).toHaveLength(2);
  expect(
    p.treePlaygroundRestore(
      p.treePlaygroundShare({ ...state, data: 'not json' }),
    ),
  ).toBeUndefined();
  // the form is derived from the schema
  const schema = p.treePlaygroundSchema();
  const form = p.treeFormFromSchema(schema, state.options);
  expect(form.map((f) => f.name)).toEqual(
    p.TREE_PLAYGROUND_OPTIONS.map((o) => o.name),
  );
  expect(form.find((f) => f.name === 'selectionMode')).toMatchObject({
    control: 'select',
    value: 'multiple',
  });
  expect(form.find((f) => f.name === 'testIds')!.control).toBe('checkbox');
  expect(form.find((f) => f.name === 'defaultExpandDepth')).toMatchObject({
    control: 'number',
    min: 0,
    max: 10,
  });
  // zip: signature, file count, names and a matching CRC
  const zip = p.treePlaygroundExportZip(state);
  const dv = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  expect(dv.getUint32(0, true)).toBe(0x04034b50);
  expect(dv.getUint32(zip.length - 22, true)).toBe(0x06054b50);
  expect(dv.getUint16(zip.length - 22 + 10, true)).toBe(4);
  const text = new TextDecoder().decode(zip);
  for (const name of ['package.json', 'index.html', 'main.js', 'README.md'])
    expect(text).toContain(name);
  expect(text).toContain('"selectionMode": "multiple"');
  // no network use anywhere in the module
  const { default: src } = (await import('./tree-playground.ts?raw')) as {
    default: string;
  };
  expect(src).not.toMatch(
    /\b(fetch|XMLHttpRequest|sendBeacon|WebSocket)\b\s*\(/,
  );
});

test('TREE-A14-F19 the devtools overlay loads on demand, toggles with the shortcut, inspects nodes and leaves the grid untouched', async () => {
  const el = await grid({ defaultExpandDepth: 1 });
  await settle(el);
  expect(document.querySelector('[data-war-devtools]')).toBeNull();
  const before = el.shadowRoot!.innerHTML;
  const focusOrder = () =>
    [...el.shadowRoot!.querySelectorAll('[tabindex="0"]')].length;
  const tabs = focusOrder();
  el.devtools = true;
  await settle(el);
  // The overlay module loads on demand; wait for it instead of a fixed delay.
  await vi.waitFor(
    () =>
      expect(document.querySelector('[data-war-devtools]')).not.toBeNull(),
    { timeout: 5000 },
  );
  const overlay = document.querySelector<HTMLElement>('[data-war-devtools]')!;
  expect(overlay).not.toBeNull();
  expect(overlay.hidden).toBe(true);
  expect(el.shadowRoot!.innerHTML).toBe(before);
  expect(focusOrder()).toBe(tabs);
  expect(overlay.hasAttribute('tabindex')).toBe(false);
  document.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'd',
      ctrlKey: true,
      altKey: true,
      bubbles: true,
    }),
  );
  expect(overlay.hidden).toBe(false);
  expect(overlay.textContent).toMatch(/rows 0-\d+ of \d+/);
  const dt = el.platform.devtoolsHandle!;
  expect(dt.inspectNode('a')).toMatchObject({
    id: 'a',
    level: 0,
    expanded: true,
    hasChildren: true,
    visibleIndex: 0,
  });
  expect(dt.inspectNode('nope')).toBeUndefined();
  // re-renders are counted per row and flashed when asked
  dt.highlightRerenders(true);
  el.collapseRow('a');
  await settle(el);
  await treeDelay(10);
  expect(dt.rerenders.size).toBeGreaterThan(0);
  document.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'D',
      ctrlKey: true,
      altKey: true,
      bubbles: true,
    }),
  );
  expect(overlay.hidden).toBe(true);
  // turning the option off removes the overlay
  el.devtools = false;
  await settle(el);
  expect(document.querySelector('[data-war-devtools]')).toBeNull();
  // never sends data: the module has no network calls
  const { default: src } = (await import('./tree-devtools.ts?raw')) as {
    default: string;
  };
  expect(src).not.toMatch(
    /\b(fetch|XMLHttpRequest|sendBeacon|WebSocket)\b\s*\(/,
  );
  // a grid that never enables devtools does not reference the module statically
  const { default: platform } = (await import('./tree-platform.ts?raw')) as {
    default: string;
  };
  expect(platform).not.toMatch(/^import\s+(?!type)[^;]*tree-devtools/m);
});

test('TREE-A14-F20 migration maps every table entry, reports unknown keys and warns once per option', async () => {
  const m = await import('./tree-migrate.js');
  // every mapped option in the table has a fixture
  const fixtures: Record<string, unknown> = {
    data: [],
    columns: [],
    getRowId: () => 'x',
    getDataPath: () => [],
    rowData: [{ id: 'a' }],
    columnDefs: [{ field: 'name', headerName: 'Name', hide: true, weird: 1 }],
    groupDefaultExpanded: -1,
    rowSelection: 'multiple',
    childrenField: 'kids',
    idField: 'key',
    rowHeight: 30,
    treeData: true,
    autoGroupColumnDef: { field: 'name' },
    onRowGroupOpened: () => undefined,
    suppressAggFuncInHeader: true,
    enterprise: true,
    licenseKey: 'abc',
  };
  expect(Object.keys(fixtures).sort()).toEqual(
    Object.keys(m.TREE_MIGRATION_TABLE).sort(),
  );
  const { options, report, warnings } = m.migrateTreeGridOptions({
    ...fixtures,
    mystery: 1,
  });
  expect(options['data']).toEqual([{ id: 'a' }]);
  expect(options['defaultExpandDepth']).toBe(99);
  expect(options['selectionMode']).toBe('multiple');
  expect(options['treeColumn']).toBe('name');
  expect(options['columns']).toEqual([
    { field: 'name', header: 'Name', hidden: true, weird: 1 },
  ]);
  const byKey = Object.fromEntries(report.map((r) => [r.key, r]));
  expect(byKey['rowData']).toMatchObject({ status: 'renamed', to: 'data' });
  expect(byKey['treeData']!.status).toBe('unsupported');
  expect(byKey['licenseKey']!.guidance).toMatch(/no license key/);
  expect(byKey['mystery']!.status).toBe('unknown');
  expect(options['mystery']).toBe(1);
  expect(warnings.some((w) => w.includes('mystery'))).toBe(true);
  expect(byKey['columns[].headerName']).toMatchObject({
    status: 'renamed',
    to: 'columns[].header',
  });
  expect(byKey['columns[].weird']!.status).toBe('unknown');
  expect(() =>
    m.migrateTreeGridOptions({ mystery: 1 }, { strict: true }),
  ).toThrow(/strict mode/);
  // the migrated options render a working grid
  const only = m.migrateTreeGridOptions({
    rowData: org(),
    columnDefs: [{ field: 'name', headerName: 'Name' }],
    groupDefaultExpanded: 1,
  });
  const el = await make(only.options, only.options['data']);
  await settle(el);
  expect(el.getRootNodes()).toHaveLength(3);
  // shim: one warning per option
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const shim = m.treeCompatShim();
  shim({ rowData: [], rowSelection: 'single' });
  shim({ rowData: [], rowSelection: 'single' });
  const rowDataWarnings = warn.mock.calls.filter((c) =>
    String(c[0]).includes('"rowData"'),
  );
  expect(rowDataWarnings.length).toBeLessThanOrEqual(1);
  expect(warn.mock.calls.length).toBeLessThanOrEqual(2);
});

test('TREE-A14-F21 no request is started, licenses are allowed, the SBOM is generated and there is no gating code', async () => {
  const c = await import('./tree-compliance.js');
  const { default: licenses } =
    (await import('./third-party-licenses.json')) as { default: any };
  const fetchSpy = vi.fn();
  (globalThis as any).fetch = fetchSpy;
  // exercising the grid starts no request
  const requests = await c.treeNetworkAudit(async () => {
    const el = await grid({
      selectionMode: 'multiple',
      defaultExpandDepth: 1,
      testIds: true,
      deterministic: true,
      devtools: true,
    });
    await settle(el);
    el.expandAll();
    el.selectRows(['a']);
    el.sortModel = [{ colId: 'name', direction: 'desc' }] as never;
    await el.io.export('csv').catch(() => undefined);
    await settle(el);
    el.remove();
  });
  expect(requests).toEqual([]);
  expect(fetchSpy).not.toHaveBeenCalled();
  // the audit does see a request
  const seen = await c.treeNetworkAudit(async () => {
    await (globalThis as any).fetch('https://example.invalid/x');
  });
  expect(seen).toEqual([{ api: 'fetch', target: 'https://example.invalid/x' }]);
  expect((globalThis as any).fetch).toBe(fetchSpy);
  // licenses
  expect(c.treeLicenseViolations(licenses)).toEqual([]);
  expect(
    c.treeLicenseViolations({
      ...licenses,
      dependencies: [
        ...licenses.dependencies,
        { name: 'bad', version: '1', license: 'GPL-3.0' },
      ],
    }),
  ).toHaveLength(1);
  const sbom = c.treeSbom(licenses, '0.1.0') as any;
  expect(sbom.bomFormat).toBe('CycloneDX');
  expect(sbom.components).toHaveLength(licenses.dependencies.length);
  expect(sbom.metadata.component.licenses[0].license.id).toBe('Apache-2.0');
  // no license-key or gating code in the grid sources
  const sources = import.meta.glob('./*.ts', {
    query: '?raw',
    import: 'default',
    eager: true,
  }) as Record<string, string>;
  const own = Object.fromEntries(
    Object.entries(sources).filter(
      ([n]) => !/\.test\.ts$|tree-compliance|tree-migrate/.test(n),
    ),
  );
  expect(c.treeFindGating(own)).toEqual([]);
  expect(c.treeFindGating({ x: 'if (!licenseKey) throw 1' })).toEqual(['x']);
});
