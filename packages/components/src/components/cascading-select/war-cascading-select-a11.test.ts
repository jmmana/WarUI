import { afterEach, expect, test, vi } from 'vitest';
import {
  cascadingSelectAll,
  cascadingSelectClick,
  cascadingSelectMake as make,
  cascadingSelectOption,
  cascadingSelectPart,
} from './cascading-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

const big = Array.from({ length: 2000 }, (_, i) => ({
  value: i,
  label: `Row ${i}`,
  children: [{ value: `${i}-c`, label: `Child ${i}` }],
}));

test('CASC-A11-F01 renders only the visible columns and counts renders', async () => {
  const el = await make({ open: true }, big);
  expect(cascadingSelectAll(el, '.column')).toHaveLength(1);
  expect(el.renderStats.renders).toBeGreaterThan(0);
  const before = el.renderStats.renders;
  el.requestUpdate();
  el.requestUpdate();
  await el.updateComplete;
  expect(el.renderStats.renders - before).toBe(1);
});

test('CASC-A11-F02 virtualises long columns and keeps the total reachable', async () => {
  const el = await make({ open: true, virtualize: true, rowHeight: 36 }, big);
  const drawn = cascadingSelectAll(el, '.column .option').length;
  expect(drawn).toBeLessThan(100);
  expect(
    cascadingSelectAll(el, '.column .option')[0]!.getAttribute('aria-setsize'),
  ).toBe('2000');
  el.scrollToOption([1999]);
  expect(el.activeNode!.label).toBe('Row 1999');
});

test('CASC-A11-F03 builds a search index once and reports it', async () => {
  const el = await make({ open: true, showSearch: true }, big);
  expect(el.buildIndex()).toBe(4000);
  expect(el.indexStats.entries).toBe(4000);
  el.search('row 17');
  await el.updateComplete;
  expect(cascadingSelectAll(el, '.result').length).toBeGreaterThan(5);
});

test('CASC-A11-F04 builds nodes lazily and reports node stats', async () => {
  const loadData = vi.fn(() => Promise.resolve([{ value: 'x', label: 'X' }]));
  const el = await make({ open: true, loadData }, [
    { value: 'a', label: 'A', isLeaf: false },
  ]);
  expect(el.nodeStats()).toEqual({ built: 1, loaded: 0 });
  await cascadingSelectClick(el, 'A');
  await el.whenIdle();
  expect(el.nodeStats()).toEqual({ built: 2, loaded: 1 });
});

test('CASC-A11-F05 memoises path resolution and clears the cache', async () => {
  const el = await make({}, big);
  const node = el.tree.roots[5]!.children[0]!;
  expect(el.pathValues(node)).toEqual([5, '5-c']);
  expect(el.pathValues(node)).toBe(el.pathValues(node));
  expect(el.pathCacheSize).toBe(1);
  el.clearPathCache();
  expect(el.pathCacheSize).toBe(0);
});

test('CASC-A11-F06 disposes its data and reports memory', async () => {
  const el = await make({}, big);
  expect(el.memoryStats().nodes).toBe(4000);
  el.dispose();
  expect(el.memoryStats()).toEqual({ nodes: 0, cached: 0, controllers: 0 });
});

test('CASC-A11-F07 debounces requests, limits concurrency and cancels pending work', async () => {
  vi.useFakeTimers();
  const remoteSearch = vi.fn(() => Promise.resolve([]));
  const el = await make({
    open: true,
    showSearch: true,
    remoteSearch,
    searchDelay: 100,
  });
  el.search('a');
  el.search('ab');
  el.search('abc');
  vi.advanceTimersByTime(200);
  expect(remoteSearch).toHaveBeenCalledTimes(1);
  let running = 0;
  let peak = 0;
  const loadData = () => {
    running += 1;
    peak = Math.max(peak, running);
    return new Promise<unknown[]>((r) =>
      setTimeout(() => {
        running -= 1;
        r([]);
      }, 50),
    );
  };
  const many = await make(
    { open: true, loadData, maxConcurrent: 2 },
    ['a', 'b', 'c', 'd'].map((v) => ({
      value: v,
      label: v.toUpperCase(),
      isLeaf: false,
    })),
  );
  for (const l of ['A', 'B', 'C', 'D']) cascadingSelectOption(many, l)!.click();
  await vi.advanceTimersByTimeAsync(300);
  expect(peak).toBeLessThanOrEqual(2);
  many.cancelPending();
  expect(many.memoryStats().controllers).toBe(0);
});

test('CASC-A11-F08 searches in slices with progress and can be cancelled', async () => {
  const el = await make({}, big);
  const progress: number[] = [];
  const found = await el.searchAsync('child 1999', {
    onProgress: (done) => progress.push(done),
  });
  expect(found.map((n) => n.label)).toEqual(['Child 1999']);
  expect(progress.length).toBeGreaterThan(1);
  const run = el.searchAsync('row');
  el.cancel();
  expect(await run).toEqual([]);
});

test('CASC-A11-F09 loads optional modules and announces them', async () => {
  const el = await make({});
  const names: string[] = [];
  el.addEventListener('war-moduleloaded', (e) =>
    names.push((e as CustomEvent<{ name: string }>).detail.name),
  );
  await el.loadModule('search');
  expect(names).toEqual(['search']);
});

test('CASC-A11-F10 offers stable test hooks and deterministic waiting', async () => {
  const loadData = () => Promise.resolve([{ value: 'x', label: 'X' }]);
  const el = await make({ testMode: true, open: true, loadData }, [
    { value: 'a', label: 'A', isLeaf: false },
  ]);
  expect(
    cascadingSelectPart(el, '[data-testid="cascading-field"]'),
  ).toBeTruthy();
  expect(
    cascadingSelectPart(el, '[data-testid="cascading-option-a"]'),
  ).toBeTruthy();
  await el.expandTo(['a']);
  await el.whenIdle();
  expect(el.expandedPath.map((n) => n.value)).toEqual(['a']);
});

test('CASC-A11-F11 shows empty and error states with templates', async () => {
  const empty = await make(
    { open: true, emptyTemplate: () => 'Nothing yet' },
    [],
  );
  expect(cascadingSelectPart(empty, '.message')!.textContent?.trim()).toBe(
    'Nothing yet',
  );
  const failed = await make({
    open: true,
    error: new Error('x'),
    errorTemplate: () => 'Broken',
  });
  expect(
    cascadingSelectPart(failed, '[role="alert"]')!.textContent?.trim(),
  ).toBe('Broken');
});

test('CASC-A11-F12 exposes metrics and optional performance marks', async () => {
  const mark = vi.spyOn(performance, 'mark');
  const el = await make({ metricsMarks: true }, big);
  el.buildIndex();
  const metrics = el.getMetrics();
  expect(metrics.nodes).toBe(4000);
  expect(metrics.renders).toBeGreaterThan(0);
  expect(metrics.indexMs).toBeGreaterThanOrEqual(0);
  expect(mark).toHaveBeenCalledWith('war-cascading-render');
});
