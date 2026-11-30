import { describe, expect, it } from 'vitest';
import { isApplePlatform, matchesHotkey, parseHotkey } from './hotkeys.js';

const ev = (init: Partial<KeyboardEvent>) => ({
  key: '',
  code: '',
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  ...init,
});

describe('isApplePlatform', () => {
  it('detects Apple platforms', () => {
    expect(isApplePlatform('MacIntel')).toBe(true);
    expect(isApplePlatform('iPhone')).toBe(true);
    expect(isApplePlatform('Win32')).toBe(false);
    expect(isApplePlatform('Linux x86_64')).toBe(false);
  });
});

describe('parseHotkey', () => {
  it('resolves Mod to Ctrl on non-Apple platforms', () => {
    expect(parseHotkey('Mod+K', false)).toMatchObject({ ctrl: true, meta: false, key: 'k' });
  });

  it('resolves Mod to Meta on Apple platforms', () => {
    expect(parseHotkey('Mod+K', true)).toMatchObject({ ctrl: false, meta: true, key: 'k' });
  });

  it('parses multiple modifiers and plain keys', () => {
    expect(parseHotkey('Mod+Shift+P', false)).toMatchObject({ ctrl: true, shift: true, key: 'p' });
    expect(parseHotkey('/', false)).toMatchObject({ ctrl: false, key: '/' });
  });

  it('rejects unknown modifiers and empty keys', () => {
    expect(() => parseHotkey('Hyper+K', false)).toThrow(TypeError);
    expect(() => parseHotkey('', false)).toThrow(TypeError);
  });
});

describe('matchesHotkey', () => {
  const ctrlK = parseHotkey('Mod+K', false);
  const cmdK = parseHotkey('Mod+K', true);

  it('matches Ctrl+K and Cmd+K on their platforms only', () => {
    expect(matchesHotkey(ev({ key: 'k', ctrlKey: true }), ctrlK)).toBe(true);
    expect(matchesHotkey(ev({ key: 'k', metaKey: true }), cmdK)).toBe(true);
    expect(matchesHotkey(ev({ key: 'k', metaKey: true }), ctrlK)).toBe(false);
    expect(matchesHotkey(ev({ key: 'k', ctrlKey: true }), cmdK)).toBe(false);
  });

  it('requires an exact modifier match', () => {
    expect(matchesHotkey(ev({ key: 'k', ctrlKey: true, shiftKey: true }), ctrlK)).toBe(false);
    expect(matchesHotkey(ev({ key: 'k' }), ctrlK)).toBe(false);
  });

  it('is case-insensitive for the key', () => {
    expect(matchesHotkey(ev({ key: 'P', ctrlKey: true, shiftKey: true }), parseHotkey('Mod+Shift+P', false))).toBe(true);
  });

  it('falls back to the physical key on non-Latin layouts', () => {
    expect(matchesHotkey(ev({ key: 'л', code: 'KeyK', ctrlKey: true }), ctrlK)).toBe(true);
  });

  it('does not use the physical key when the layout produces another Latin letter', () => {
    expect(matchesHotkey(ev({ key: 'v', code: 'KeyK', ctrlKey: true }), ctrlK)).toBe(false);
  });
});