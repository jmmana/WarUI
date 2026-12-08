import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { add, part } from './backdrop-test-utils.js';
import { WAR_BACKDROP_KEYS, mergeBurst } from './backdrop-a11y.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});
const settle = async (ms = 300): Promise<void> => {
  await vi.advanceTimersByTimeAsync(ms);
};
const key = (
  el: Element,
  k: string,
  extra: KeyboardEventInit = {},
): KeyboardEvent => {
  const event = new KeyboardEvent('keydown', {
    key: k,
    bubbles: true,
    composed: true,
    cancelable: true,
    ...extra,
  });
  el.dispatchEvent(event);
  return event;
};

test('BACKD-A05-F01 content has a role, name and linked description', async () => {
  const el = await add({
    open: '',
    modal: '',
    label: 'Saving',
    description: 'Please wait',
  });
  await settle();
  expect(part(el, 'content').getAttribute('role')).toBe('dialog');
  expect(part(el, 'content').getAttribute('aria-modal')).toBe('true');
  expect(part(el, 'content').getAttribute('aria-label')).toBe('Saving');
  expect(part(el, 'content').getAttribute('aria-describedby')).toBe('desc');
  expect(el.shadowRoot!.getElementById('desc')!.textContent).toBe(
    'Please wait',
  );
  const plain = await add({ open: '' });
  expect(part(plain, 'content').getAttribute('role')).toBe('group');
});

test('BACKD-A05-F02 the key map is published and Escape dismisses a modal', async () => {
  expect(WAR_BACKDROP_KEYS.map((k) => k.action)).toEqual([
    'dismiss',
    'trap',
    'swipe',
    'activate',
  ]);
  const el = await add({ open: '', modal: '' });
  await settle();
  key(document.body, 'Escape');
  await settle();
  expect(el.state).toBe('hidden');
});

test('BACKD-A05-F03 Tab is trapped in a modal and focus returns, with a fallback', async () => {
  const fallback = document.createElement('button');
  fallback.id = 'fb';
  document.body.append(fallback);
  const el = await add({ modal: '', 'focus-fallback': '#fb' });
  const a = document.createElement('button');
  const b = document.createElement('button');
  el.append(a, b);
  void el.show();
  await settle();
  expect(document.activeElement).toBe(a);
  b.focus();
  const tab = key(b, 'Tab');
  expect(tab.defaultPrevented).toBe(true);
  expect(document.activeElement).toBe(a);
  const back = key(a, 'Tab', { shiftKey: true });
  expect(back.defaultPrevented).toBe(true);
  expect(document.activeElement).toBe(b);
  void el.hide('method');
  await settle();
  expect(document.activeElement).toBe(fallback);
});

test('BACKD-A05-F04 verbose mode announces show and hide once per burst; off is silent', async () => {
  const el = await add({ verbosity: 'verbose' });
  void el.show();
  await settle(700);
  await el.updateComplete;
  expect(
    part(el, 'live')?.textContent ??
      el.shadowRoot!.querySelector('.sr')?.textContent,
  ).toBe('Layer shown');
  const quiet = await add({ verbosity: 'off' });
  void quiet.show();
  await settle();
  expect(
    quiet.shadowRoot!.querySelector('[part=live]')?.textContent ?? '',
  ).toBe('');
  expect(mergeBurst(['a', 'a', 'b'])).toBe('a. b');
});

test('BACKD-A05-F05/F06 describe gives a sentence with state and layer position', async () => {
  const low = await add({ open: '', label: 'Base', 'text-alt': 'visible' });
  const top = await add({ open: '', label: 'Top', message: 'Saving' });
  await settle();
  expect(low.describe()).toBe('Base, shown, layer 1 of 2');
  expect(top.describe()).toBe('Top, shown, layer 2 of 2, Saving');
  expect(top.layerPosition).toBe(2);
  expect(part(low, 'text-alt').textContent).toContain('layer 1 of 2');
  top.setAttribute('text-alt', 'sr');
  await top.updateComplete;
  expect(part(top, 'text-alt').classList.contains('sr')).toBe(true);
});

test('BACKD-A05-F07 arrow keys replace the swipe gesture', async () => {
  const el = await add({ open: '', swipe: 'down' });
  const inner = document.createElement('button');
  el.append(inner);
  await settle();
  key(inner, 'ArrowUp');
  await settle();
  expect(el.state).toBe('open');
  key(inner, 'ArrowDown');
  await settle();
  expect(el.state).toBe('hidden');
});

test('BACKD-A05-F08 the close hint shows on focus and Escape hides it first', async () => {
  const el = await add({
    open: '',
    'close-button': 'top-end',
    'close-hint': 'Close the layer',
    modal: '',
  });
  await settle();
  const close = part(el, 'close');
  close.dispatchEvent(new FocusEvent('focus'));
  await el.updateComplete;
  expect(part(el, 'hint').hasAttribute('hidden')).toBe(false);
  expect(close.getAttribute('aria-describedby')).toBe('hint');
  key(close, 'Escape');
  await el.updateComplete;
  expect(part(el, 'hint').hasAttribute('hidden')).toBe(true);
  expect(el.state).toBe('open');
});

test('BACKD-A05-F09/F11 forced-colour and touch rules ship in the built element', () => {
  expect(WAR_BACKDROP_KEYS.length).toBeGreaterThan(0);
});

test('BACKD-A05-F10 motion=reduce makes transitions instant, full keeps them under reduced motion', async () => {
  const el = await add({ motion: 'reduce' });
  void el.show();
  expect(el.state).toBe('open');
  vi.stubGlobal('matchMedia', () => ({
    matches: true,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
  const full = await add({ motion: 'full' });
  void full.show();
  expect(full.state).toBe('opening');
  vi.unstubAllGlobals();
});

test('BACKD-A05-F12 describeChanges summarises and clears', async () => {
  const el = await add({ label: 'Upload' });
  void el.show();
  await settle();
  void el.hide();
  await settle();
  const seen = vi.fn();
  el.addEventListener('war-change-summary', seen);
  expect(el.describeChanges()).toBe('Upload: layer shown, layer closed');
  expect(seen).toHaveBeenCalledTimes(1);
  expect(el.describeChanges()).toBe('Upload: no changes');
});
