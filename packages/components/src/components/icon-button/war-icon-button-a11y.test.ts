import { afterEach, expect, test, vi } from 'vitest';
import { WarIconButton } from './war-icon-button.js';
import { WAR_ICON_BUTTON_KEYS, mergeBurst } from './icon-button-a11y.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});
async function add(
  attrs: Record<string, string> = {},
  label = 'Pin',
): Promise<WarIconButton> {
  const el = new WarIconButton();
  if (label) el.setAttribute('label', label);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const native = (el: WarIconButton): HTMLElement =>
  el.shadowRoot!.querySelector<HTMLElement>('[part=base]')!;
const part = (el: WarIconButton, name: string): HTMLElement | null =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part=${name}]`);

test('ICON-A05-F01 name from label and a linked description of state', async () => {
  const el = await add({ toggle: '', description: 'Keeps it on top' });
  expect(native(el).getAttribute('aria-label')).toBe('Pin');
  const ids = native(el).getAttribute('aria-describedby')!.split(' ');
  expect(ids).toContain('desc');
  expect(el.shadowRoot!.getElementById('desc')!.textContent).toBe(
    'not pressed, Keeps it on top',
  );
});

test('ICON-A05-F02 the keyboard map is published and Shift+F10 reaches secondary actions', async () => {
  expect(WAR_ICON_BUTTON_KEYS.map((k) => k.action)).toContain('activate');
  const el = await add({ secondary: '' });
  const seen = vi.fn();
  el.addEventListener('war-icon-button-secondary', (e) => {
    seen((e as CustomEvent<{ kind: string }>).detail.kind);
  });
  el.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'F10',
      shiftKey: true,
      cancelable: true,
    }),
  );
  expect(seen).toHaveBeenCalledWith('keyboard');
});

test('ICON-A05-F03 focus stays when busy and moves to the fallback on removal', async () => {
  const fallback = document.createElement('button');
  fallback.id = 'fallback';
  document.body.append(fallback);
  const el = await add({ 'focus-fallback': '#fallback' });
  el.focus();
  el.dispatchEvent(new FocusEvent('focusin'));
  el.setAttribute('disabled', '');
  await el.updateComplete;
  expect(native(el).hasAttribute('disabled')).toBe(false);
  el.remove();
  expect(document.activeElement).toBe(fallback);
});

test('ICON-A05-F04 verbose mode merges a burst into one polite message', async () => {
  vi.useFakeTimers();
  const el = await add({ toggle: '', verbosity: 'verbose' });
  el.active = true;
  await el.updateComplete;
  el.setAttribute('loading', '');
  await el.updateComplete;
  expect(part(el, 'status')!.textContent).toBe('');
  vi.advanceTimersByTime(200);
  await el.updateComplete;
  expect(part(el, 'status')!.textContent).toBe('pressed. busy');
  expect(mergeBurst(['a', 'a', ' b '])).toBe('a. b');
  const quiet = await add({ toggle: '', verbosity: 'off' });
  quiet.active = true;
  await quiet.updateComplete;
  vi.advanceTimersByTime(200);
  await quiet.updateComplete;
  expect(part(quiet, 'status')!.textContent).toBe('');
});

test('ICON-A05-F05 text alternative can be shown or spoken only', async () => {
  const el = await add({
    toggle: '',
    'text-alt': 'visible',
    tooltip: 'Keep on top',
  });
  expect(part(el, 'text-alt')!.textContent).toBe(
    'Pin, not pressed, Keep on top',
  );
  expect(part(el, 'text-alt')!.classList.contains('sr')).toBe(false);
  el.setAttribute('text-alt', 'sr');
  await el.updateComplete;
  expect(part(el, 'text-alt')!.classList.contains('sr')).toBe(true);
  expect(el.describe()).toBe('Pin, not pressed, Keep on top');
});

test('ICON-A05-F06 position in a set is part of the description', async () => {
  const el = await add({ 'item-position': '2', 'item-count': '5' });
  expect(el.shadowRoot!.getElementById('desc')!.textContent).toBe('2 of 5');
  expect(el.describe()).toContain('2 of 5');
});

test('ICON-A05-F07 Alt+Enter is the keyboard path for long press', async () => {
  const el = await add({ 'long-press': '500' });
  const seen = vi.fn();
  el.addEventListener('war-icon-button-longpress', seen);
  el.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Enter',
      altKey: true,
      cancelable: true,
    }),
  );
  expect(seen).toHaveBeenCalledTimes(1);
});

test('ICON-A05-F08 tooltip shows on focus and hover, Escape dismisses, and it is linked', async () => {
  const el = await add({ tooltip: 'Pin it' });
  const tip = (): HTMLElement => part(el, 'tip')!;
  expect(tip().hasAttribute('hidden')).toBe(true);
  el.dispatchEvent(new FocusEvent('focusin'));
  await el.updateComplete;
  expect(tip().hasAttribute('hidden')).toBe(false);
  expect(native(el).getAttribute('aria-describedby')).toContain('tip');
  el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  await el.updateComplete;
  expect(tip().hasAttribute('hidden')).toBe(true);
  el.dispatchEvent(new MouseEvent('mouseleave'));
  el.dispatchEvent(new MouseEvent('mouseenter'));
  await el.updateComplete;
  expect(tip().hasAttribute('hidden')).toBe(false);
  expect(native(el).hasAttribute('title')).toBe(false);
});

test('ICON-A05-F09/F11 forced-colours and touch rules are in the styles', () => {
  const css = (WarIconButton.styles as unknown as { cssText?: string }[])
    .map((s) => s.cssText ?? '')
    .join('');
  expect(css).toContain('forced-colors: active');
  expect(css).toContain('pointer: coarse');
  expect(css).toContain(':focus-visible');
});

test('ICON-A05-F10 motion override: reduce stops animation, full keeps it', async () => {
  const el = await add({ motion: 'reduce', animation: 'pulse' });
  expect(el.play()).toBe(false);
  el.setAttribute('motion', 'full');
  await el.updateComplete;
  expect(el.play()).toBe(true);
});

test('ICON-A05-F12 describeChanges summarises and clears on request', async () => {
  const el = await add({ toggle: '' });
  el.active = true;
  await el.updateComplete;
  el.setAttribute('loading', '');
  await el.updateComplete;
  const seen = vi.fn();
  el.addEventListener('war-icon-button-change-summary', seen);
  expect(el.describeChanges()).toBe('Pin: pressed, busy');
  expect(seen).toHaveBeenCalledTimes(1);
  expect(el.describeChanges()).toBe('Pin: no changes');
});
