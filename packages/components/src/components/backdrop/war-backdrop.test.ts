import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { WarBackdrop } from './war-backdrop.js';
import { add, part, record } from './backdrop-test-utils.js';

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

test('BACKD-A01-F01 shows and hides with a fade by method and resolves when finished', async () => {
  const el = await add();
  expect(el.state).toBe('hidden');
  expect(el.visible).toBe(false);
  const shown = el.show();
  expect(el.open).toBe(true);
  expect(el.state).toBe('opening');
  vi.advanceTimersByTime(199);
  expect(el.state).toBe('opening');
  vi.advanceTimersByTime(1);
  await expect(shown).resolves.toBe(true);
  expect(el.state).toBe('open');
  await el.updateComplete;
  expect(el.getAttribute('data-state')).toBe('open');
  const hidden = el.hide();
  expect(el.open).toBe(false);
  expect(el.state).toBe('closing');
  vi.advanceTimersByTime(200);
  await expect(hidden).resolves.toBe(true);
  expect(el.state).toBe('hidden');
  expect(el.visible).toBe(false);
});

test('BACKD-A01-F01 follows the open property and the attribute reflects it', async () => {
  const el = await add();
  el.open = true;
  await el.updateComplete;
  expect(el.state).toBe('opening');
  expect(el.hasAttribute('open')).toBe(true);
  vi.advanceTimersByTime(200);
  el.removeAttribute('open');
  await el.updateComplete;
  expect(el.state).toBe('closing');
  vi.advanceTimersByTime(200);
  expect(el.state).toBe('hidden');
});

test('BACKD-A01-F01 rapid toggles end in the last requested state and settle every promise', async () => {
  const el = await add();
  const first = el.show();
  const second = el.hide();
  const third = el.show();
  vi.advanceTimersByTime(400);
  expect(el.state).toBe('open');
  await expect(first).resolves.toBe(true);
  await expect(second).resolves.toBe(false);
  await expect(third).resolves.toBe(true);
});

test('BACKD-A01-F01 works before mount and when removed while visible', async () => {
  const el = new WarBackdrop();
  const early = el.show();
  expect(el.state).toBe('hidden');
  document.body.append(el);
  await el.updateComplete;
  expect(el.state).toBe('opening');
  vi.advanceTimersByTime(200);
  await expect(early).resolves.toBe(true);
  const log = record(el);
  const closing = el.hide();
  el.remove();
  await expect(closing).resolves.toBe(true);
  vi.advanceTimersByTime(1000);
  expect(el.state).toBe('hidden');
  expect(log).toEqual(['hide:method']);
  const never = new WarBackdrop();
  await expect(never.hide()).resolves.toBe(true);
});

test('BACKD-A01-F01 invalid causes are replaced and the decorative layer is hidden from assistive technology', async () => {
  const el = await add({ open: '' });
  vi.advanceTimersByTime(200);
  const log = record(el);
  void el.hide('nonsense' as never);
  expect(log).toEqual(['hide:method']);
  expect(part(el, 'dim').getAttribute('aria-hidden')).toBe('true');
  expect(el.getAttribute('role')).toBeNull();
  expect(part(el, 'base').getAttribute('role')).toBeNull();
});

test('BACKD-A01-F01 never moves focus and keeps content above it interactive', async () => {
  const button = document.createElement('button');
  document.body.append(button);
  button.focus();
  const el = await add();
  void el.show();
  vi.advanceTimersByTime(200);
  await el.updateComplete;
  expect(document.activeElement).toBe(button);
  expect(part(el, 'content').querySelector('slot')).not.toBeNull();
  expect(WarBackdrop.styles.map(String).join('')).toContain('::slotted(*)');
});
