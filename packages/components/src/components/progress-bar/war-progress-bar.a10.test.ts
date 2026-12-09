// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from 'vitest';
import { WarProgressBar } from './war-progress-bar.js';
import { progressQueue } from './progress-sources.js';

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
const key = async (el: WarProgressBar, name: string, shiftKey = false) => {
  bar(el).dispatchEvent(
    new KeyboardEvent('keydown', { key: name, shiftKey, bubbles: true }),
  );
  await el.updateComplete;
};

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

test('PROG-A10-F01 works from plain markup', async () => {
  document.body.innerHTML =
    '<war-progress-bar value="30" steps="not json"></war-progress-bar>';
  const el = document.querySelector('war-progress-bar') as WarProgressBar;
  await el.updateComplete;
  expect(aria(el, 'valuenow')).toBe('30');
});

test('PROG-A10-F06 binds state both ways', async () => {
  const el = await mount({ interactive: true });
  const state = { value: 0 };
  el.addEventListener('war-seek', (event) => {
    state.value = (event as CustomEvent<{ value: number }>).detail.value;
  });
  await key(el, 'End');
  expect(state.value).toBe(100);
});

test('PROG-A10-F07 constructs without layout or global timers', () => {
  vi.useFakeTimers();
  const el = document.createElement('war-progress-bar') as WarProgressBar;
  expect(vi.getTimerCount()).toBe(0);
  expect(el.value).toBe(0);
});

test('PROG-A10-F08 has typed methods and events', async () => {
  const el = await mount();
  const states: unknown[] = [];
  el.addEventListener('war-state-change', (event) =>
    states.push((event as CustomEvent).detail),
  );
  el.fail();
  await el.updateComplete;
  expect(states).toEqual([{ state: 'error', previous: 'idle' }]);
});

test('PROG-A10-F09 adapts external data', async () => {
  const el = await mount();
  const queue = progressQueue([{ name: 'x', size: 10, loaded: 5 }]);
  await set(el, { segments: queue.parts });
  expect(aria(el, 'valuenow')).toBe('50');
});

test('PROG-A10-F10 survives being moved', async () => {
  const el = await mount({ value: 20 });
  const host = document.createElement('div');
  document.body.append(host);
  host.attachShadow({ mode: 'open' }).append(el);
  await set(el, { value: 60 });
  expect(aria(el, 'valuenow')).toBe('60');
});

test('PROG-A10-F11 registers once when re-imported', async () => {
  await import('./war-progress-bar.js');
  expect(customElements.get('war-progress-bar')).toBe(WarProgressBar);
});

test('PROG-A10-F12 has stable test hooks', async () => {
  const el = await mount({ value: 5 });
  expect(q(el, '[data-testid="progress-track"]')).toBeTruthy();
  expect(el.snapshot().value).toBe(5);
});
