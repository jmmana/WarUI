import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { add, part } from './backdrop-test-utils.js';
import {
  BACKDROP_REFERENCE_STATES,
  classifyBackdropData,
  createDiagnostics,
  createErrorBoundary,
  createBackdropFakeClock,
  createIncrementalUpdater,
  createRenderBudget,
  formatFixed,
  loadLazyFeature,
  observeShared,
  reduceLargeData,
  sharedObserverCount,
  watchContainer,
} from './backdrop-reliability.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

class FakeObserver {
  static all: FakeObserver[] = [];
  watched = new Set<Element>();
  disconnected = false;
  constructor(public cb: ResizeObserverCallback) {
    FakeObserver.all.push(this);
  }
  observe(el: Element): void {
    this.watched.add(el);
  }
  unobserve(el: Element): void {
    this.watched.delete(el);
  }
  disconnect(): void {
    this.disconnected = true;
  }
  fire(el: Element, width: number, height: number): void {
    this.cb(
      [{ target: el, contentRect: { width, height } } as ResizeObserverEntry],
      this,
    );
  }
}

test('BACKD-A09-F01 the render budget records timings and counts overruns', () => {
  let t = 0;
  const budget = createRenderBudget(8, () => t);
  budget.measure(() => {
    t += 3;
  });
  budget.measure(() => {
    t += 20;
  });
  expect(budget.perf()).toEqual({ last: 20, worst: 20, over: 1, budget: 8 });
});

test('BACKD-A09-F02 large lists are sampled or windowed and the hidden count is reported', () => {
  const data = Array.from({ length: 10000 }, (_, i) => i);
  const sampled = reduceLargeData(data, { maxPoints: 100 });
  expect(sampled.items).toHaveLength(100);
  expect(sampled.hidden).toBe(9900);
  const win = reduceLargeData(data, {
    maxPoints: 10,
    method: 'windowing',
    start: 50,
  });
  expect(win.items[0]).toBe(50);
  expect(reduceLargeData([1, 2], { maxPoints: 10 }).hidden).toBe(0);
});

test('BACKD-A09-F03 updates are incremental and can be paused', () => {
  const diffs: unknown[] = [];
  const u = createIncrementalUpdater((d) => diffs.push(d));
  u.update({ a: '1', b: '1' });
  const d = u.update({ a: '2', c: '1' });
  expect(d).toEqual({ added: ['c'], removed: ['b'], changed: ['a'] });
  u.pause();
  u.update({ a: '3' });
  expect(diffs).toHaveLength(2);
  u.resume();
  expect(diffs).toHaveLength(3);
});

test('BACKD-A09-F04 attaching and removing many times leaves no listeners behind', async () => {
  const added = vi.spyOn(document, 'addEventListener');
  const removed = vi.spyOn(document, 'removeEventListener');
  const el = await add();
  for (let i = 0; i < 200; i += 1) {
    el.remove();
    document.body.append(el);
  }
  el.destroy();
  const live = (spy: typeof added): number =>
    spy.mock.calls.filter((c) => c[0] === 'keydown').length;
  expect(live(added)).toBe(live(removed));
  expect(el.eventLog).toEqual([]);
});

test('BACKD-A09-F05 many instances share one observer', () => {
  FakeObserver.all = [];
  vi.stubGlobal('ResizeObserver', FakeObserver);
  const els = Array.from({ length: 100 }, () => document.createElement('div'));
  const offs = els.map((el) => observeShared(el, () => undefined));
  expect(FakeObserver.all).toHaveLength(1);
  expect(sharedObserverCount()).toBe(100);
  for (const off of offs) off();
  expect(sharedObserverCount()).toBe(0);
  expect(FakeObserver.all[0]!.disconnected).toBe(true);
});

test('BACKD-A09-F06 lazy features show a placeholder and fall back on failure', async () => {
  const log: string[] = [];
  const ok = await loadLazyFeature(() => Promise.resolve(7), {
    placeholder: () => log.push('wait'),
  });
  expect(ok).toBe(7);
  const bad = await loadLazyFeature(() => Promise.reject(new Error('x')), {
    fallback: () => log.push('fallback'),
  });
  expect(bad).toBeUndefined();
  expect(log).toEqual(['wait', 'fallback']);
});

test('BACKD-A09-F07 an error boundary keeps the last good value and retries', () => {
  let n = 0;
  const seen: unknown[] = [];
  const boundary = createErrorBoundary(
    () => {
      n += 1;
      if (n === 2) throw new Error('bad');
      return n;
    },
    (e) => seen.push(e),
  );
  expect(boundary.value()).toBe(1);
  boundary.retry();
  expect(boundary.errorState()).toBe(true);
  expect(boundary.value()).toBe(1);
  expect(seen).toHaveLength(1);
  boundary.retry();
  expect(boundary.errorState()).toBe(false);
  expect(boundary.value()).toBe(3);
});

test('BACKD-A09-F08 data states are classified and never throw', () => {
  expect(classifyBackdropData(undefined).state).toBe('empty');
  expect(classifyBackdropData([]).state).toBe('empty');
  expect(classifyBackdropData([1], true).state).toBe('loading');
  expect(classifyBackdropData([1, -2]).state).toBe('partial');
  expect(classifyBackdropData([-1, NaN]).state).toBe('invalid');
  expect(classifyBackdropData('x').hint).not.toBe('');
  expect(classifyBackdropData([1, 2]).state).toBe('ready');
});

test('BACKD-A09-F09 the container watcher redraws only on real size changes and skips hidden ones', () => {
  FakeObserver.all = [];
  vi.stubGlobal('ResizeObserver', FakeObserver);
  const el = document.createElement('div');
  const draws: string[] = [];
  const off = watchContainer(
    el,
    (s) => draws.push(`${s.width}:${s.detail}`),
    160,
  );
  const observer = FakeObserver.all.at(-1)!;
  observer.fire(el, 300, 100);
  observer.fire(el, 300, 100);
  observer.fire(el, 100, 100);
  observer.fire(el, 0, 0);
  expect(draws).toEqual(['300:full', '100:compact']);
  off();
});

test('BACKD-A09-F10 parts have stable test ids and the state snapshot and log are readable', async () => {
  const el = await add({ open: '' });
  await vi.advanceTimersByTimeAsync(300);
  expect(part(el, 'dim').getAttribute('data-testid')).toBe('war-backdrop-dim');
  expect(el.getState().state).toBe('open');
  expect(el.eventLog).toContain('shown:property');
});

test('BACKD-A09-F11 fake clocks and fixed locales give repeatable output', () => {
  const clock = createBackdropFakeClock(100);
  const hits: number[] = [];
  clock.setTimeout(() => hits.push(clock.now()), 50);
  clock.setTimeout(() => hits.push(clock.now()), 10);
  clock.advance(60);
  expect(hits).toEqual([110, 150]);
  expect(formatFixed(1234.567)).toBe('1,234.57');
  expect(formatFixed(1234.567, 'de-DE')).toBe('1.234,57');
});

test('BACKD-A09-F12 diagnostics are local, off in production and seeds replay', () => {
  const on = createDiagnostics(true);
  on.timing('render', 4);
  on.warn('slow');
  expect(on.report()).toEqual({ timings: [['render', 4]], warnings: ['slow'] });
  const off = createDiagnostics(true, true);
  off.warn('x');
  expect(off.report().warnings).toEqual([]);
  const a = on.replay(42);
  const b = on.replay(42);
  expect([a(), a()]).toEqual([b(), b()]);
  expect(BACKDROP_REFERENCE_STATES.map((s) => s.name)).toContain('modal');
});
