import { afterEach, expect, test, vi } from 'vitest';
import {
  CollapseFeed,
  FrameMeter,
  LazyFeature,
  classifyData,
  collapseReferenceStates,
  createFakeClock,
  formatDiagnostics,
  limitItems,
  observeResize,
  seededStates,
  sharedObserverCount,
} from './reliability.js';
import { exportState } from './export-state.js';
import { WarCollapse } from './war-collapse.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

async function mount(init: Partial<WarCollapse> = {}): Promise<WarCollapse> {
  const element = Object.assign(
    new WarCollapse(),
    { duration: 0, label: 'Details' },
    init,
  );
  element.textContent = 'Body';
  document.body.append(element);
  await element.updateComplete;
  return element;
}

test('COLL-A09-F01 batches updates into one render and reports the frame budget', async () => {
  // Deterministic clock: each performUpdate measures 1 ms, so the budget
  // check never depends on how busy the machine is.
  let tick = 0;
  vi.spyOn(performance, 'now').mockImplementation(() => (tick += 1));
  const element = await mount({ renderBudget: 50 });
  const before = element.perf.samples;
  for (let at = 0; at < 100; at += 1) element.label = `Label ${at}`;
  await element.updateComplete;
  expect(element.perf.samples - before).toBe(1);
  expect(element.perf.budget).toBe(50);
  expect(element.perf.withinBudget).toBe(true);
  element.renderBudget = Number.NaN;
  expect(element.perf.budget).toBe(16);
  const meter = new FrameMeter(10);
  [5, 6, 30].forEach((ms) => meter.record(ms));
  meter.record(Number.NaN);
  expect(meter.report()).toMatchObject({
    samples: 3,
    overBudget: 1,
    max: 30,
    withinBudget: false,
  });
});

test('COLL-A09-F02 limits large lists, marks summaries and handles empty or changing data', () => {
  const data = Array.from({ length: 10_000 }, (_, index) => index);
  const windowed = limitItems(data, {
    maxPoints: 50,
    method: 'windowing',
    start: 200,
  });
  expect(windowed).toMatchObject({
    shown: 50,
    hidden: 9950,
    summarized: false,
    total: 10_000,
  });
  expect(windowed.items[0]).toBe(200);
  const sampled = limitItems(data, { maxPoints: 10, method: 'sampling' });
  expect(sampled.items[0]).toBe(0);
  expect(sampled.items.at(-1)).toBe(9999);
  expect(sampled.summarized).toBe(true);
  const grouped = limitItems(data, { maxPoints: 100, method: 'aggregate' });
  expect(grouped.items.length).toBeLessThanOrEqual(100);
  const counted = grouped.items.reduce<number>(
    (sum, item) => sum + (typeof item === 'object' ? item.count : 0),
    0,
  );
  expect(counted).toBe(10_000);
  expect(grouped.accuracy).toMatch(/Summarised/);
  expect(limitItems(null)).toMatchObject({ total: 0, shown: 0, hidden: 0 });
  expect(limitItems([1, 2, 3], { maxPoints: Number.NaN }).shown).toBe(3);
  expect(
    limitItems([1, 2, 3], { maxPoints: -5, method: 'sampling' }).shown,
  ).toBe(1);
  expect(data).toHaveLength(10_000);
});

test('COLL-A09-F03 feed reuses elements, applies only changes, animates optionally and pauses', () => {
  const host = document.createElement('div');
  document.body.append(host);
  const feed = new CollapseFeed(host, { animate: false });
  const rows = [
    { id: 'a', label: 'A', content: 'one' },
    { id: 'b', label: 'B', content: 'two' },
  ];
  expect(feed.update(rows)).toMatchObject({ created: 2, removed: 0 });
  const first = host.firstElementChild;
  expect((first as WarCollapse).animation).toBe('none');
  expect(feed.update(rows)).toMatchObject({
    created: 0,
    updated: 0,
    unchanged: 2,
  });
  expect(feed.update([{ ...rows[0]!, label: 'A2' }, rows[1]!])).toMatchObject({
    updated: 1,
    unchanged: 1,
  });
  expect(host.firstElementChild).toBe(first);
  feed.pause();
  feed.update([{ id: 'c', label: 'C' }]);
  feed.update([{ id: 'd', label: 'D' }]);
  expect(host.childElementCount).toBe(2);
  expect(feed.resume()).toMatchObject({ created: 1, removed: 2 });
  expect(host.childElementCount).toBe(1);
  feed.animate = true;
  feed.update([{ id: 'd', label: 'D' }]);
  expect((host.firstElementChild as WarCollapse).animation).toBe('height');
  feed.update([
    { id: 'x', label: 'X' },
    { id: 'x', label: 'dup' },
    { id: 'a', label: 'A' },
  ]);
  expect(host.childElementCount).toBe(2);
  feed.destroy();
  expect(host.childElementCount).toBe(0);
});

test('COLL-A09-F04 releases listeners on removal and survives many mount cycles', async () => {
  const add = vi.spyOn(document, 'addEventListener');
  const remove = vi.spyOn(document, 'removeEventListener');
  const element = await mount();
  for (let cycle = 0; cycle < 300; cycle += 1) {
    element.remove();
    document.body.append(element);
  }
  await element.updateComplete;
  element.remove();
  expect(add.mock.calls.length).toBe(remove.mock.calls.length);
  document.body.append(element);
  await element.updateComplete;
  expect(await element.toggle(true)).toBe(true);
  element.destroy();
  element.destroy();
  expect(element.isConnected).toBe(false);
  expect(sharedObserverCount()).toBe(0);
});

test('COLL-A09-F05 shares one observer and creates heavy parts only when visible', async () => {
  const created: unknown[] = [];
  class FakeObserver {
    constructor(
      public callback: (
        entries: {
          target: Element;
          isIntersecting?: boolean;
          contentRect?: { width: number; height: number };
        }[],
      ) => void,
    ) {
      created.push(this);
    }
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  }
  const view = window as unknown as Record<string, unknown>;
  const originals = [view.ResizeObserver, view.IntersectionObserver];
  view.ResizeObserver = FakeObserver;
  view.IntersectionObserver = FakeObserver;
  try {
    const items = await Promise.all(
      Array.from({ length: 50 }, () =>
        mount({ lazyParts: true, minSize: 100 }),
      ),
    );
    expect(created.length).toBeLessThanOrEqual(2);
    const first = items[0] as WarCollapse;
    expect(first.shadowRoot?.querySelector('[part=content]')).toBeNull();
    const visibility = created.find(
      (item) => (item as FakeObserver) !== undefined,
    ) as FakeObserver;
    for (const observer of created as FakeObserver[])
      observer.callback(
        items.map((item) => ({
          target: item,
          isIntersecting: true,
          contentRect: { width: 50, height: 20 },
        })),
      );
    void visibility;
    await first.updateComplete;
    expect(first.getState().partsReady).toBe(true);
    expect(first.hasAttribute('compact')).toBe(true);
  } finally {
    [view.ResizeObserver, view.IntersectionObserver] = originals;
  }
});

test('COLL-A09-F05 hidden containers do no work and equal sizes are ignored', () => {
  const calls: unknown[] = [];
  let deliver: ((entries: unknown[]) => void) | undefined;
  class FakeResize {
    constructor(callback: (entries: unknown[]) => void) {
      deliver = callback;
    }
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  }
  const view = window as unknown as Record<string, unknown>;
  const original = view.ResizeObserver;
  view.ResizeObserver = FakeResize;
  try {
    const target = document.createElement('div');
    const stop = observeResize(target, (size) => calls.push(size));
    deliver?.([{ target, contentRect: { width: 10, height: 5 } }]);
    deliver?.([{ target, contentRect: { width: 10, height: 5 } }]);
    deliver?.([{ target, contentRect: { width: 20, height: 5 } }]);
    expect(calls).toHaveLength(2);
    stop();
  } finally {
    view.ResizeObserver = original;
  }
});

test('COLL-A09-F06 loads a rare feature on first use, shows its state and falls back on failure', async () => {
  const element = await mount();
  const states: string[] = [];
  element.addEventListener('war-feature-state', (event) =>
    states.push(event.detail.state),
  );
  expect(element.featureState).toBe('idle');
  const text = await element.exportState('csv');
  expect(text).toContain('"open"');
  expect(states).toEqual(['loading', 'ready']);
  expect(element.getAttribute('feature-state')).toBe('ready');
  await element.exportState();
  expect(states).toEqual(['loading', 'ready']);
  let calls = 0;
  const feature = new LazyFeature(() =>
    calls++ === 0
      ? Promise.reject(new Error('offline'))
      : Promise.resolve('ok'),
  );
  expect(await feature.load()).toBeUndefined();
  expect(feature.state).toBe('failed');
  expect(await feature.load()).toBe('ok');
  expect(exportState({ a: 'x"y' }, 'csv')).toBe('"a"\n"x""y"');
});

test('COLL-A09-F07 contains provider errors, raises an event, keeps the last good view and retries', async () => {
  let mode: 'ok' | 'fail' | 'bad' = 'fail';
  const element = await mount({
    contentProvider: () => {
      if (mode === 'fail') throw new Error('boom');
      return mode === 'bad' ? (42 as unknown as string) : 'Loaded content';
    },
  });
  const errors: string[] = [];
  element.addEventListener('war-collapse-error', (event) =>
    errors.push(event.detail.message),
  );
  await element.toggle(true);
  await vi.waitFor(() => expect(element.errorState).toBe('error'));
  expect(errors).toEqual(['boom']);
  expect(element.error?.message).toBe('boom');
  expect(element.querySelector('[data-war-error] button')).not.toBeNull();
  mode = 'ok';
  expect(await element.retry()).toBe(true);
  expect(element.errorState).toBe('none');
  expect(element.querySelector('[data-war-provided]')?.textContent).toBe(
    'Loaded content',
  );
  expect(element.querySelector('[data-war-error]')).toBeNull();
  mode = 'fail';
  expect(await element.retry()).toBe(false);
  expect(element.querySelector('[data-war-provided]')?.textContent).toBe(
    'Loaded content',
  );
  mode = 'bad';
  expect(await element.retry()).toBe(false);
  expect(errors).toHaveLength(3);
  const button = element.querySelector<HTMLButtonElement>(
    '[data-war-error] button',
  );
  mode = 'ok';
  button?.click();
  await vi.waitFor(() => expect(element.errorState).toBe('none'));
});

test('COLL-A09-F08 shows designed states and never throws on bad values', async () => {
  expect(classifyData(undefined).state).toBe('empty');
  expect(classifyData([]).state).toBe('empty');
  expect(classifyData([1], { loading: true }).state).toBe('loading');
  expect(classifyData([Number.NaN, -1, null, Infinity]).state).toBe('invalid');
  expect(classifyData([1, 2, Number.NaN])).toMatchObject({
    state: 'partial',
    invalid: 1,
  });
  expect(classifyData([0, 1e300]).state).toBe('ready');
  for (const state of ['empty', 'partial', 'invalid'])
    expect(classifyData(state === 'empty' ? [] : [Number.NaN]).next).not.toBe(
      '',
    );
  const element = await mount({ open: true, emptyText: 'Nothing here yet' });
  element.replaceChildren();
  await element.updateComplete;
  await vi.waitFor(() =>
    expect(
      element.shadowRoot?.querySelector('slot[name=empty]')?.textContent,
    ).toBe('Nothing here yet'),
  );
  element.invalid = true;
  await element.updateComplete;
  expect(
    element.shadowRoot?.querySelector('[part=invalid]')?.getAttribute('role'),
  ).toBe('alert');
  element.loading = true;
  await element.updateComplete;
  expect(element.shadowRoot?.querySelector('[role=status]')).not.toBeNull();
});

test('COLL-A09-F09 adapts to the container width, ignores hidden containers and can be switched off', async () => {
  const deliveries: ((entries: unknown[]) => void)[] = [];
  class FakeResize {
    constructor(callback: (entries: unknown[]) => void) {
      deliveries.push(callback);
    }
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  }
  const view = window as unknown as Record<string, unknown>;
  const original = view.ResizeObserver;
  view.ResizeObserver = FakeResize;
  try {
    const element = await mount({ minSize: 300, subtitle: 'Sub' });
    const sizes: boolean[] = [];
    element.addEventListener('war-resize', (event) =>
      sizes.push(event.detail.compact),
    );
    const send = (width: number, height: number) =>
      deliveries.at(-1)?.([
        { target: element, contentRect: { width, height } },
      ]);
    send(200, 40);
    expect(element.hasAttribute('compact')).toBe(true);
    send(0, 0);
    expect(sizes).toEqual([true]);
    send(400, 40);
    expect(element.hasAttribute('compact')).toBe(false);
    const off = await mount({ resizeMode: 'off', minSize: 300 });
    expect(off.hasAttribute('compact')).toBe(false);
  } finally {
    view.ResizeObserver = original;
  }
});

test('COLL-A09-F10 test hooks add stable ids and an event log only when enabled', async () => {
  const plain = await mount();
  expect(plain.shadowRoot?.querySelector('[data-testid]')).toBeNull();
  await plain.toggle(true);
  expect(plain.eventLog).toEqual([]);
  const element = await mount({ testHooks: true });
  await element.toggle(true);
  expect(
    element.shadowRoot?.querySelector('[data-testid=collapse-trigger]'),
  ).not.toBeNull();
  expect(
    element.shadowRoot?.querySelector('[data-testid=collapse-panel]'),
  ).not.toBeNull();
  expect(element.eventLog.map((entry) => entry.name)).toEqual(
    expect.arrayContaining(['war-before-toggle', 'war-toggle']),
  );
  expect(element.getState()).toMatchObject({
    open: true,
    disabled: false,
    label: 'Details',
  });
  for (let at = 0; at < 80; at += 1) await element.toggle(at % 2 === 1);
  expect(element.eventLog.length).toBeLessThanOrEqual(50);
});

test('COLL-A09-F11 a fake clock drives delays and a fixed locale gives identical output', async () => {
  const clock = createFakeClock();
  const element = await mount({ clock, trigger: 'hover', enterDelay: 500 });
  element.dispatchEvent(
    new PointerEvent('pointerenter', { pointerType: 'mouse' }),
  );
  expect(element.open).not.toBe(true);
  expect(clock.pending()).toBeGreaterThan(0);
  clock.tick(499);
  expect(element.open).not.toBe(true);
  clock.tick(1);
  await element.updateComplete;
  expect(element.open).toBe(true);
  const results = [];
  for (const lang of ['en', 'ar', 'de']) {
    document.documentElement.lang = lang;
    const pinned = await mount({ fixedLocale: 'fr', amount: 1234.5 });
    results.push(pinned.getState().locale);
  }
  document.documentElement.lang = '';
  expect(new Set(results)).toEqual(new Set(['fr']));
  const timers = createFakeClock(10);
  const fired: number[] = [];
  const handle = timers.setTimeout(() => fired.push(timers.now()), 5);
  timers.setTimeout(() => fired.push(timers.now()), 20);
  timers.clearTimeout(handle);
  timers.tick(25);
  expect(fired).toEqual([30]);
});

test('COLL-A09-F12 lists reference states, replays seeds and keeps diagnostics local and off by default', async () => {
  expect(collapseReferenceStates.length).toBeGreaterThanOrEqual(6);
  expect(new Set(collapseReferenceStates.map((state) => state.id)).size).toBe(
    collapseReferenceStates.length,
  );
  expect(seededStates(42, 6)).toEqual(seededStates(42, 6));
  expect(seededStates(42, 6)).not.toEqual(seededStates(43, 6));
  const fetchSpy = vi.fn();
  vi.stubGlobal('fetch', fetchSpy);
  const off = await mount();
  expect(off.diagnostics()).toMatchObject({
    enabled: false,
    renders: 0,
    warnings: [],
  });
  expect(formatDiagnostics(off.diagnostics())).toBe('Diagnostics are off.');
  const on = await mount({ diagnose: true, renderBudget: 0.000001 });
  on.label = 'Changed';
  await on.updateComplete;
  const report = on.diagnostics();
  expect(report.enabled).toBe(true);
  expect(report.renders).toBeGreaterThan(0);
  expect(report.warnings.length).toBeGreaterThan(0);
  expect(formatDiagnostics(report)).toContain('renders:');
  expect(fetchSpy).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});
