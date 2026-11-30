import { describe, expect, it } from 'vitest';
import {
  ariaKeyShortcuts,
  formatShortcut,
  isApplePlatform,
  parseShortcut,
  resolvePlatform,
  shortcutLabels,
} from './platform.js';

describe('platform helpers', () => {
  it('detects Apple platforms', () => {
    expect(isApplePlatform('MacIntel')).toBe(true);
    expect(isApplePlatform('iPhone')).toBe(true);
    expect(isApplePlatform('Win32')).toBe(false);
  });

  it('honors explicit overrides and detects otherwise', () => {
    expect(resolvePlatform('mac')).toBe('mac');
    expect(resolvePlatform('windows')).toBe('windows');
    expect(resolvePlatform('auto', null)).toBe('linux');
    const win = { navigator: { platform: 'MacIntel' } } as Window;
    expect(resolvePlatform('auto', win)).toBe('mac');
    const windows = { navigator: { platform: 'Win32' } } as Window;
    expect(resolvePlatform(undefined, windows)).toBe('windows');
  });

  it('resolves Mod to Meta on Apple and Ctrl elsewhere', () => {
    expect(parseShortcut('Mod+K', true)).toEqual({
      modifiers: ['meta'],
      key: 'k',
    });
    expect(parseShortcut('Mod+Shift+P', false)).toEqual({
      modifiers: ['ctrl', 'shift'],
      key: 'p',
    });
  });

  it('rejects empty keys and unknown modifiers', () => {
    expect(() => parseShortcut('Mod+', false)).toThrow('requires a key');
    expect(() => parseShortcut('Hyper+K', false)).toThrow(
      'Unknown modifier: Hyper',
    );
  });

  it('renders platform-appropriate labels', () => {
    expect(formatShortcut('Mod+K', 'mac')).toBe('⌘K');
    expect(formatShortcut('Mod+Shift+P', 'mac')).toBe('⇧⌘P');
    expect(formatShortcut('Mod+K', 'windows')).toBe('Ctrl+K');
    expect(formatShortcut('Mod+Shift+P', 'linux')).toBe('Ctrl+Shift+P');
    expect(formatShortcut('Meta+K', 'windows')).toBe('Win+K');
    expect(formatShortcut('Meta+K', 'linux')).toBe('Super+K');
    expect(shortcutLabels('Mod+K', 'mac')).toEqual(['⌘', 'K']);
    expect(formatShortcut('Escape', 'linux')).toBe('Esc');
  });

  it('builds aria-keyshortcuts values', () => {
    expect(ariaKeyShortcuts('Mod+K', 'mac')).toBe('Meta+K');
    expect(ariaKeyShortcuts('Mod+K', 'windows')).toBe('Control+K');
    expect(ariaKeyShortcuts('Mod+Shift+P', 'linux')).toBe(
      'Control+Shift+P',
    );
  });
});