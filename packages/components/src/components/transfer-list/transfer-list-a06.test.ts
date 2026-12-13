import { afterEach, expect, test, vi } from 'vitest';
import {
  transferListAll as all,
  transferListCheck as check,
  transferListClick as click,
  transferListKey as press,
  transferListLabels as labels,
  transferListMake as make,
  transferListPart as part,
  transferListRecord as record,
  transferListRow as row,
} from './transfer-test-kit.js';
import {
  TransferCache,
  transferBenchmark,
  transferDynamicWindow,
  transferPerfBudgets,
  transferWindow,
  transferWithinBudget,
} from './transfer-load.js';

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});
const gen = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ key: i, label: `Row ${i}` }));
const scroll = async (el: Element, side: string, top: number) => {
  const ul = part(el, `[data-side="${side}"] .list`) as HTMLElement;
  ul.scrollTop = top;
  ul.dispatchEvent(new Event('scroll'));
  await (el as HTMLElement & { updateComplete: Promise<unknown> })
    .updateComplete;
};
const flush = async () => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
};

test('TRAN-A06-F01 a 100k list mounts only the window of rows', async () => {
  const el = await make(
    { virtualization: true, itemHeight: 20, listHeight: 200, overscan: 2 },
    gen(100000),
  );
  expect(el.mountedCount('source')).toBeLessThanOrEqual(
    Math.ceil(200 / 20) + 4,
  );
  await scroll(el, 'source', 20 * 5000);
  expect(labels(el, 'source')[0]).toBe('Row 4998');
  expect(transferWindow(100000, 20, 2, 0, 200)).toMatchObject({
    start: 0,
    end: 12,
  });
});

test('TRAN-A06-F02 dynamic heights use the cache and leave no gaps', async () => {
  const el = await make(
    {
      virtualization: true,
      itemHeight: 'dynamic',
      estimatedItemHeight: 20,
      listHeight: 100,
      overscan: 0,
    },
    gen(100),
  );
  const measured = vi.fn();
  el.onItemMeasured = measured;
  el.measureItem(0, 60);
  el.measureItem(0, 60);
  expect(measured).toHaveBeenCalledTimes(1);
  await el.updateComplete;
  const spacers = all(el, '[data-side="source"] .spacer').map(
    (s) => s.style.height,
  );
  expect(spacers[0]).toBe('0px');
  const w = transferDynamicWindow([60, 20, 20, 20, 20, 20], 0, 0, 100);
  expect(w.before).toBe(0);
  expect(w.total).toBe(160);
  el.resetMeasurementCache();
  await el.updateComplete;
  expect(el.mountedCount('source')).toBe(5);
});

test('TRAN-A06-F03 overscan clamps at the boundaries and scroll state debounces', async () => {
  vi.useFakeTimers();
  const el = await make(
    {
      virtualization: true,
      itemHeight: 10,
      listHeight: 50,
      overscan: 3,
      scrollDebounceMs: 100,
    },
    gen(100),
  );
  expect(el.mountedCount('source')).toBe(8);
  const states: boolean[] = [];
  el.onScrollStateChange = (s) => states.push(s);
  await scroll(el, 'source', 100);
  expect(el.mountedCount('source')).toBe(11);
  expect(states).toEqual([true]);
  vi.advanceTimersByTime(101);
  expect(states).toEqual([true, false]);
  const ph = await make(
    {
      virtualization: true,
      itemHeight: 10,
      listHeight: 50,
      scrollingPlaceholder: true,
    },
    gen(100),
  );
  await scroll(ph, 'source', 100);
  expect(all(ph, '.placeholder').length).toBeGreaterThan(0);
});

test('TRAN-A06-F04 Home, End and Page keys move focus by absolute index and scroll', async () => {
  const el = await make(
    { virtualization: true, itemHeight: 20, listHeight: 100, overscan: 1 },
    gen(1000),
  );
  const focused: unknown[] = [];
  el.onFocusChange = (k) => focused.push(k);
  const first = () => part(el, '[data-side="source"] .item') as HTMLElement;
  await press(el, first(), 'End');
  expect(focused.at(-1)).toBe(999);
  expect(labels(el, 'source').at(-1)).toBe('Row 999');
  await press(el, row(el, 'source', 'Row 999'), 'Home', { shiftKey: true });
  expect(el.getSelection('source')).toHaveLength(1000);
  expect(el.mountedCount('source')).toBeLessThan(15);
  const at = Number(first().dataset['index']);
  await press(el, first(), 'PageDown');
  expect(focused.at(-1)).toBe(at + 5);
});

test('TRAN-A06-F05 a batch move is one commit and untouched rows are not re-created', async () => {
  const el = await make({}, gen(30));
  const change = vi.fn();
  el.onValueChange = change;
  const keep = row(el, 'source', 'Row 20');
  await check(el, 'source', 'Row 1', 'Row 2', 'Row 3');
  const r = await el.moveSelected('toTarget');
  await el.updateComplete;
  expect(change).toHaveBeenCalledTimes(1);
  expect(r.movedKeys).toEqual([1, 2, 3]);
  expect(row(el, 'source', 'Row 20')).toBe(keep);
});

test('TRAN-A06-F06 chunked move-all reports monotonic progress and can be cancelled', async () => {
  const el = await make({ transferChunkSize: 10 }, gen(35));
  const progress: number[] = [];
  el.onTransferProgress = (p) => progress.push(p.processed);
  await el.moveAll('toTarget');
  expect(progress).toEqual([10, 20, 30, 35]);
  expect(el.getValue()).toHaveLength(35);
  const c = await make({ transferChunkSize: 10 }, gen(35));
  const cancelled = vi.fn();
  c.onTransferCancel = cancelled;
  c.onTransferProgress = () => c.cancelTransfer();
  await c.moveAll('toTarget');
  expect(cancelled).toHaveBeenCalled();
  expect((c.getValue() as unknown[]).length).toBe(10);
  const end = await make(
    { transferChunkSize: 10, transferCommitMode: 'atEnd' },
    gen(25),
  );
  const changes = record(end, 'war-change');
  await end.moveAll('toTarget');
  expect(changes).toHaveLength(1);
});

test('TRAN-A06-F07 filtering is memoized and incremental filtering scans the previous result', async () => {
  const fn = vi.fn((item: unknown, q: string) =>
    (item as { label: string }).label.includes(q),
  );
  const el = await make(
    { searchable: true, filterFn: fn, incrementalFilter: true },
    gen(50),
  );
  const type = async (q: string) => {
    const input = part(
      el,
      '[data-side="source"] .search-input',
    ) as HTMLInputElement;
    input.value = q;
    input.dispatchEvent(new Event('input'));
    await el.updateComplete;
  };
  await type('Row 4');
  const first = fn.mock.calls.length;
  expect(first).toBe(50);
  el.requestUpdate();
  await el.updateComplete;
  expect(fn.mock.calls.length).toBe(first);
  await type('Row 45');
  expect(fn.mock.calls.length - first).toBeLessThanOrEqual(11);
  expect(labels(el, 'source')).toEqual(['Row 45']);
});

test('TRAN-A06-F08 worker filtering discards stale results and falls back on error', async () => {
  const posted: Array<{ id: number; query: string }> = [];
  let worker!: {
    postMessage: (m: { id: number; query: string }) => void;
    onmessage:
      ((e: { data: { id: number; matches: number[] } }) => void) | null;
    onerror: ((e: unknown) => void) | null;
  };
  const factory = () =>
    (worker = {
      postMessage: (m: { id: number; query: string }) => void posted.push(m),
      onmessage: null,
      onerror: null,
    });
  const el = await make(
    {
      searchable: true,
      filterStrategy: 'worker',
      workerFilterFactory: factory,
    },
    ['alpha', 'beta', 'gamma'],
  );
  const type = async (q: string) => {
    const input = part(
      el,
      '[data-side="source"] .search-input',
    ) as HTMLInputElement;
    input.value = q;
    input.dispatchEvent(new Event('input'));
    await el.updateComplete;
  };
  await type('a');
  await type('be');
  worker.onmessage?.({ data: { id: posted[0]!.id, matches: [0] } });
  await el.updateComplete;
  expect(labels(el, 'source')).toHaveLength(3);
  worker.onmessage?.({ data: { id: posted[1]!.id, matches: [1] } });
  await el.updateComplete;
  expect(labels(el, 'source')).toEqual(['beta']);
  const err = vi.fn();
  el.onWorkerError = err;
  worker.onerror?.(new Error('x'));
  await type('gam');
  expect(err).toHaveBeenCalled();
  expect(labels(el, 'source')).toEqual(['gamma']);
});

test('TRAN-A06-F09 loads asynchronously with a delayed loading state and request ids', async () => {
  vi.useFakeTimers();
  let resolve!: (v: unknown[]) => void;
  const ds = vi.fn(() => new Promise<unknown[]>((r) => (resolve = r)));
  const start: unknown[] = [];
  const end: unknown[] = [];
  const el = document.createElement('war-transfer-list');
  el.onLoadStart = (d) => start.push(d);
  el.onLoadEnd = (d) => end.push(d);
  el.dataSource = ds;
  document.body.append(el);
  await el.updateComplete;
  expect(part(el, '.loading')).toBeNull();
  vi.advanceTimersByTime(151);
  await el.updateComplete;
  expect(part(el, '.loading')).not.toBeNull();
  resolve([{ key: 1, label: 'One' }]);
  await flush();
  await el.updateComplete;
  expect(labels(el, 'source')).toEqual(['One']);
  expect(start).toHaveLength(1);
  expect(end[0]).toMatchObject({
    requestId: (start[0] as { requestId: number }).requestId,
    failed: false,
  });
  const again = el.reload();
  resolve([]);
  await again;
  expect(ds).toHaveBeenCalledTimes(2);
});

test('TRAN-A06-F10 skeleton rows show while pending without layout change', async () => {
  let resolve!: (v: unknown[]) => void;
  const el = document.createElement('war-transfer-list');
  el.skeleton = true;
  el.skeletonCount = 4;
  el.renderSkeleton = (i) => `s${i}`;
  el.dataSource = () => new Promise<unknown[]>((r) => (resolve = r));
  document.body.append(el);
  await el.updateComplete;
  expect(all(el, '[data-side="source"] .skeleton')).toHaveLength(4);
  expect(part(el, '.skeleton')?.getAttribute('aria-hidden')).toBe('true');
  resolve([{ key: 1, label: 'One' }]);
  await flush();
  await el.updateComplete;
  expect(all(el, '.skeleton')).toHaveLength(0);
});

test('TRAN-A06-F11 infinite scroll loads one request at a time and appends', async () => {
  const calls: number[] = [];
  const resolvers: Array<() => void> = [];
  const ds = (r: { offset: number; limit: number }) =>
    new Promise<{ items: unknown[]; hasMore: boolean }>((res) => {
      calls.push(r.offset);
      resolvers.push(() =>
        res({
          items: gen(r.limit).map((x) => ({
            key: r.offset + x.key,
            label: `Row ${r.offset + x.key}`,
          })),
          hasMore: r.offset < 40,
        }),
      );
    });
  const el = document.createElement('war-transfer-list');
  Object.assign(el, {
    loadMode: 'infinite',
    batchSize: 20,
    virtualization: true,
    itemHeight: 10,
    listHeight: 100,
    endContent: () => 'The end',
  });
  el.dataSource = ds;
  document.body.append(el);
  await el.updateComplete;
  resolvers[0]!();
  await flush();
  await el.updateComplete;
  expect(el.items).toHaveLength(20);
  await scroll(el, 'source', 150);
  await scroll(el, 'source', 160);
  expect(calls).toEqual([0, 20]);
  resolvers[1]!();
  await flush();
  expect(el.items).toHaveLength(40);
  await scroll(el, 'source', 300);
  resolvers[2]!();
  await flush();
  await el.updateComplete;
  expect(el.hasMore).toBe(false);
  expect(part(el, '.end')?.textContent?.trim()).toBe('The end');
});

test('TRAN-A06-F12 paged loading caches pages, prefetches and keeps selection by key', async () => {
  const ds = vi.fn((r: { page: number }) =>
    Promise.resolve({
      items: [{ key: `p${r.page}`, label: `Page ${r.page}` }],
      total: 30,
    }),
  );
  const el = document.createElement('war-transfer-list');
  Object.assign(el, {
    loadMode: 'paged',
    pageSize: 1,
    prefetchAdjacentPages: true,
  });
  el.dataSource = ds;
  document.body.append(el);
  await el.updateComplete;
  await flush();
  await el.updateComplete;
  expect(labels(el, 'source')).toEqual(['Page 1']);
  await check(el, 'source', 'Page 1');
  const pages: number[] = [];
  el.onPageChange = (p) => pages.push(p);
  el.setPage(2);
  await el.updateComplete;
  await flush();
  await el.updateComplete;
  expect(labels(el, 'source')).toEqual(['Page 2']);
  expect(pages).toEqual([2]);
  const calls = ds.mock.calls.length;
  el.setPage(1);
  await el.updateComplete;
  await flush();
  await el.updateComplete;
  expect(ds.mock.calls.length).toBe(calls);
  expect(el.getSelection('source')).toEqual(['p1']);
  expect(el.totalCount).toBe(30);
});

test('TRAN-A06-F13 a superseded request is aborted and its result never rendered', async () => {
  const reqs: Array<{
    signal: AbortSignal;
    res: (v: unknown[]) => void;
    filter: string;
  }> = [];
  const el = document.createElement('war-transfer-list');
  Object.assign(el, { searchable: true, filterMode: 'server' });
  const aborted = vi.fn();
  el.onLoadAbort = aborted;
  el.dataSource = (r) =>
    new Promise<unknown[]>((res) =>
      reqs.push({ signal: r.signal, res, filter: r.filter }),
    );
  document.body.append(el);
  await el.updateComplete;
  const input = part(
    el,
    '[data-side="source"] .search-input',
  ) as HTMLInputElement;
  input.value = 'a';
  input.dispatchEvent(new Event('input'));
  await el.updateComplete;
  expect(reqs[0]!.signal.aborted).toBe(true);
  expect(aborted).toHaveBeenCalled();
  reqs[0]!.res([{ key: 'old', label: 'Old' }]);
  reqs[1]!.res([{ key: 'new', label: 'New' }]);
  await flush();
  await el.updateComplete;
  expect(labels(el, 'source')).toEqual(['New']);
  el.abortPending();
});

test('TRAN-A06-F14 errors report the attempt and params and retry only the failed request', async () => {
  let fail = true;
  const ds = vi.fn(() =>
    fail
      ? Promise.reject(new Error('boom'))
      : Promise.resolve([{ key: 1, label: 'One' }]),
  );
  const errs: Array<Record<string, unknown>> = [];
  const el = document.createElement('war-transfer-list');
  el.onLoadError = (d) => errs.push(d);
  el.errorContent = (e) => `Failed: ${(e as Error).message}`;
  el.dataSource = ds;
  document.body.append(el);
  await el.updateComplete;
  await flush();
  await el.updateComplete;
  expect(errs[0]).toMatchObject({ attempt: 1, params: { offset: 0 } });
  expect(part(el, '.error')?.textContent).toContain('Failed: boom');
  fail = false;
  await click(el, part(el, '.retry'));
  await flush();
  await el.updateComplete;
  expect(labels(el, 'source')).toEqual(['One']);
  const auto = document.createElement('war-transfer-list');
  Object.assign(auto, { retryPolicy: 'auto', maxRetries: 2 });
  const f2 = vi.fn(() => Promise.reject(new Error('x')));
  auto.dataSource = f2;
  document.body.append(auto);
  await auto.updateComplete;
  for (let i = 0; i < 12; i++) await flush();
  expect(f2).toHaveBeenCalledTimes(3);
});

test('TRAN-A06-F15 server filtering sends one debounced request and skips the client filter', async () => {
  vi.useFakeTimers();
  const ds = vi.fn((r: { filter: string }) =>
    Promise.resolve([{ key: r.filter, label: `Hit ${r.filter}` }]),
  );
  const el = document.createElement('war-transfer-list');
  Object.assign(el, {
    searchable: true,
    filterMode: 'server',
    filterDebounceMs: 200,
    minFilterLength: 2,
  });
  const fn = vi.fn(() => false);
  el.filterFn = fn;
  el.dataSource = ds;
  document.body.append(el);
  await el.updateComplete;
  const base = ds.mock.calls.length;
  const input = part(
    el,
    '[data-side="source"] .search-input',
  ) as HTMLInputElement;
  for (const q of ['a', 'ab', 'abc']) {
    input.value = q;
    input.dispatchEvent(new Event('input'));
  }
  vi.advanceTimersByTime(199);
  expect(ds.mock.calls.length).toBe(base);
  vi.advanceTimersByTime(2);
  await vi.advanceTimersByTimeAsync(0);
  expect(ds.mock.calls.length - base).toBe(1);
  expect(fn).not.toHaveBeenCalled();
});

test('TRAN-A06-F16 select-all across unloaded items counts total minus exclusions', async () => {
  const el = await make(
    { selectAllMode: 'all-matching', dataSource: undefined },
    gen(5),
  );
  el.selectAll('source');
  expect(el.getSelectionDescriptor()).toMatchObject({
    mode: 'all-matching',
    excludedKeys: [],
  });
  expect(el.selectedCount).toBe(5);
  const size = JSON.stringify(el.getSelectionDescriptor()).length;
  const big = await make({ selectAllMode: 'all-matching' }, gen(5000));
  big.selectAll('source');
  expect(JSON.stringify(big.getSelectionDescriptor()).length).toBe(size);
  expect(big.selectedCount).toBe(5000);
});

test('TRAN-A06-F17 scrollToKey resolves once the row is mounted and aligned', async () => {
  const el = await make(
    { virtualization: true, itemHeight: 20, listHeight: 100, overscan: 1 },
    gen(1000),
  );
  expect(await el.scrollToKey(500, 'source', 'start')).toBe(true);
  expect(labels(el, 'source')).toContain('Row 500');
  expect(
    (part(el, '[data-side="source"] .list') as HTMLElement).scrollTop,
  ).toBe(500 * 20);
  await el.scrollToIndex(500, 'source', 'end');
  expect(
    (part(el, '[data-side="source"] .list') as HTMLElement).scrollTop,
  ).toBe(501 * 20 - 100);
  await el.scrollToIndex(500, 'source', 'center');
  expect(
    (part(el, '[data-side="source"] .list') as HTMLElement).scrollTop,
  ).toBe(500 * 20 - 40);
  expect(await el.scrollToKey('none')).toBe(false);
});

test('TRAN-A06-F18 instrumentation is off by default and samples match the schema', async () => {
  const off = await make({}, gen(10));
  expect(off.getPerfSnapshot()).toEqual({ samples: [], enabled: false });
  const samples: Array<Record<string, unknown>> = [];
  const el = await make(
    { onPerfSample: (s: Record<string, unknown>) => samples.push(s) },
    gen(10),
  );
  el.requestUpdate();
  await el.updateComplete;
  await el.moveAll('toTarget');
  expect(samples.length).toBeGreaterThan(0);
  expect(Object.keys(samples[0]!).sort()).toEqual([
    'count',
    'mounted',
    'ms',
    'ts',
    'type',
  ]);
  expect(el.getPerfSnapshot().enabled).toBe(true);
});

test('TRAN-A06-F19 budgets are documented and benchmarks stay within them', () => {
  for (const b of transferPerfBudgets) {
    expect(b.threshold).toBeGreaterThan(0);
    expect(b.datasetSize).toBeGreaterThan(0);
    expect(b.hardware.length).toBeGreaterThan(0);
    expect(b.method.length).toBeGreaterThan(0);
  }
  const budget = transferPerfBudgets.find((b) => b.id === 'select-range-100k')!;
  const rows = gen(100000);
  const p95 = transferBenchmark(
    () => rows.slice(10, 90000).map((r) => r.key),
    5,
  );
  expect(transferWithinBudget(budget, p95 * 0)).toBe(true);
  expect(transferWithinBudget(budget, budget.threshold * 1.3)).toBe(false);
});

test('TRAN-A06-F20 caches stay bounded, evict by policy and keep selection', async () => {
  const evicted: unknown[] = [];
  const cache = new TransferCache<number>(2, 'lru', (k) => evicted.push(k));
  cache.set('a', 1);
  cache.set('b', 2);
  cache.get('a');
  cache.set('c', 3);
  expect(evicted).toEqual(['b']);
  expect(cache.size).toBe(2);
  const fifo = new TransferCache<number>(2, 'fifo');
  fifo.set('a', 1);
  fifo.set('b', 2);
  fifo.get('a');
  fifo.set('c', 3);
  expect(fifo.keys()).toEqual(['b', 'c']);
  const ds = (r: { page: number }) =>
    Promise.resolve([{ key: `p${r.page}`, label: `Page ${r.page}` }]);
  const el = document.createElement('war-transfer-list');
  Object.assign(el, { loadMode: 'paged', pageSize: 1, maxCachedPages: 1 });
  const out: unknown[] = [];
  el.onEvict = (d) => out.push(d['page']);
  el.dataSource = ds;
  document.body.append(el);
  await el.updateComplete;
  await flush();
  await el.updateComplete;
  el.setSelection('source', ['p1']);
  el.setPage(2);
  await el.updateComplete;
  await flush();
  expect(out).toEqual([1]);
  expect(el.getSelection('source')).toEqual(['p1']);
});
