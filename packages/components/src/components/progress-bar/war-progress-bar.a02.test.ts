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

const parts = [
  { value: 20, label: 'Video', color: 'primary' },
  { value: 30, label: 'Audio', color: 'success' },
];

test('PROG-A02-F01 shows a buffer', async () => {
  const el = await mount({ value: 20, buffer: 60 });
  expect(q(el, '.buffer')?.style.getPropertyValue('inline-size')).toBe('60%');
  expect(aria(el, 'valuetext')).toContain('60% buffered');
});

test('PROG-A02-F02 stacks segments', async () => {
  const el = await mount({ segments: parts });
  expect(all(el, '.part')).toHaveLength(2);
  expect(aria(el, 'valuenow')).toBe('50');
  expect(
    all(el, '.part')[1]?.style.getPropertyValue('inset-inline-start'),
  ).toBe('20%');
});

test('PROG-A02-F03 sums several tasks without overflowing', async () => {
  const el = await mount({ segments: [{ value: 80 }, { value: 80 }] });
  expect(aria(el, 'valuenow')).toBe('100');
  expect(all(el, '.part')[1]?.style.getPropertyValue('inline-size')).toBe(
    '20%',
  );
});

test('PROG-A02-F04 colours by threshold zone', async () => {
  const el = await mount({
    value: 85,
    zones: [
      { from: 0, color: 'success' },
      { from: 80, color: 'danger', label: 'Critical' },
    ],
  });
  expect(q(el, '.fill')?.style.getPropertyValue('background-color')).toContain(
    'danger',
  );
  expect(aria(el, 'valuetext')).toContain('Critical');
});

test('PROG-A02-F05 places focusable markers', async () => {
  const el = await mount({
    value: 60,
    markers: [{ value: 50, label: 'Half' }],
  });
  const marker = q(el, '.marker');
  expect(marker?.getAttribute('aria-label')).toBe('Half 50');
  expect(marker?.hasAttribute('data-reached')).toBe(true);
});

test('PROG-A02-F06 draws target and limit', async () => {
  const el = await mount({ value: 95, target: 70, limit: 90 });
  expect(q(el, '.target')).toBeTruthy();
  expect(q(el, '.limit')).toBeTruthy();
  expect(aria(el, 'valuetext')).toContain('Over limit');
});

test('PROG-A02-F07 selects a range by keyboard', async () => {
  const el = await mount({ rangeStart: 20, rangeEnd: 60, interactive: true });
  await key(el, 'ArrowRight');
  await key(el, 'ArrowLeft', true);
  expect([el.rangeStart, el.rangeEnd]).toEqual([19, 61]);
});

test('PROG-A02-F08 states the delta', async () => {
  const el = await mount({ value: 70, previous: 55 });
  expect(text(el)).toContain('+15 since before');
});

test('PROG-A02-F09 can be a meter', async () => {
  const el = await mount({ value: 100, semantics: 'meter' });
  expect(bar(el).getAttribute('role')).toBe('meter');
  expect(el.dataset.state).toBe('active');
});

test('PROG-A02-F10 transitions segments', async () => {
  await mount({ segments: parts });
  expect(css()).toMatch(/\.part,[^{]*\{[^}]*transition/);
});

test('PROG-A02-F11 describes each part on hover and focus', async () => {
  const el = await mount({
    segments: [{ value: 10, label: 'Logs', description: 'old files' }],
  });
  expect(q(el, '.part')?.title).toBe('Logs: 10: old files');
  expect(q(el, '.part')?.tabIndex).toBe(0);
});

test('PROG-A02-F12 lists a legend', async () => {
  const el = await mount({ segments: parts, legend: true });
  expect(all(el, '.legend li')).toHaveLength(2);
  expect(text(el)).toContain('Audio');
});
