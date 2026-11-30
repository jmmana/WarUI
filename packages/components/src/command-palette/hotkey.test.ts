import { describe, expect, it, vi } from 'vitest';
import {
  compileHotkeys,
  matchesHotkey,
  type HotkeyEvent,
} from './hotkey.js';

function press(init: Partial<HotkeyEvent> & { key: string }): HotkeyEvent {
  return {
    code: '',
    altKey: false,
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    ...init,
  };
}

describe('matchesHotkey', () => {
  it('resolves Mod to Ctrl on non-Apple platforms', () => {
    const hotkeys = compileHotkeys(['Mod+K'], false);
    expect(matchesHotkey(press({ key: 'k', ctrlKey: true }), hotkeys)).toBe(true);
    expect(matchesHotkey(press({ key: 'k', metaKey: true }), hotkeys)).toBe(false);
  });

  it('resolves Mod to Cmd on Apple platforms', () => {
    const hotkeys = compileHotkeys(['Mod+K'], true);
    expect(matchesHotkey(press({ key: 'k', metaKey: true }), hotkeys)).toBe(true);
    expect(matchesHotkey(press({ key: 'k', ctrlKey: true }), hotkeys)).toBe(false);
  });

  it('matches the uppercase key produced by Shift', () => {
    const hotkeys = compileHotkeys(['Mod+Shift+P'], false);
    const event = press({ key: 'P', ctrlKey: true, shiftKey: true });
    expect(matchesHotkey(event, hotkeys)).toBe(true);
  });

  it('does not match when extra or missing modifiers are held', () => {
    const hotkeys = compileHotkeys(['Mod+K'], false);
    expect(matchesHotkey(press({ key: 'k' }), hotkeys)).toBe(false);
    expect(
      matchesHotkey(press({ key: 'k', ctrlKey: true, altKey: true }), hotkeys),
    ).toBe(false);
  });

  it('matches a bare key such as "/"', () => {
    const hotkeys = compileHotkeys(['/'], false);
    expect(matchesHotkey(press({ key: '/' }), hotkeys)).toBe(true);
    expect(matchesHotkey(press({ key: '/', ctrlKey: true }), hotkeys)).toBe(false);
  });

  it('falls back to the physical key on non-Latin layouts', () => {
    const hotkeys = compileHotkeys(['Mod+K'], false);
    const cyrillic = press({ key: 'л', code: 'KeyK', ctrlKey: true });
    expect(matchesHotkey(cyrillic, hotkeys)).toBe(true);
  });

  it('follows the produced character on Latin layouts', () => {
    const hotkeys = compileHotkeys(['Mod+K'], false);
    const dvorak = press({ key: 'j', code: 'KeyK', ctrlKey: true });
    expect(matchesHotkey(dvorak, hotkeys)).toBe(false);
  });

  it('never matches when hotkeys is empty', () => {
    expect(matchesHotkey(press({ key: 'k', ctrlKey: true }), [])).toBe(false);
  });
});

describe('compileHotkeys', () => {
  it('skips invalid shortcuts and reports them', () => {
    const onInvalid = vi.fn();
    const compiled = compileHotkeys(['Hyper+K', 'Mod+K'], false, onInvalid);
    expect(compiled).toHaveLength(1);
    expect(onInvalid).toHaveBeenCalledTimes(1);
    expect(onInvalid.mock.calls[0]?.[0]).toBe('Hyper+K');
  });
});