// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from 'vitest';
import { WarProgressBar } from './war-progress-bar.js';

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
const all = (el: WarProgressBar, s: string) => [
  ...(el.shadowRoot?.querySelectorAll<HTMLElement>(s) ?? []),
];
const bar = (el: WarProgressBar) => q(el, '.track, .sr-only[part="track"]')!;
const aria = (el: WarProgressBar, name: string) =>
  bar(el).getAttribute(`aria-${name}`);
const text = (el: WarProgressBar) => el.shadowRoot?.textContent ?? '';
const css = () =>
  (WarProgressBar.styles as unknown as { cssText: string }[])
    .map((sheet) => sheet.cssText)
    .join('\n');

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

test('PROG-A11-F01 batches changes into one render', async () => {
  const el = await mount();
  const before = el.snapshot().renders;
  Object.assign(el, { value: 5, heading: 'a', buffer: 9 });
  await el.updateComplete;
  expect(el.snapshot().renders).toBe(before + 1);
});

test('PROG-A11-F02 draws many parts and caps blocks', async () => {
  const el = await mount({
    segments: Array.from({ length: 500 }, () => ({ value: 0.1 })),
  });
  expect(all(el, '.part')).toHaveLength(500);
  await set(el, { segments: [], shape: 'blocks', blocks: 1e6 });
  expect(all(el, '.cell')).toHaveLength(200);
});

test('PROG-A11-F03 reuses the fill node', async () => {
  const el = await mount({ value: 10 });
  const fill = q(el, '.fill');
  await set(el, { value: 20 });
  expect(q(el, '.fill')).toBe(fill);
});

test('PROG-A11-F04 clears timers when removed', async () => {
  vi.useFakeTimers();
  const el = await mount({ showElapsed: true, showDelay: 50 });
  expect(vi.getTimerCount()).toBeGreaterThan(0);
  el.remove();
  expect(vi.getTimerCount()).toBe(0);
});

test('PROG-A11-F05 keeps instances independent', async () => {
  const bars = await Promise.all(
    Array.from({ length: 100 }, (_, value) => mount({ value })),
  );
  expect(aria(bars[42]!, 'valuenow')).toBe('42');
});

test('PROG-A11-F06 needs no optional feature by default', async () => {
  const el = await mount();
  for (const selector of ['table', '.legend', '.actions', 'svg', '.meta'])
    expect(q(el, selector), selector).toBeNull();
});

test('PROG-A11-F07 recovers from a failure', async () => {
  const el = await mount({
    valueFormat: 'value',
    formatOptions: { style: 'currency' },
    value: 3,
  });
  expect(aria(el, 'valuetext')).toBe('3');
  el.fail();
  el.reset();
  expect(el.status).toBe('active');
});

test('PROG-A11-F08 handles empty and invalid data', async () => {
  const el = await mount({ value: Number.NaN, segments: null, max: 0 });
  expect(aria(el, 'valuetext')).toBe('Invalid progress value');
  expect(aria(el, 'valuenow')).toBe('0');
});

test('PROG-A11-F09 follows container width without observers', () => {
  expect(css()).toContain('max-width: 12rem');
});

test('PROG-A11-F10 keeps stable selectors', async () => {
  const el = await mount();
  expect(q(el, '[data-testid="progress-track"][part="track"]')).toBeTruthy();
});

test('PROG-A11-F11 is deterministic with a fake clock', async () => {
  const make = async () => {
    let now = 0;
    const el = await mount({ showEta: true, clock: () => now });
    now = 500;
    await set(el, { value: 25 });
    return text(el);
  };
  expect(await make()).toBe(await make());
});

test('PROG-A11-F12 reports diagnostics for visual checks', async () => {
  const el = await mount({ value: 25 });
  expect(el.snapshot()).toMatchObject({ min: 0, max: 100, state: 'active' });
});
