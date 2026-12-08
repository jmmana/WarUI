// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from 'vitest';
import { WarProgressBar } from './war-progress-bar.js';
import { sequenceProgress } from './progress-sources.js';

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
const css = () =>
  (WarProgressBar.styles as unknown as { cssText: string }[])
    .map((sheet) => sheet.cssText)
    .join('\n');

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

test('PROG-A06-F01 animates with tokens', () => {
  expect(css()).toContain('var(--war-progress-bar-easing, ease)');
});

test('PROG-A06-F02 waits before showing', async () => {
  vi.useFakeTimers();
  const el = await mount({ showDelay: 200 });
  expect(el.hasAttribute('data-hidden')).toBe(true);
  await vi.advanceTimersByTimeAsync(200);
  expect(el.hasAttribute('data-hidden')).toBe(false);
  const fast = await mount({ showDelay: 200 });
  await set(fast, { value: 100 });
  await vi.advanceTimersByTimeAsync(300);
  expect(fast.hasAttribute('data-hidden')).toBe(true);
});

test('PROG-A06-F03 hides after completion, honouring min time', async () => {
  vi.useFakeTimers({ now: 0 });
  const el = await mount({ autoHide: 10, minVisible: 500 });
  await set(el, { value: 100 });
  await vi.advanceTimersByTimeAsync(400);
  expect(el.hasAttribute('data-hidden')).toBe(false);
  await vi.advanceTimersByTimeAsync(100);
  expect(el.hasAttribute('data-hidden')).toBe(true);
});

test('PROG-A06-F04 celebrates completion', async () => {
  const el = await mount({ celebrate: true, value: 100 });
  expect(el.matches('[celebrate][data-state="complete"]')).toBe(true);
});

test('PROG-A06-F05 pauses animation in a hidden document', async () => {
  const el = await mount({ pauseWhenHidden: true });
  const spy = vi
    .spyOn(document, 'visibilityState', 'get')
    .mockReturnValue('hidden');
  document.dispatchEvent(new Event('visibilitychange'));
  expect(el.hasAttribute('data-document-hidden')).toBe(true);
  spy.mockRestore();
});

test('PROG-A06-F06 loops', async () => {
  vi.useFakeTimers();
  const el = await mount({ loop: true });
  const again = vi.fn();
  el.addEventListener('war-loop', again);
  await set(el, { value: 100 });
  await vi.advanceTimersByTimeAsync(0);
  expect(again).toHaveBeenCalled();
  expect(el.value).toBe(0);
});

test('PROG-A06-F07 runs bars in sequence', async () => {
  const a = await mount();
  const b = await mount();
  const order: string[] = [];
  await sequenceProgress([
    [a, () => Promise.resolve(order.push('a'))],
    [b, () => Promise.resolve(order.push(a.status))],
  ]);
  expect(order).toEqual(['a', 'success']);
});

test('PROG-A06-F08 pulses', async () => {
  const el = await mount({ pulse: true });
  expect(el.hasAttribute('pulse')).toBe(true);
});

test('PROG-A06-F09 renders once per frame', async () => {
  const el = await mount({ frameSync: true });
  const before = el.snapshot().renders;
  for (let value = 1; value <= 50; value++) el.value = value;
  await el.updateComplete;
  expect(el.snapshot().renders).toBe(before + 1);
  expect(aria(el, 'valuenow')).toBe('50');
});

test('PROG-A06-F10 counts up to the value', async () => {
  vi.useFakeTimers({ now: 0 });
  const el = await mount({ countUp: 100, showValue: true });
  await set(el, { value: 80 });
  expect(q(el, '.value')?.textContent?.trim()).not.toBe('80%');
  await vi.advanceTimersByTimeAsync(200);
  expect(q(el, '.value')?.textContent?.trim()).toBe('80%');
});

test('PROG-A06-F11 seeks by pointer', async () => {
  const el = await mount({ interactive: true });
  bar(el).getBoundingClientRect = () =>
    ({ left: 0, width: 200, height: 8 }) as DOMRect;
  const seek = vi.fn();
  el.addEventListener('war-seek', seek);
  bar(el).dispatchEvent(new MouseEvent('pointerdown', { clientX: 50 }));
  expect(el.value).toBe(25);
  expect(seek).toHaveBeenCalled();
});

test('PROG-A06-F12 shows disabled and idle states', async () => {
  const el = await mount();
  expect(el.dataset.state).toBe('idle');
  await set(el, { disabled: true });
  expect(el.dataset.state).toBe('disabled');
  expect(aria(el, 'disabled')).toBe('true');
});
