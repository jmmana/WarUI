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

test('PROG-A03-F01 shows percent or fraction', async () => {
  const el = await mount({ value: 40, showValue: true });
  expect(q(el, '.value')?.textContent?.trim()).toBe('40%');
  await set(el, { valueFormat: 'fraction' });
  expect(q(el, '.value')?.textContent?.trim()).toBe('40 / 100');
});

test('PROG-A03-F02 formats with units or a function', async () => {
  const el = await mount({ value: 5, valueFormat: 'value', unit: 'GB' });
  expect(aria(el, 'valuetext')).toBe('5 GB');
  await set(el, { formatter: (v: number) => `${v} lessons` });
  expect(aria(el, 'valuetext')).toBe('5 lessons');
});

test('PROG-A03-F03 has title, description and caption', async () => {
  const el = await mount({
    heading: 'Backup',
    description: 'Nightly copy',
    caption: 'Last run today',
  });
  expect(aria(el, 'label')).toBe('Backup');
  expect(aria(el, 'describedby')).toBe('description');
  expect(text(el)).toContain('Last run today');
});

test('PROG-A03-F04 shows status messages', async () => {
  const el = await mount({ statusText: 'Compressing' });
  expect(q(el, '.note')?.getAttribute('role')).toBe('status');
});

test('PROG-A03-F05 estimates time and speed', async () => {
  let now = 0;
  const el = await mount({ showEta: true, unit: 'MB', clock: () => now });
  now = 1000;
  await set(el, { value: 10 });
  now = 2000;
  await set(el, { value: 20 });
  expect(text(el)).toContain('0:08 left');
  expect(text(el)).toContain('10 MB/s');
});

test('PROG-A03-F06 counts elapsed time', async () => {
  vi.useFakeTimers({ now: 0 });
  const el = await mount({ showElapsed: true });
  await vi.advanceTimersByTimeAsync(3000);
  expect(text(el)).toContain('0:03 elapsed');
});

test('PROG-A03-F07 names steps', async () => {
  const el = await mount({
    steps: [{ value: 1, label: 'Plan', description: 'scope' }],
    currentStep: 1,
  });
  expect(q(el, '[aria-current="step"]')?.textContent).toContain('scope');
});

test('PROG-A03-F08 shows state glyphs', async () => {
  const el = await mount({ value: 100, showStateIcon: true });
  expect(q(el, '.value')?.textContent).toContain('✓');
});

test('PROG-A03-F09 accepts rich label content', async () => {
  const el = document.createElement('war-progress-bar') as WarProgressBar;
  el.innerHTML = '<strong slot="label">Report</strong>';
  document.body.append(el);
  await el.updateComplete;
  const slot = q(el, 'slot[name="label"]') as HTMLSlotElement;
  expect(slot.assignedElements()[0]?.textContent).toBe('Report');
});

test('PROG-A03-F10 keeps inside text on a surface', async () => {
  const el = await mount({ value: 50, textPosition: 'inside' });
  expect(q(el, '.inside')?.textContent?.trim()).toBe('50%');
  expect(css()).toMatch(/\.inside span\s*\{[^}]*--war-color-surface/);
});

test('PROG-A03-F11 hides text but stays accessible', async () => {
  const el = await mount({ minimal: true, heading: 'Sync', caption: 'x' });
  expect(q(el, '.head')).toBeNull();
  expect(q(el, '.caption')).toBeNull();
  expect(aria(el, 'label')).toBe('Sync');
});

test('PROG-A03-F12 localises numerals and text', async () => {
  const el = await mount({ value: 40 });
  el.lang = 'ar-EG';
  await new Promise((resolve) => setTimeout(resolve));
  await el.updateComplete;
  expect(aria(el, 'valuetext')).toContain('٤٠');
});
