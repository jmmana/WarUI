// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from 'vitest';
import type { WarProgressBar } from './war-progress-bar.js';
import './war-progress-bar.js';

async function mount(props: Record<string, unknown> = {}) {
  const el = document.createElement('war-progress-bar') as WarProgressBar;
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
async function set(el: WarProgressBar, props: Record<string, unknown>) {
  Object.assign(el, props);
  await el.updateComplete;
}
const q = (el: WarProgressBar, s: string) =>
  el.shadowRoot?.querySelector<HTMLElement>(s);
const bar = (el: WarProgressBar) => q(el, '.track, .sr-only[part="track"]')!;
const aria = (el: WarProgressBar, name: string) =>
  bar(el).getAttribute(`aria-${name}`);
const text = (el: WarProgressBar) => el.shadowRoot?.textContent ?? '';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

test('PROG-A01-F04 never rounds to 100 early or 0 once started', async () => {
  const el = await mount({ value: 99.99 });
  expect(el.snapshot().percent).toBe(99);
  await set(el, { value: 0.01 });
  expect(el.snapshot().percent).toBe(1);
  await set(el, { value: 33.333, percentPrecision: 1, roundMode: 'round' });
  expect(aria(el, 'valuetext')).toBe('33.3%');
});

test('PROG-A01-F05 divides the track by weighted steps', async () => {
  const el = await mount({
    steps: [
      { value: 1, label: 'Cart' },
      { value: 3, label: 'Pay' },
    ],
    currentStep: 1,
  });
  expect(el.snapshot().percent).toBe(25);
  expect(aria(el, 'valuetext')).toBe('Step 1 of 2, Cart');
});

test('PROG-A01-F06 raises one completion event and can reset', async () => {
  vi.useFakeTimers();
  const el = await mount({ autoReset: 100 });
  const done = vi.fn();
  el.addEventListener('war-complete', done);
  await set(el, { value: 150 });
  await set(el, { value: 100 });
  expect(done).toHaveBeenCalledTimes(1);
  expect(el.dataset.state).toBe('complete');
  await vi.advanceTimersByTimeAsync(100);
  expect(el.value).toBe(0);
});

test('PROG-A01-F08 pauses, resumes and cancels', async () => {
  const el = await mount({ value: 30 });
  el.pause();
  await el.updateComplete;
  expect(el.dataset.state).toBe('paused');
  el.resume();
  el.cancel();
  await el.updateComplete;
  expect(aria(el, 'valuetext')).toBe('Cancelled');
  expect(aria(el, 'valuenow')).toBe('30');
});

test('PROG-A01-F09 moves from unknown to known', async () => {
  const el = await mount({ indeterminate: true });
  await set(el, { indeterminate: false, value: 20 });
  expect(aria(el, 'valuenow')).toBe('20');
  expect(q(el, '.fill')?.style.getPropertyValue('inline-size')).toBe('20%');
});

test('PROG-A01-F10 throttles visual updates and keeps the last', async () => {
  vi.useFakeTimers();
  const el = await mount({ throttle: 100 });
  await set(el, { value: 10 });
  await set(el, { value: 20 });
  await set(el, { value: 30 });
  expect(aria(el, 'valuenow')).toBe('10');
  await vi.advanceTimersByTimeAsync(100);
  expect(aria(el, 'valuenow')).toBe('30');
});

test('PROG-A01-F11 can refuse to go backwards', async () => {
  const el = await mount({ value: 50, monotonic: true });
  await set(el, { value: 20 });
  expect(aria(el, 'valuenow')).toBe('50');
  await set(el, { monotonic: false, value: 10 });
  expect(aria(el, 'valuenow')).toBe('10');
});

test('PROG-A01-F12 is controlled by methods', async () => {
  const el = await mount();
  expect(el.setValue(500)).toBe(100);
  el.reset();
  expect(el.increment(5)).toBe(5);
  el.fail('Disk full');
  await el.updateComplete;
  expect(text(el)).toContain('Disk full');
  el.complete();
  await el.updateComplete;
  expect(el.snapshot().state).toBe('complete');
});
