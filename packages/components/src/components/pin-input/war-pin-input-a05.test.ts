import { afterEach, expect, test, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import { WarPinInput } from './war-pin-input.js';

async function make(attrs: Record<string, string> = {}): Promise<WarPinInput> {
  const el = new WarPinInput();
  for (const [name, value] of Object.entries(attrs))
    el.setAttribute(name, value);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const $ = (el: WarPinInput, selector: string): HTMLElement | null =>
  el.shadowRoot?.querySelector<HTMLElement>(selector) ?? null;
const cells = (el: WarPinInput): HTMLInputElement[] =>
  Array.from(el.shadowRoot?.querySelectorAll('input') ?? []);

afterEach(() => {
  document.body.replaceChildren();
  setDevMode(false);
  vi.restoreAllMocks();
});

test('PINI-A05-F01 name and description', async () => {
  const title = document.createElement('span');
  title.id = 'title';
  title.textContent = 'Bank code';
  document.body.append(title);
  const el = await make({ 'aria-labelledby': 'title' });
  expect($(el, '[part=base]')?.getAttribute('aria-label')).toBe('Bank code');
  expect($(el, '#description')?.textContent).toContain('0 of 6');
  setDevMode(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  await make();
  expect(warn).toHaveBeenCalled();
});

test('PINI-A05-F02 keyboard map', async () => {
  const el = await make();
  expect(el.keymap.map((k) => k.keys)).toContain('Home / End');
});

test('PINI-A05-F03 focus lands on the first empty box', async () => {
  const el = await make({ value: '12' });
  el.focus();
  expect(el.shadowRoot?.activeElement).toBe(cells(el)[2]);
  expect(cells(el).filter((c) => c.tabIndex === 0)).toHaveLength(1);
});

test('PINI-A05-F04 announcements follow verbosity', async () => {
  vi.useFakeTimers();
  const el = await make({ announce: 'all' });
  el.value = '12';
  await el.updateComplete;
  vi.advanceTimersByTime(200);
  expect(document.querySelector('[data-war-live-region]')?.textContent).toBe(
    '2 of 6 characters entered.',
  );
  vi.useRealTimers();
});

test('PINI-A05-F05 text alternative', async () => {
  const el = await make({ 'text-alternative': 'visible', value: '123' });
  expect($(el, '[part=text]')?.textContent?.trim()).toBe(el.describe());
  expect(el.describe()).not.toContain('123');
});

test('PINI-A05-F06 each box has position and state', async () => {
  const el = await make({ value: '1' });
  expect(cells(el)[0]?.getAttribute('aria-label')).toContain('1');
  expect(cells(el)[0]?.getAttribute('aria-description')).toBe('filled');
  expect(cells(el)[1]?.getAttribute('aria-description')).toBe('empty');
});

test('PINI-A05-F07 buttons replace gestures', async () => {
  const el = await make({ value: '12', 'keyboard-alternatives': '' });
  $(el, '[part=clear]')?.click();
  expect(el.value).toBe('');
  expect($(el, '[part=paste]')).not.toBeNull();
});

test('PINI-A05-F08 tooltip opens on focus and closes with Escape', async () => {
  const el = await make({ tooltip: 'Check your phone' });
  el.focus();
  await el.updateComplete;
  expect($(el, '[role=tooltip]')?.textContent).toBe('Check your phone');
  cells(el)[0]?.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  );
  await el.updateComplete;
  expect($(el, '[role=tooltip]')).toBeNull();
});

const styles = (): string =>
  (WarPinInput.styles as { cssText?: string }[])
    .map((s) => s.cssText ?? '')
    .join('');

test('PINI-A05-F09 forced colours keep borders and states', () => {
  expect(styles()).toContain('forced-colors: active');
  expect(styles()).toContain('border-style: dashed');
});

test('PINI-A05-F10 motion override', async () => {
  const el = await make({ motion: 'reduce' });
  expect(el.getAttribute('motion')).toBe('reduce');
  expect(styles()).toContain("motion='full'");
});

test('PINI-A05-F11 larger touch targets', async () => {
  const el = await make({ 'touch-targets': '' });
  expect(el.touchTargets).toBe(true);
  expect(styles()).toContain('min-block-size: 2.75rem');
});

test('PINI-A05-F12 change summary on demand', async () => {
  const el = await make();
  expect(el.describeChanges()).toBe('No changes.');
  el.value = '123';
  await el.updateComplete;
  expect(el.describeChanges()).toBe('1 changes: 0 to 3 characters.');
});
