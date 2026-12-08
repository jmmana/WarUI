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
const bar = (el: WarProgressBar) => q(el, '.track, .sr-only[part="track"]')!;
const css = () =>
  (WarProgressBar.styles as unknown as { cssText: string }[])
    .map((sheet) => sheet.cssText)
    .join('\n');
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

test('PROG-A07-F02 maps arrows, page, home and end', async () => {
  const el = await mount({ interactive: true, value: 50 });
  expect(bar(el).getAttribute('role')).toBe('slider');
  await key(el, 'ArrowUp');
  await key(el, 'PageUp');
  expect(el.value).toBe(61);
  await key(el, 'Home');
  expect(el.value).toBe(0);
});

test('PROG-A07-F03 is focusable only when operable', async () => {
  const el = await mount();
  expect(bar(el).hasAttribute('tabindex')).toBe(false);
  await set(el, { interactive: true });
  bar(el).focus();
  expect(el.shadowRoot?.activeElement).toBe(bar(el));
});

test('PROG-A07-F05 offers a data table', async () => {
  const el = await mount({
    textAlternative: true,
    segments: [{ value: 5, label: 'Photos' }],
  });
  expect(q(el, 'table')?.textContent).toContain('Photos');
});

test('PROG-A07-F06 names every part', async () => {
  const el = await mount({ segments: [{ value: 5, label: 'Photos' }] });
  expect(q(el, '.part')?.getAttribute('aria-label')).toBe('Photos: 5');
});

test('PROG-A07-F07 has buttons for every action', async () => {
  const el = await mount({ controls: true, value: 10 });
  q(el, '[data-action="pause"]')?.click();
  await el.updateComplete;
  expect(el.status).toBe('paused');
  q(el, '[data-action="cancel"]')?.click();
  await el.updateComplete;
  q(el, '[data-action="retry"]')?.click();
  expect(el.status).toBe('active');
  el.addEventListener('war-action', (event) => event.preventDefault());
  await el.updateComplete;
  q(el, '[data-action="pause"]')?.click();
  expect(el.status).toBe('active');
});

test('PROG-A07-F08 gives tooltips to focusable points', async () => {
  const el = await mount({ markers: [{ value: 10, label: 'Start' }] });
  expect(q(el, '.marker')?.title).toBe('Start 10');
  expect(q(el, '.marker')?.tabIndex).toBe(0);
});

test('PROG-A07-F09 supports forced colours', () => {
  expect(css()).toContain('forced-colors: active');
});

test('PROG-A07-F10 respects reduced motion', () => {
  expect(css()).toContain('prefers-reduced-motion: reduce');
});

test('PROG-A07-F11 has large touch targets', () => {
  expect(css()).toContain('min-block-size: 44px');
  expect(css()).toContain('calc(50% - 22px)');
});

test('PROG-A07-F12 describes change over time', async () => {
  const el = await mount({ value: 10, describeChanges: true });
  await set(el, { value: 40 });
  expect(q(el, '[role="status"][aria-atomic]')?.textContent?.trim()).toBe(
    '40%, +30 since before',
  );
});
