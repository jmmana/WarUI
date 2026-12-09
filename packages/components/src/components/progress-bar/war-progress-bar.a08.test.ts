// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from 'vitest';
import { WarProgressBar } from './war-progress-bar.js';
import {
  progressColor,
  progressThemeCss,
  progressTokens,
} from './progress-model.js';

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
const css = () =>
  (WarProgressBar.styles as unknown as { cssText: string }[])
    .map((sheet) => sheet.cssText)
    .join('\n');

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

test('PROG-A08-F01 documents its tokens', () => {
  for (const token of progressTokens.slice(0, 4))
    expect(css()).toContain(token);
});

test('PROG-A08-F03 has a high contrast theme', async () => {
  const el = await mount({ contrast: 'high' });
  expect(el.getAttribute('contrast')).toBe('high');
});

test('PROG-A08-F04 has density scales', async () => {
  const el = await mount({ density: 'compact' });
  expect(el.getAttribute('density')).toBe('compact');
});

test('PROG-A08-F05 exposes parts', async () => {
  const el = await mount({ buffer: 5, showValue: true, controls: true });
  for (const part of ['track', 'fill', 'buffer', 'value', 'actions'])
    expect(q(el, `[part="${part}"]`), part).toBeTruthy();
});

test('PROG-A08-F06 reflects the state', async () => {
  const el = await mount({ value: 5 });
  expect(el.dataset.state).toBe('active');
  await set(el, { status: 'error' });
  expect(el.dataset.state).toBe('error');
});

test('PROG-A08-F07 builds a brand theme', () => {
  expect(
    progressThemeCss('.brand', {
      '--war-progress-bar-radius': '0;}',
      '--other': '1',
    }),
  ).toBe('.brand{--war-progress-bar-radius:0;}');
});

test('PROG-A08-F08 cycles a categorical palette', () => {
  expect(progressColor(undefined, 1)).toBe('var(--war-color-success)');
  expect(progressColor('var(--brand)')).toBe('var(--brand)');
  expect(progressColor('x;y', 4)).toBe('var(--war-color-primary)');
});

test('PROG-A08-F09 uses tabular numbers', () => {
  expect(css()).toContain('font-variant-numeric: tabular-nums');
});

test('PROG-A08-F10 takes slots', async () => {
  const el = await mount({ showStateIcon: true });
  expect(q(el, 'slot[name="icon"]')).toBeTruthy();
  expect(q(el, 'slot:not([name])')).toBeTruthy();
});

test('PROG-A08-F11 inherits scoped tokens', () => {
  expect(css()).toContain('var(--war-progress-bar-fill,');
  expect(css()).not.toMatch(/:host\s*\{[^}]*--war-progress-bar-fill:/);
});

test('PROG-A08-F12 lays out without style attribute strings', async () => {
  const el = await mount({ value: 30 });
  expect(progressTokens).toContain('--war-progress-bar-track');
  await set(el, { indeterminate: true });
  expect(q(el, '.fill')?.style.getPropertyValue('inline-size')).toBe('');
});
