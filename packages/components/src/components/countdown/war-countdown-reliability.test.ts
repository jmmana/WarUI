import { afterEach, expect, test, vi } from 'vitest';
import * as r from './countdown-reliability.js';

afterEach(() => document.body.replaceChildren());

test('COUN-A09-F01 updates are batched', async () => {
  const fn = vi.fn();
  const go = r.batch(fn);
  go();
  go();
  go();
  await Promise.resolve();
  expect(fn).toHaveBeenCalledTimes(1);
});
test('COUN-A09-F02 large data is summarised', () => {
  const s = r.summarise(
    Array.from({ length: 1000 }, (_, i) => i),
    50,
  );
  expect(s.shown).toHaveLength(50);
  expect(s.hidden).toBe(950);
  expect(s.summary).toBe(true);
});
test('COUN-A09-F03 elements are reused between updates', () => {
  const host = document.createElement('div');
  const cache = new Map<string, HTMLElement>();
  const make = (): HTMLElement => document.createElement('i');
  expect(r.reconcile(host, ['a', 'b'], make, cache)).toBe(2);
  expect(r.reconcile(host, ['a', 'b', 'c'], make, cache)).toBe(1);
  expect(r.reconcile(host, ['a'], make, cache)).toBe(0);
  expect(host.childElementCount).toBe(1);
});
test('COUN-A09-F04 disposers leave nothing attached', () => {
  const d = r.disposables();
  const fn = vi.fn();
  d.add(fn);
  d.add(fn);
  d.dispose();
  expect(fn).toHaveBeenCalledTimes(2);
  expect(d.size).toBe(0);
});
test('COUN-A09-F05 one observer serves many instances', () => {
  const make = vi.fn(
    () =>
      ({
        observe: vi.fn(),
        unobserve: vi.fn(),
      }) as unknown as IntersectionObserver,
  );
  const s = r.sharedObserver(make);
  const off = s.observe(document.createElement('a'), () => undefined);
  s.observe(document.createElement('b'), () => undefined);
  expect(make).toHaveBeenCalledTimes(1);
  expect(s.count).toBe(2);
  off();
  expect(s.count).toBe(1);
});
test('COUN-A09-F06 failed lazy loads fall back', async () => {
  const states: string[] = [];
  const v = await r.loadFeature(
    () => Promise.reject(new Error('x')),
    'fallback',
    (s) => states.push(s),
  );
  expect(v).toBe('fallback');
  expect(states).toEqual(['loading', 'failed']);
});
test('COUN-A09-F07 a failure raises an event and retry works', () => {
  const host = new EventTarget();
  const errors = vi.fn();
  host.addEventListener('war-error', errors);
  let n = 0;
  const b = r.boundary(host, () => {
    if (n++ === 0) throw new Error('boom');
  });
  expect(b.run()).toBe(false);
  expect(b.failed).toBe(true);
  expect(b.retry()).toBe(true);
  expect(errors).toHaveBeenCalledTimes(1);
});
test('COUN-A09-F08 states: empty, loading, invalid, ready', () => {
  expect(r.valueState('')).toBe('empty');
  expect(r.valueState('x', true)).toBe('loading');
  expect(r.valueState('not a date')).toBe('invalid');
  expect(r.valueState(5)).toBe('ready');
});
test('COUN-A09-F09 detail adapts to width', () => {
  expect(r.detailForWidth(400)).toBe('d:h:m:s');
  expect(r.detailForWidth(100)).toBe('m:s');
});
test('COUN-A09-F10 stable selectors and complete snapshots', async () => {
  const { WarCountdown } = await import('./war-countdown.js');
  const el = new WarCountdown();
  el.duration = '90s';
  document.body.append(el);
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector(r.testSelector('value'))).not.toBeNull();
  expect(Object.keys(r.snapshot(el))).toContain('value');
});
test('COUN-A09-F11 a fake clock is deterministic', () => {
  const c = r.fakeClock(10);
  c.tick(5);
  expect(c.now()).toBe(15);
});
test('COUN-A09-F12 diagnostics are off unless enabled', () => {
  const off = r.diagnostics(false);
  off.record('x');
  expect(off.report()).toEqual({});
  const on = r.diagnostics(true);
  on.record('x');
  on.record('x');
  expect(on.report()).toEqual({ x: 2 });
  expect(r.REFERENCE_STATES).toContain('finished');
  expect(
    r.withinBudget(
      () => undefined,
      () => 0,
    ).ok,
  ).toBe(true);
});
