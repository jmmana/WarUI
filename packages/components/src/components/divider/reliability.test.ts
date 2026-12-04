import { afterEach, expect, test, vi } from 'vitest';
import {
  DividerFeed,
  FrameMeter,
  LazyFeature,
  classifyItems,
  createFakeClock,
  dividerReferenceStates,
  formatDiagnostics,
  limitItems,
  observeResize,
  seededStates,
  sharedObserverCount,
} from './reliability.js';
import { exportState } from './export-state.js';
import { WarDivider } from './war-divider.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

/** A clock that advances by a fixed step on every reading, so measured durations never depend on the machine. */
function steppedClock(step: number) {
  const clock = createFakeClock();
  let time = 0;
  return { ...clock, now: () => (time += step) };
}

async function mount(init: Partial<WarDivider> = {}): Promise<WarDivider> {
  const element = Object.assign(new WarDivider(), { label: 'Section' }, init);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

class FakeObserver {
  static created: FakeObserver[] = [];
  constructor(
    public callback: (
      entries: {
        target: Element;
        isIntersecting?: boolean;
        contentRect?: { width: number; height: number };
      }[],
    ) => void,
  ) {
    FakeObserver.created.push(this);
  }
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

function withObservers<T>(run: () => Promise<T> | T): Promise<T> {
  const view = window as unknown as Record<string, unknown>;
  const originals = [view.ResizeObserver, view.IntersectionObserver];
  FakeObserver.created = [];
  view.ResizeObserver = FakeObserver;
  view.IntersectionObserver = FakeObserver;
  return Promise.resolve(run()).finally(() => {
    [view.ResizeObserver, view.IntersectionObserver] = originals;
  });
}

test('DIVI-A09-F01 batches updates into one render and reports the frame budget', async () => {
  const element = await mount({ clock: steppedClock(1), renderBudget: 50 });
  const before = element.perf.samples;
  for (let at = 0; at < 100; at += 1) element.label = `Label ${at}`;
  await element.updateComplete;
  expect(element.perf.samples - before).toBe(1);
  expect(element.perf.budget).toBe(50);
  expect(element.perf.withinBudget).toBe(true);
  element.renderBudget = Number.NaN;
  expect(element.perf.budget).toBe(16);
  const slow = await mount({ clock: steppedClock(40), renderBudget: 16 });
  expect(slow.perf.withinBudget).toBe(false);
  const meter = new FrameMeter(10);
  [5, 6, 30].forEach((ms) => meter.record(ms));
  meter.record(Number.NaN);
  expect(meter.report()).toMatchObject({ samples: 3, overBudget: 1, max: 30 });
  // The render path reads no layout: nothing is measured while rendering.
  const read = vi.spyOn(element, 'getBoundingClientRect');
  element.label = 'Again';
  await element.updateComplete;
  expect(read).not.toHaveBeenCalled();
});

test('DIVI-A09-F02 limits large lists, marks summaries and handles empty or changing data', async () => {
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
  });
  expect(windowed.items[0]).toBe(200);
  const sampled = limitItems(data, { maxPoints: 10, method: 'sampling' });
  expect(sampled.items[0]).toBe(0);
  expect(sampled.items.at(-1)).toBe(9999);
  expect(sampled.summarized).toBe(true);
  const grouped = limitItems(data, { maxPoints: 100, method: 'aggregate' });
  const counted = grouped.items.reduce<number>(
    (sum, item) => sum + (typeof item === 'object' ? item.count : 0),
    0,
  );
  expect(counted).toBe(10_000);
  expect(grouped.accuracy).toMatch(/Summarised/);
  expect(limitItems(null)).toMatchObject({ total: 0, shown: 0 });
  expect(limitItems([1, 2, 3], { maxPoints: Number.NaN }).shown).toBe(3);
  const element = await mount({
    items: Array.from({ length: 1000 }, (_, index) => `Part ${index}`),
    maxPoints: 5,
    sampling: 'aggregate',
  });
  expect(element.shadowRoot?.querySelectorAll('[part=item]')).toHaveLength(5);
  const summary = element.shadowRoot?.querySelector('[part=state]');
  expect(summary?.textContent).toMatch(/5 of 1000 shown/);
  expect(summary?.getAttribute('role')).toBe('status');
  element.items = [];
  await element.updateComplete;
  expect(element.limitInfo.hidden).toBe(0);
});

test('DIVI-A09-F03 feed reuses elements, applies only changes, animates optionally and pauses', async () => {
  const host = document.createElement('div');
  document.body.append(host);
  const feed = new DividerFeed(host, { animate: false });
  const rows = [
    { id: 'a', label: 'A' },
    { id: 'b', label: 'B' },
  ];
  expect(feed.update(rows)).toMatchObject({ created: 2, removed: 0 });
  const first = host.firstElementChild as WarDivider;
  expect(first.animateUpdates).toBe(false);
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
  feed.animate = true;
  feed.update([{ id: 'd', label: 'D' }]);
  expect((host.firstElementChild as WarDivider).animateUpdates).toBe(true);
  feed.destroy();
  expect(host.childElementCount).toBe(0);
  const element = await mount();
  element.pause();
  element.updateItems(['One']);
  element.updateItems(['Two']);
  expect(element.items).toBeUndefined();
  element.resume();
  expect(element.items).toEqual(['Two']);
  element.animateUpdates = false;
  await element.updateComplete;
  expect(element.hasAttribute('data-static')).toBe(true);
  expect(element.resolvedMotion).toBe('reduce');
});

test('DIVI-A09-F04 releases listeners on removal and survives many mount cycles', async () => {
  const add = vi.spyOn(document, 'addEventListener');
  const remove = vi.spyOn(document, 'removeEventListener');
  const clock = createFakeClock();
  const element = await mount({ clock });
  for (let cycle = 0; cycle < 300; cycle += 1) {
    element.remove();
    document.body.append(element);
  }
  await element.updateComplete;
  element.remove();
  expect(remove.mock.calls.length).toBeGreaterThanOrEqual(
    add.mock.calls.length,
  );
  expect(clock.pending()).toBe(0);
  document.body.append(element);
  await element.updateComplete;
  expect(element.isConnected).toBe(true);
  element.destroy();
  element.destroy();
  expect(element.isConnected).toBe(false);
  expect(sharedObserverCount()).toBe(0);
  const parent = document.createElement('div');
  document.body.append(parent);
  const focused = await mount({ collapsible: true });
  parent.append(focused);
  await focused.updateComplete;
  focused.shadowRoot
    ?.querySelector<HTMLButtonElement>('[part=toggle]')
    ?.focus();
  focused.destroy();
  expect(document.activeElement).toBe(parent);
});

test('DIVI-A09-F05 shares one observer and creates heavy parts only when visible', () =>
  withObservers(async () => {
    const items = await Promise.all(
      Array.from({ length: 50 }, () =>
        mount({ lazyParts: true, minSize: 100, items: ['A', 'B'] }),
      ),
    );
    expect(FakeObserver.created.length).toBeLessThanOrEqual(2);
    expect(sharedObserverCount()).toBeLessThanOrEqual(2);
    const first = items[0] as WarDivider;
    expect(first.shadowRoot?.querySelector('[part=item]')).toBeNull();
    expect(first.getAttribute('role')).toBe('separator');
    for (const observer of FakeObserver.created)
      observer.callback(
        items.map((item) => ({
          target: item,
          isIntersecting: true,
          contentRect: { width: 50, height: 20 },
        })),
      );
    await first.updateComplete;
    expect(first.getState().partsReady).toBe(true);
    expect(first.shadowRoot?.querySelectorAll('[part=item]')).toHaveLength(2);
    expect(first.hasAttribute('data-compact')).toBe(true);
  }));

test('DIVI-A09-F06 loads a rare feature on first use, shows its state and falls back on failure', async () => {
  const element = await mount();
  const states: string[] = [];
  element.addEventListener('war-divider-feature-state', (event) =>
    states.push((event as CustomEvent<{ state: string }>).detail.state),
  );
  expect(element.featureState).toBe('idle');
  const text = await element.exportState('csv');
  expect(text).toContain('"label"');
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
  const eager = await mount({ lazy: false });
  await vi.waitFor(() => expect(eager.featureState).toBe('ready'));
});

test('DIVI-A09-F07 contains errors, raises an event, keeps the last good view and retries', async () => {
  let mode: 'ok' | 'fail' | 'bad' = 'fail';
  const element = await mount();
  const errors: string[] = [];
  element.addEventListener('war-divider-error', (event) =>
    errors.push((event as CustomEvent<{ message: string }>).detail.message),
  );
  element.itemsProvider = () => {
    if (mode === 'fail') throw new Error('boom');
    return mode === 'bad' ? (42 as never) : ['One', 'Two'];
  };
  await element.updateComplete;
  await vi.waitFor(() => expect(element.errorState).toBe('error'));
  expect(errors).toEqual(['boom']);
  expect(element.error?.message).toBe('boom');
  expect(
    element.shadowRoot?.querySelector('[part=error]')?.getAttribute('role'),
  ).toBe('alert');
  mode = 'ok';
  expect(await element.retry()).toBe(true);
  expect(element.errorState).toBe('none');
  expect(element.shadowRoot?.querySelectorAll('[part=item]')).toHaveLength(2);
  mode = 'fail';
  expect(await element.retry()).toBe(false);
  expect(element.shadowRoot?.querySelectorAll('[part=item]')).toHaveLength(2);
  mode = 'bad';
  expect(await element.retry()).toBe(false);
  expect(errors).toHaveLength(3);
  mode = 'ok';
  element.shadowRoot?.querySelector<HTMLButtonElement>('[part=retry]')?.click();
  await vi.waitFor(() => expect(element.errorState).toBe('none'));
  let throwing = false;
  const formatted = await mount({
    items: ['A', 'B'],
    labelFormatter: (label) => {
      if (throwing) throw new Error('renderer');
      return label.toLowerCase();
    },
  });
  expect(formatted.shadowRoot?.querySelector('[part=label]')?.textContent).toBe(
    'a',
  );
  throwing = true;
  formatted.items = ['A', 'B', 'C'];
  await formatted.updateComplete;
  await vi.waitFor(() => expect(formatted.errorState).toBe('error'));
  expect(formatted.shadowRoot?.querySelector('[part=error]')).not.toBeNull();
  throwing = false;
  expect(await formatted.retry()).toBe(true);
});

test('DIVI-A09-F08 shows designed states and never throws on bad values', async () => {
  expect(classifyItems(undefined).state).toBe('empty');
  expect(classifyItems([]).state).toBe('empty');
  expect(classifyItems(['a'], { loading: true }).state).toBe('loading');
  expect(classifyItems([null, Number.NaN, -1] as unknown[]).state).toBe(
    'invalid',
  );
  expect(classifyItems(['a', null] as unknown[])).toMatchObject({
    state: 'partial',
    invalid: 1,
  });
  expect(classifyItems(['a', { label: 'b' }]).state).toBe('ready');
  for (const list of [[], [Number.NaN]])
    expect(classifyItems(list as unknown[]).next).not.toBe('');
  const element = await mount({ items: [], emptyContent: 'Nothing here yet' });
  const state = () => element.shadowRoot?.querySelector('[part=state]');
  expect(state()?.textContent).toContain('Nothing here yet');
  expect(state()?.getAttribute('role')).toBe('status');
  element.items = ['A', null, Number.NaN] as never;
  await element.updateComplete;
  expect(state()?.getAttribute('data-state-kind')).toBe('partial');
  expect(element.shadowRoot?.querySelectorAll('[part=item]')).toHaveLength(1);
  element.invalid = true;
  await element.updateComplete;
  expect(state()?.getAttribute('data-state-kind')).toBe('invalid');
  element.invalid = false;
  element.loading = true;
  await element.updateComplete;
  expect(state()?.getAttribute('data-state-kind')).toBe('loading');
});

test('DIVI-A09-F09 adapts to the container width, ignores hidden containers and can be switched off', () =>
  withObservers(async () => {
    const element = await mount({ minSize: 300 });
    const sizes: boolean[] = [];
    element.addEventListener('war-divider-size', (event) =>
      sizes.push((event as CustomEvent<{ compact: boolean }>).detail.compact),
    );
    const send = (width: number, height: number) =>
      FakeObserver.created
        .at(-1)
        ?.callback([{ target: element, contentRect: { width, height } }]);
    send(200, 40);
    expect(element.hasAttribute('data-compact')).toBe(true);
    send(200, 40);
    send(0, 0);
    expect(sizes).toEqual([true]);
    send(400, 40);
    expect(element.hasAttribute('data-compact')).toBe(false);
    const off = await mount({ resizeMode: 'off', minSize: 300 });
    expect(off.hasAttribute('data-compact')).toBe(false);
    const target = document.createElement('div');
    const calls: unknown[] = [];
    const stop = observeResize(target, (size) => calls.push(size));
    stop();
  }));

test('DIVI-A09-F10 test hooks add stable ids and an event log only when enabled', async () => {
  const plain = await mount({ collapsible: true });
  expect(plain.shadowRoot?.querySelector('[data-testid]')).toBeNull();
  plain.toggle();
  expect(plain.eventLog).toEqual([]);
  const element = await mount({ testHooks: true, collapsible: true });
  element.toggle();
  await element.updateComplete;
  for (const id of ['divider-toggle', 'divider-label', 'divider-line'])
    expect(
      element.shadowRoot?.querySelector(`[data-testid=${id}]`),
    ).not.toBeNull();
  expect(element.eventLog.map((entry) => entry.name)).toEqual(
    expect.arrayContaining(['war-divider-toggle', 'war-divider-interaction']),
  );
  expect(element.getState()).toMatchObject({
    label: 'Section',
    expanded: false,
    dataState: 'ready',
  });
  expect(
    element.shadowRoot
      ?.querySelector('[data-testid=divider-label]')
      ?.getAttribute('aria-label'),
  ).toBeNull();
  for (let at = 0; at < 80; at += 1) element.toggle();
  expect(element.eventLog.length).toBeLessThanOrEqual(50);
});

test('DIVI-A09-F11 a fake clock drives delays and a fixed locale gives identical output', async () => {
  const clock = createFakeClock();
  const element = await mount({ clock });
  element.announce('First');
  element.announce('Second');
  expect(clock.pending()).toBe(1);
  clock.tick(149);
  expect(clock.pending()).toBe(1);
  clock.tick(1);
  expect(clock.pending()).toBe(0);
  const results: string[] = [];
  for (const lang of ['en', 'ar', 'de']) {
    document.documentElement.lang = lang;
    const pinned = await mount({ fixedLocale: 'fr' });
    results.push(pinned.getState().locale as string);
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
  const reduced = await mount({ motion: 'reduce' });
  expect(reduced.resolvedMotion).toBe('reduce');
});

test('DIVI-A09-F12 lists reference states, replays seeds and keeps diagnostics local and off by default', async () => {
  expect(dividerReferenceStates.length).toBeGreaterThanOrEqual(6);
  expect(new Set(dividerReferenceStates.map((state) => state.id)).size).toBe(
    dividerReferenceStates.length,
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
  const on = await mount({
    diagnose: true,
    renderBudget: 1,
    clock: steppedClock(5),
  });
  on.label = 'Changed';
  await on.updateComplete;
  const report = on.diagnostics();
  expect(report.enabled).toBe(true);
  expect(report.renders).toBeGreaterThan(0);
  expect(report.warnings.length).toBeGreaterThan(0);
  expect(formatDiagnostics(report)).toContain('warning:');
  expect(fetchSpy).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});
