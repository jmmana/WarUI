import { afterEach, expect, test, vi } from 'vitest';
import { defineWarElement, WarElement } from '../index.js';
import { KeyboardShortcutController } from './keyboard-shortcut.js';
import { nextRovingIndex } from './roving-tabindex.js';

const grid = {
  count: 8,
  columns: 3,
  isEnabled: (index: number) => index !== 1,
};

test('roves around disabled items and handles row and column bounds', () => {
  expect(nextRovingIndex(0, 'ArrowRight', grid)).toBe(2);
  expect(nextRovingIndex(2, 'ArrowDown', grid)).toBe(5);
  expect(nextRovingIndex(5, 'ArrowDown', grid)).toBe(5);
  expect(nextRovingIndex(5, 'ArrowDown', { ...grid, wrap: true })).toBe(2);
  expect(nextRovingIndex(4, 'Home', grid)).toBe(3);
  expect(nextRovingIndex(4, 'End', grid)).toBe(5);
});

test('inverts inline navigation in RTL without changing vertical movement', () => {
  expect(nextRovingIndex(4, 'ArrowRight', { ...grid, rtl: true })).toBe(3);
  expect(nextRovingIndex(4, 'ArrowLeft', { ...grid, rtl: true })).toBe(5);
  expect(nextRovingIndex(4, 'ArrowDown', { ...grid, rtl: true })).toBe(7);
});

class ShortcutFixture extends WarElement {}
defineWarElement('shortcut-fixture', ShortcutFixture);
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

test.each([
  ['MacIntel', 'metaKey'],
  ['Linux', 'ctrlKey'],
] as const)(
  'maps Mod to the platform event modifier on %s',
  (platform, modifier) => {
    const host = new ShortcutFixture();
    const action = vi.fn();
    const shifted = vi.fn();
    new KeyboardShortcutController(
      host,
      { 'Mod+K': action, 'Shift+ArrowDown': shifted },
      { platform },
    );
    document.body.append(host);
    const event = new KeyboardEvent('keydown', {
      key: 'k',
      [modifier]: true,
      cancelable: true,
    });
    host.dispatchEvent(event);
    expect(action).toHaveBeenCalledWith(event);
    expect(event.defaultPrevented).toBe(true);
    host.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', shiftKey: true }),
    );
    expect(shifted).toHaveBeenCalledTimes(1);
    host.remove();
    host.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', [modifier]: true }),
    );
    expect(action).toHaveBeenCalledTimes(1);
  },
);

test('reports normalized shortcut collisions in development', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  new KeyboardShortcutController(
    new ShortcutFixture(),
    { 'Mod+K': vi.fn(), 'Ctrl+k': vi.fn() },
    { platform: 'Linux', development: true },
  );
  expect(warn).toHaveBeenCalledWith(
    'Duplicate WarUI keyboard shortcut: Ctrl+k',
  );
});
