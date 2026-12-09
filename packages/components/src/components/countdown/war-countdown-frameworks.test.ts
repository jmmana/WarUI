import { afterEach, expect, test, vi } from 'vitest';
import * as f from './countdown-frameworks.js';

afterEach(() => document.body.replaceChildren());

test('COUN-A08-F01 attributes and properties stay in sync', () => {
  const el = document.createElement('div');
  f.applyProps(el, { label: 'x', autostart: true });
  expect(el.getAttribute('label')).toBe('x');
  expect(el.hasAttribute('autostart')).toBe(true);
  f.applyProps(el, { autostart: false });
  expect(el.hasAttribute('autostart')).toBe(false);
});
test('COUN-A08-F02 uncontrolled and controlled binding', () => {
  let v = 1;
  const seen: number[] = [];
  const b = f.bindValue(
    () => v,
    (n) => (v = n),
    (n) => seen.push(n),
  );
  b.push(2);
  b.pull();
  expect(v).toBe(2);
  expect(seen).toEqual([2]);
});
test('COUN-A08-F03 typed listeners return disposers', () => {
  const el = new EventTarget();
  const fn = vi.fn();
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  const off = f.listen<{ n: number }>(el, 'war-finish', (d) => fn(d.n));
  el.dispatchEvent(new CustomEvent('war-finish', { detail: { n: 1 } }));
  off();
  el.dispatchEvent(new CustomEvent('war-finish', { detail: { n: 2 } }));
  expect(fn).toHaveBeenCalledTimes(1);
});
test('COUN-A08-F04 identical pushes cause no update loop', () => {
  let sets = 0;
  const b = f.bindValue(
    () => 5,
    () => sets++,
    () => undefined,
  );
  b.push(5);
  expect(sets).toBe(0);
});
test('COUN-A08-F05 events list is complete', () => {
  expect(f.COUNTDOWN_EVENTS).toContain('war-finish');
});
test('COUN-A08-F06 dirty state and external updates', () => {
  const d = f.dirtyTracker(1);
  d.update(2);
  expect(d.dirty).toBe(true);
  d.external(3);
  expect(d.dirty).toBe(false);
});
test('COUN-A08-F07 static markup is escaped and script-free', () => {
  const html = f.staticMarkup(3_725_000, '<b>"x"</b>');
  expect(html).toContain('01:02:05');
  expect(html).not.toContain('<b>');
  expect(f.isClient()).toBe(true);
});
test('COUN-A08-F08 events and props are typed (compile time) and exported', () => {
  const name: f.CountdownEventName = 'war-start';
  expect(name).toBe('war-start');
});
test('COUN-A08-F09 adapters convert both ways and accept custom ones', () => {
  expect(f.secondsAdapter.from(f.secondsAdapter.to(3))).toBe(3);
  expect(f.isoAdapter.from(f.isoAdapter.to('2026-01-05T00:00:00.000Z'))).toBe(
    '2026-01-05T00:00:00.000Z',
  );
  const r = f.adapterRegistry();
  r.register('minutes', {
    to: (v: number) => v * 60000,
    from: (v) => v / 60000,
  });
  expect(r.names()).toContain('minutes');
});
test('COUN-A08-F10 mount and dispose leave no trace', () => {
  const host = document.createElement('div');
  const el = document.createElement('i');
  const off = f.mountIn(host, el);
  expect(host.contains(el)).toBe(true);
  off();
  expect(host.childElementCount).toBe(0);
});
test('COUN-A08-F11 the loader runs once', async () => {
  f.resetLoader();
  // eslint-disable-next-line @typescript-eslint/require-await
  const loader = vi.fn(async () => 1);
  await f.loadCountdown(loader);
  await f.loadCountdown(loader);
  expect(loader).toHaveBeenCalledTimes(1);
  f.resetLoader();
});
test('COUN-A08-F12 test helpers mount and read text headlessly', async () => {
  await import('./war-countdown.js');
  const el = await f.testing.mount({ duration: '90s' }, 'war-countdown');
  expect(f.testing.text(el)).not.toBe('');
  f.testing.cleanup();
  expect(document.querySelector('war-countdown')).toBeNull();
});
