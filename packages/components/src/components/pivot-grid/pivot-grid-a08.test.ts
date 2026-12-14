import { afterEach, expect, test, vi } from 'vitest';
import { make, q, qa, record, delay, until } from './pivot-grid-test-kit.js';
import type { WarPivotGrid } from './war-pivot-grid.js';
import {
  BUDGET_PROFILES,
  HeightIndex,
  LoadQueue,
  PERFORMANCE_BUDGETS,
  benchmarkDataset,
  compareResults,
  estimateSize,
  fromColumnar,
  sliced,
  summarizeRuns,
  toColumnar,
  validateBenchmarkResults,
  violates,
} from './pivot-perf.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

type Row = Record<string, unknown>;
const many = (n: number): Row[] =>
  Array.from({ length: n }, (_, i) => ({
    r: `r${String(i).padStart(3, '0')}`,
    c: `c${i % 3}`,
    v: i + 1,
  }));
const grid = (
  props: Record<string, unknown> = {},
  data: Row[] = many(200),
): Promise<WarPivotGrid> =>
  make(
    {
      rows: ['r'],
      columns: [],
      values: [{ field: 'v', id: 'v', aggregate: 'sum' }],
      rowVirtualization: true,
      viewportHeight: 280,
      rowHeight: 28,
      rowBuffer: 3,
      ...props,
    },
    data,
  );
const tick = async (el: WarPivotGrid) => {
  await el.updateComplete;
  await delay(0);
  await el.updateComplete;
};
const domRows = (el: WarPivotGrid) => qa(el, 'tbody tr[data-li]');
const scrollTo = async (el: WarPivotGrid, top: number, left = 0) => {
  const sc = q(el, '.scroller') as HTMLElement;
  sc.scrollTop = top;
  sc.scrollLeft = left;
  sc.dispatchEvent(new Event('scroll'));
  await tick(el);
};

test('PIVO-A08-F01 row virtualization keeps the DOM small and the scroll height exact', async () => {
  const el = await grid();
  expect(domRows(el).length).toBeLessThanOrEqual(Math.ceil(280 / 28) + 2 * 3);
  expect(el.getTotalScrollHeight()).toBe(201 * 28);
  expect(q(el, 'table')?.getAttribute('aria-rowcount')).toBe('202');
  const views = record(el, 'war-viewport-change');
  el.scrollToRow(100);
  await tick(el);
  const range = el.getRenderedRowRange();
  expect(range.first).toBeLessThanOrEqual(100);
  expect(range.last).toBeGreaterThanOrEqual(100);
  expect(domRows(el).length).toBe(range.last - range.first + 1);
  expect(views).toHaveLength(1);
  expect(Number(domRows(el)[0]?.dataset['li'])).toBe(range.first);
  expect(domRows(el).length).toBeLessThanOrEqual(16);
});

test('PIVO-A08-F02 column virtualization renders a window of columns with exact offsets', async () => {
  const data: Row[] = Array.from({ length: 40 }, (_, i) => ({
    r: 'a',
    g: `g${Math.floor(i / 10)}`,
    c: `c${String(i).padStart(2, '0')}`,
    v: 1,
  }));
  const el = await make(
    {
      rows: ['r'],
      columns: ['g', 'c'],
      values: [{ field: 'v', aggregate: 'sum' }],
      columnVirtualization: true,
      columnWidth: 100,
      viewportWidth: 300,
      columnBuffer: 2,
    },
    data,
  );
  const range = el.getRenderedColumnRange();
  expect(range.last - range.first + 1).toBeLessThanOrEqual(3 + 2 * 2);
  expect(
    qa(el, 'thead tr:last-child th[role="columnheader"]').length,
  ).toBeLessThan(40);
  expect(el.getColumnOffset(3)).toBe(300);
  el.scrollToColumn(20);
  await tick(el);
  const r2 = el.getRenderedColumnRange();
  expect(r2.first).toBeLessThanOrEqual(20);
  expect(r2.last).toBeGreaterThanOrEqual(20);
  const spans = qa(el, 'thead tr:first-child th[colspan]').map((t) =>
    Number(t.getAttribute('colspan')),
  );
  expect(spans.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(
    r2.last - r2.first + 1 + 1,
  );
  el.columnWidthCallback = (i) => (i % 2 ? 50 : 150);
  await el.updateComplete;
  expect([1, 5, 9].map((i) => el.getColumnOffset(i))).toEqual([150, 550, 950]);
});

test('PIVO-A08-F03 buffers: zero buffer, adaptive lead and runtime change', async () => {
  const el = await grid({ rowBuffer: 0 });
  expect(domRows(el)).toHaveLength(10);
  el.rowBuffer = 4;
  await el.updateComplete;
  expect(domRows(el)).toHaveLength(14);
  el.adaptiveBuffer = true;
  await scrollTo(el, 280);
  const lead = el.getRenderedRowRange();
  expect(lead.last - lead.first + 1).toBeGreaterThan(14);
  await delay(200);
  await el.updateComplete;
  const settled = el.getRenderedRowRange();
  expect(settled.last - settled.first + 1).toBeLessThanOrEqual(
    lead.last - lead.first + 1,
  );
  el.adaptiveBuffer = false;
  await scrollTo(el, 560);
  const sym = el.getRenderedRowRange();
  expect(sym.last - sym.first + 1).toBeLessThanOrEqual(18);
});

test('PIVO-A08-F04 measured, estimated and callback row heights', async () => {
  const el = await grid({ rowHeightMode: 'measured', estimatedRowHeight: 30 });
  expect(el.getTotalScrollHeight()).toBe(201 * 30);
  const spy = vi
    .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
    .mockReturnValue({
      height: 40,
      width: 100,
      top: 0,
      left: 0,
      right: 100,
      bottom: 40,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
  const batches = record(el, 'war-row-heights-measured');
  el.requestUpdate();
  await tick(el);
  await delay(5);
  expect(batches.length).toBe(1);
  expect(el.getTotalScrollHeight()).toBeGreaterThan(201 * 30);
  const calls = spy.mock.calls.length;
  el.requestUpdate();
  await tick(el);
  expect(spy.mock.calls.length).toBe(calls);
  el.resetRowHeights();
  await tick(el);
  expect(spy.mock.calls.length).toBeGreaterThan(calls);
  const cb = vi.fn(() => 50);
  const el2 = await grid({ rowHeightMode: 'callback', getRowHeight: cb });
  expect(el2.getTotalScrollHeight()).toBe(201 * 50);
  expect(cb).toHaveBeenCalled();
});

test('PIVO-A08-F05 frozen headers share the body window and keep scroll when toggled', async () => {
  const el = await grid({ freezeRowHeaders: true, freezeColumnHeaders: true });
  await scrollTo(el, 700);
  for (const tr of domRows(el)) {
    expect(tr.querySelector('th[role="rowheader"]')).not.toBeNull();
    expect(tr.querySelectorAll('td').length).toBeGreaterThan(0);
  }
  const before = el.getRenderedRowRange();
  for (let i = 0; i < 50; i++) await scrollTo(el, 700 + i * 28);
  const after = el.getRenderedRowRange();
  expect(after.first).toBeGreaterThan(before.first);
  const top = (q(el, '.scroller') as HTMLElement).scrollTop;
  el.freezeRowHeaders = false;
  await tick(el);
  expect((q(el, '.scroller') as HTMLElement).scrollTop).toBe(top);
});

test('PIVO-A08-F06 logical aria counts, focus retention, paging and Ctrl+End', async () => {
  const el = await grid({ selection: { mode: 'cell' } });
  expect(q(el, 'table')?.getAttribute('aria-rowcount')).toBe('202');
  const key = async (k: string, init: KeyboardEventInit = {}) => {
    (qa(el, 'tbody td')[0] as HTMLElement).dispatchEvent(
      new KeyboardEvent('keydown', {
        key: k,
        bubbles: true,
        composed: true,
        cancelable: true,
        ...init,
      }),
    );
    await tick(el);
  };
  el.focusCell(5, 0);
  await key('PageDown');
  expect(el.getActiveCell()?.row).toBe(15);
  await key('PageDown');
  expect(el.getActiveCell()?.row).toBe(25);
  const t0 = performance.now();
  await key('End', { ctrlKey: true });
  expect(performance.now() - t0).toBeLessThan(100);
  expect(el.getActiveCell()?.row).toBe(200);
  expect(
    qa(el, 'tbody tr[aria-rowindex]').at(-1)?.getAttribute('aria-rowindex'),
  ).toBe('202');
  await scrollTo(el, 0);
  expect(el.getActiveCell()?.row).toBe(200);
  el.labelledBy = 'heading';
  await el.updateComplete;
  expect(q(el, 'table')?.getAttribute('aria-labelledby')).toBe('heading');
});

const lazy = (props: Record<string, unknown> = {}) =>
  grid(
    {
      rowVirtualization: false,
      lazyBranches: true,
      childCountHint: () => 7,
      ...props,
    },
    many(3),
  );

test('PIVO-A08-F07 lazy branches load once, show hints and offer retry', async () => {
  const loads: string[][] = [];
  const el = await lazy({
    loadChildren: ({ path }: { path: string[] }) => {
      loads.push([...path]);
      return Promise.resolve([{ label: 'child', values: { v: 9 } }]);
    },
  });
  expect(q(el, '.branch .hint')?.textContent).toContain('7 children');
  const loaded = record(el, 'war-branch-load');
  await el.expandBranch(['r000']);
  await tick(el);
  await el.expandBranch(['r000']);
  expect(loads).toHaveLength(1);
  expect(loaded).toHaveLength(1);
  expect(q(el, '.branch-child')?.textContent).toContain('child');
  el.collapseBranch(['r000']);
  await el.updateComplete;
  expect(q(el, '.branch-child')).toBeNull();
  const bad = await lazy({
    loadChildren: () => Promise.reject(new Error('down')),
  });
  const errs = record(bad, 'war-branch-load-error');
  await bad.expandBranch(['r001']);
  await tick(bad);
  expect(errs).toHaveLength(1);
  const retry = q(bad, '[data-retry]') as HTMLButtonElement;
  expect(retry.tagName).toBe('BUTTON');
});

test('PIVO-A08-F08 cancellable, bounded and prioritised loads', async () => {
  let signal: AbortSignal | undefined;
  const el = await lazy({
    loadChildren: ({ signal: s }: { signal: AbortSignal }) => {
      signal = s;
      return new Promise((resolve) =>
        setTimeout(() => resolve([{ label: 'late', values: { v: 1 } }]), 20),
      );
    },
  });
  const cancelled = record(el, 'war-branch-load-cancel');
  const p = el.expandBranch(['r000']);
  expect(el.cancelBranchLoad(['r000'])).toBe(true);
  await p;
  await until(() => signal?.aborted === true);
  expect(signal?.aborted).toBe(true);
  expect(cancelled.length).toBe(1);
  expect(el.getBranch(['r000'])).toBeUndefined();
  const queue = new LoadQueue<string>(2);
  const order: string[] = [];
  const job = (k: string) =>
    queue.load(
      k,
      async () => (order.push(k), await delay(5), k),
      k === 'visible' ? 10 : 0,
    );
  const all = [job('a'), job('b'), job('c'), job('visible')];
  await Promise.all(all);
  expect(queue.peak).toBeLessThanOrEqual(2);
  expect(order.indexOf('visible')).toBeLessThan(order.indexOf('c'));
});

test('PIVO-A08-F09 aggregation cache: sort hits, filter misses, cache off', async () => {
  const el = await grid({ rowVirtualization: false }, many(30));
  const base = el.getCacheStats();
  el.setFieldSort('r', { order: 'desc' });
  await tick(el);
  const afterSort = el.getCacheStats();
  expect(afterSort.misses).toBe(base.misses);
  expect(afterSort.hits).toBeGreaterThan(base.hits);
  expect(afterSort.entries).toBeGreaterThan(0);
  expect(afterSort.approxBytes).toBeGreaterThan(0);
  const before = qa(el, 'tbody td').map((t) => t.textContent?.trim());
  el.clearAggregationCache();
  await tick(el);
  expect(qa(el, 'tbody td').map((t) => t.textContent?.trim())).toEqual(before);
  const off = await grid(
    { rowVirtualization: false, aggregationCache: false },
    many(30),
  );
  const m0 = off.getCacheStats().misses;
  off.setFieldSort('r', { order: 'desc' });
  await tick(off);
  expect(off.getCacheStats().misses).toBeGreaterThan(m0);
  expect(off.getCacheStats().hits).toBe(0);
});

test('PIVO-A08-F10 incremental updates equal a full recomputation and report invalidation', async () => {
  const data = many(20).map((r, i) => ({ ...r, id: i }));
  const el = await make(
    {
      rows: ['r'],
      columns: [],
      values: [{ field: 'v', aggregate: 'sum' }],
      recordKey: 'id',
    },
    data,
  );
  const ev = record(el, 'war-cache-invalidate');
  const res = el.applyChanges({ update: [{ ...data[3], v: 1000 }] });
  expect(res.applied).toBe(true);
  await tick(el);
  expect(ev).toHaveLength(1);
  expect(
    (ev[0]?.detail as { invalidated: number }).invalidated,
  ).toBeGreaterThan(0);
  expect((ev[0]?.detail as { invalidated: number }).invalidated).toBeLessThan(
    10,
  );
  const fresh = await make(
    { rows: ['r'], columns: [], values: [{ field: 'v', aggregate: 'sum' }] },
    data.map((r, i) => (i === 3 ? { ...r, v: 1000 } : r)),
  );
  const texts = (g: WarPivotGrid) =>
    qa(g, 'tbody td').map((t) => t.textContent?.trim());
  expect(texts(el)).toEqual(texts(fresh));
});

test('PIVO-A08-F11 batches: one recompute, nesting, events and rollback', async () => {
  const el = await grid({ rowVirtualization: false }, many(10));
  const computes = () => el.getEngine()?.getPerformanceReport()?.computes ?? 0;
  const committed = record(el, 'war-batch-committed');
  const before = computes();
  el.batchUpdate((g) => {
    g.rows = ['c'];
    g.values = [{ field: 'v', id: 'v', aggregate: 'max' }];
    g.rows = ['c', 'r'];
  });
  await tick(el);
  expect(committed).toHaveLength(1);
  expect(computes() - before).toBeLessThanOrEqual(1);
  el.beginUpdate();
  el.beginUpdate();
  el.endUpdate();
  await tick(el);
  expect(committed).toHaveLength(1);
  el.endUpdate();
  await tick(el);
  expect(committed).toHaveLength(2);
  const rowsBefore = el.rows;
  expect(() =>
    el.batchUpdate((g) => {
      g.rows = ['r'];
      throw new Error('stop');
    }),
  ).toThrow('stop');
  await tick(el);
  expect(el.rows).toEqual(rowsBefore);
});

test('PIVO-A08-F12 compute mode: worker results equal main results and fallback warns', async () => {
  const data = many(30);
  const main = await grid({ rowVirtualization: false }, data);
  const worker = await grid({ rowVirtualization: false }, data);
  const start = record(worker, 'war-compute-start');
  const statuses = record(worker, 'war-worker-status');
  worker.computeMode = 'worker';
  worker.worker = { enabled: true };
  worker.rows = ['r'];
  await tick(worker);
  await delay(20);
  await worker.updateComplete;
  expect(qa(worker, 'tbody td').map((t) => t.textContent)).toEqual(
    qa(main, 'tbody td').map((t) => t.textContent),
  );
  expect(
    statuses.some((e) => (e.detail as { state: string }).state === 'fallback'),
  ).toBe(true);
  expect(start.length).toBeGreaterThan(0);
});

test('PIVO-A08-F13 time sliced computation reports progress and can be cancelled', async () => {
  const progress: number[] = [];
  const res = await sliced(1000, () => {}, {
    sliceMs: 0.0001,
    onProgress: (p) => progress.push(p),
    yieldFn: () => Promise.resolve(),
  });
  expect(res.done).toBe(true);
  expect(progress[0]).toBe(0);
  expect(progress.at(-1)).toBe(1);
  expect([...progress].sort((a, b) => a - b)).toEqual(progress);
  const el = await grid(
    { rowVirtualization: false, timeSliceMs: 1 },
    many(400),
  );
  const events = record(el, 'war-compute-progress');
  const cancelled = record(el, 'war-compute-cancel');
  const before = qa(el, 'tbody td').map((t) => t.textContent);
  el.rows = ['c', 'r'];
  await delay(0);
  el.cancelCompute();
  await delay(50);
  await el.updateComplete;
  expect(cancelled.length + events.length).toBeGreaterThan(0);
  if (cancelled.length)
    expect(qa(el, 'tbody td').map((t) => t.textContent)).toEqual(before);
  const done = await grid(
    { rowVirtualization: false, timeSliceMs: 5 },
    many(50),
  );
  await delay(30);
  await done.updateComplete;
  expect(qa(done, 'tbody tr').length).toBeGreaterThan(10);
});

test('PIVO-A08-F14 columnar ingestion matches object input and decodes dictionaries', async () => {
  const objects = many(12);
  const { data, inconsistent } = toColumnar(objects);
  expect(inconsistent).toEqual([]);
  const mixed = toColumnar([{ a: 1 }, { a: 'x' }]);
  expect(mixed.inconsistent).toEqual(['a']);
  const a = await grid({ rowVirtualization: false }, objects);
  const b = await grid({ rowVirtualization: false }, []);
  const events = record(b, 'war-data-ingested');
  b.loadColumnar(data);
  await tick(b);
  expect(events).toHaveLength(1);
  expect(qa(b, 'tbody td').map((t) => t.textContent)).toEqual(
    qa(a, 'tbody td').map((t) => t.textContent),
  );
  const dict = fromColumnar({
    rowCount: 2,
    columns: { r: [1, 0], v: [5, 6] },
    dictionaries: { r: ['north', 'south'] },
  });
  expect(dict).toEqual([
    { r: 'south', v: 5 },
    { r: 'north', v: 6 },
  ]);
  expect(b.toColumnar().data.rowCount).toBe(12);
});

test('PIVO-A08-F15 size guards: estimates, warn and block modes', async () => {
  const records = Array.from({ length: 2000 }, (_, i) => ({
    a: `a${i % 20}`,
    b: `b${i % 10}`,
    v: 1,
  }));
  const est = estimateSize(records, ['a'], ['b']);
  expect(est.rowGroups).toBe(20);
  expect(est.columnLeaves).toBe(10);
  expect(est.cells).toBeLessThanOrEqual(200 * 2);
  const el = await make(
    {
      rows: ['a'],
      columns: ['b'],
      values: [{ field: 'v', aggregate: 'sum' }],
      maxPivotCells: 50,
      resultGuardMode: 'block',
    },
    records,
  );
  const exceeded = record(el, 'war-result-size-exceeded');
  const rowsBefore = qa(el, 'tbody tr').length;
  el.rows = ['a', 'b'];
  await tick(el);
  expect(exceeded.length).toBeGreaterThan(0);
  expect(
    (exceeded[0]?.detail as { limits: { maxPivotCells: number } }).limits
      .maxPivotCells,
  ).toBe(50);
  expect(qa(el, 'tbody tr').length).toBe(rowsBefore);
  expect(el.estimateResultSize().rowGroups).toBeGreaterThan(0);
});

test('PIVO-A08-F16 fast scrolling defers custom renderers, never plain text', async () => {
  const renderer = vi.fn(
    (c: { formattedValue: string }) => `<${c.formattedValue}>`,
  );
  const el = await grid({
    deferRenderOnFastScroll: true,
    fastScrollThreshold: 100,
    cellRenderer: renderer,
    placeholderRenderer: () => '...',
  });
  const idle = record(el, 'war-scroll-idle');
  renderer.mockClear();
  await scrollTo(el, 2000);
  await scrollTo(el, 6000);
  const shown = qa(el, 'tbody tr[data-li] td');
  expect(shown[0]?.textContent?.trim()).toBe('...');
  expect(shown.every((t) => t.textContent?.trim() !== '')).toBe(true);
  await delay(200);
  await el.updateComplete;
  expect(idle.length).toBe(1);
  expect(qa(el, 'tbody tr[data-li] td')[0]?.textContent?.trim()).toMatch(
    /^<\d+>$/,
  );
});

test('PIVO-A08-F17 memory budget evicts unpinned branches and reports', async () => {
  const el = await lazy({
    memoryBudgetMB: 0.0001,
    loadChildren: () =>
      Promise.resolve(
        Array.from({ length: 50 }, (_, i) => ({
          label: `c${i}`,
          values: { v: i },
        })),
      ),
  });
  await el.expandBranch(['r000']);
  await el.expandBranch(['r001']);
  el.collapseBranch(['r000']);
  el.collapseBranch(['r001']);
  el.pinBranch(['r001']);
  const ev = record(el, 'war-evict');
  expect(el.enforceMemoryBudget()).toBe(1);
  expect(el.getBranch(['r000'])).toBeUndefined();
  expect(el.getBranch(['r001'])).toBeDefined();
  expect((ev[0]?.detail as { count: number }).count).toBe(1);
  expect(el.getMemoryStats().pinned).toBe(1);
  await el.expandBranch(['r000']);
  expect(el.getBranch(['r000'])?.length).toBe(50);
});

test('PIVO-A08-F18 documented budgets, profiles and violation events', async () => {
  expect(PERFORMANCE_BUDGETS.map((b) => b.id)).toEqual(
    expect.arrayContaining(['ttfr', 'scroll-p95', 'expand']),
  );
  expect(BUDGET_PROFILES['mobile']?.['expand']).toBeGreaterThan(
    BUDGET_PROFILES['desktop']?.['expand'] ?? 0,
  );
  const b = PERFORMANCE_BUDGETS.find((x) => x.id === 'expand');
  expect(violates(b as never, 105)).toBe(false);
  expect(violates(b as never, 200)).toBe(true);
  const el = await grid(
    { rowVirtualization: false, budgetProfile: 'desktop' },
    many(5),
  );
  const ev = record(el, 'war-budget-violation');
  el.warn = () => {};
  expect(el.checkBudget('expand', 500)).toBe(true);
  expect(ev).toHaveLength(1);
  expect(el.checkBudget('expand', 10)).toBe(false);
});

test('PIVO-A08-F19 instrumentation: metrics schema, timeline, local export, off by default', async () => {
  const off = await grid({ rowVirtualization: true }, many(20));
  off.scrollToRow(5);
  await tick(off);
  expect(off.getPerfTimeline()).toHaveLength(0);
  const marks = vi.spyOn(performance, 'mark');
  const el = await grid({ perfInstrumentation: true }, many(60));
  const metrics = record(el, 'war-perf-metric');
  const fetchSpy = vi.fn();
  vi.stubGlobal('fetch', fetchSpy);
  el.scrollToRow(30);
  await tick(el);
  expect(metrics.length).toBeGreaterThan(0);
  expect(Object.keys(metrics[0]?.detail as object).sort()).toEqual([
    'cacheHits',
    'durationMs',
    'operation',
    'phase',
    'rowCount',
  ]);
  expect(
    marks.mock.calls.some((c) => String(c[0]).startsWith('warpivot:')),
  ).toBe(true);
  expect(
    (JSON.parse(el.exportPerfTimeline()) as { schema: string }).schema,
  ).toBe('warpivot-perf/1');
  expect(fetchSpy).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});

test('PIVO-A08-F20 benchmark harness: seeded data, flags and environment', async () => {
  const a = JSON.stringify(benchmarkDataset(42, 200));
  expect(JSON.stringify(benchmarkDataset(42, 200))).toBe(a);
  expect(JSON.stringify(benchmarkDataset(43, 200))).not.toBe(a);
  const el = await grid({ rowVirtualization: false }, many(10));
  const res = await el.runBenchmark(
    'sort',
    () => {
      el.setFieldSort('r', { order: 'asc' });
    },
    { seed: 42, iterations: 4, warmup: 1 },
  );
  expect(res.schema).toBe('warpivot-benchmark/1');
  expect(res.iterations).toBe(4);
  expect(res.environment).toHaveProperty('userAgent');
  expect(validateBenchmarkResults(res).ok).toBe(true);
  const noisy = summarizeRuns('x', 1, 0, [1, 10, 1, 10], 0.25);
  expect(noisy.flagged).toBe(true);
  expect(summarizeRuns('x', 1, 0, [10, 10, 10], 0.25).flagged).toBe(false);
});

test('PIVO-A08-F21 result validation and regression comparison', () => {
  const base = summarizeRuns('sort', 1, 0, [100, 100, 100]);
  const slower = summarizeRuns('sort', 1, 0, [125, 125, 125]);
  const same = summarizeRuns('sort', 1, 0, [102, 102, 102]);
  expect(compareResults(base, slower).regression).toBe(true);
  expect(compareResults(base, same).regression).toBe(false);
  expect(compareResults(base, slower, 0.5).regression).toBe(false);
  const bad = validateBenchmarkResults({ schema: 'nope', scenario: 3 });
  expect(bad.ok).toBe(false);
  expect(bad.errors.length).toBeGreaterThan(2);
  expect(validateBenchmarkResults(base).ok).toBe(true);
  expect(new HeightIndex(10, 20).total).toBe(200);
});
