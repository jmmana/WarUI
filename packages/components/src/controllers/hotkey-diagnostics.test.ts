import { afterEach, describe, expect, it, vi } from 'vitest';
import { type ControllerHost } from './focus-utils.js';
import { HotkeyRegistry, normalizeHotkey } from './hotkey-diagnostics.js';
import { KeyboardShortcutController } from './keyboard-shortcut.js';

afterEach(() => {
  vi.restoreAllMocks();
});

function owner(): HTMLElement {
  return document.createElement('div');
}

function fakeHost(): ControllerHost {
  const element = document.createElement('div');
  Object.assign(element, {
    addController: () => undefined,
    requestUpdate: () => undefined,
  });
  return element as unknown as ControllerHost;
}

describe('normalizeHotkey', () => {
  it('treats different spellings of one chord as equal', () => {
    expect(normalizeHotkey('mod+k', false)).toBe(
      normalizeHotkey('Mod+K', false),
    );
    expect(normalizeHotkey('Mod+K', true)).toBe('meta+k');
    expect(normalizeHotkey('Shift+Mod+P', false)).toBe('ctrl+shift+p');
  });

  it('throws an error naming the problem token', () => {
    expect(() => normalizeHotkey('Mod++K', false)).toThrow(/position 2/);
    expect(() => normalizeHotkey('Foo+K', false)).toThrow(/Foo/);
    expect(() => normalizeHotkey('Ctrl', false)).toThrow(/modifier/);
    expect(() => normalizeHotkey('', false)).toThrow(/empty/);
  });
});

describe('HotkeyRegistry', () => {
  it('detects duplicates written in different forms and lists every instance', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const registry = new HotkeyRegistry();
    const a = owner();
    const b = owner();
    const events: CustomEvent<{ instances: unknown[] }>[] = [];
    a.addEventListener('war-hotkey-conflict', (event) =>
      events.push(event as CustomEvent<{ instances: unknown[] }>),
    );
    registry.register(a, 'mod+k', { apple: false, devWarnings: true });
    const { warnings } = registry.register(b, 'Mod+K', {
      apple: false,
      devWarnings: true,
    });
    expect(warnings.map((w) => w.kind)).toContain('duplicate');
    expect(events).toHaveLength(1);
    expect(events[0]?.detail.instances).toHaveLength(2);
    expect(events[0]?.detail.instances).toContain(a);
    expect(events[0]?.detail.instances).toContain(b);
    expect(console.warn).toHaveBeenCalled();
  });

  it('warns about reserved chords without blocking them', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const registry = new HotkeyRegistry();
    const { warnings } = registry.register(owner(), 'Mod+W', {
      apple: false,
      devWarnings: true,
    });
    expect(warnings.map((w) => w.kind)).toEqual(['reserved']);
    expect(registry.getActiveHotkeys()).toHaveLength(1);
  });

  it('resolves Mod per platform when checking reserved chords', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const registry = new HotkeyRegistry();
    const options = { devWarnings: true };
    expect(
      registry.register(owner(), 'Meta+T', { ...options, apple: true })
        .warnings,
    ).toHaveLength(1);
    expect(
      registry.register(owner(), 'Ctrl+T', { ...options, apple: true })
        .warnings,
    ).toHaveLength(0);
  });

  it('warns about bare keys unless users can disable them', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const registry = new HotkeyRegistry();
    expect(
      registry
        .register(owner(), '/', { apple: false, devWarnings: true })
        .warnings.map((w) => w.kind),
    ).toEqual(['bare-key']);
    expect(
      registry.register(owner(), '/', {
        apple: false,
        devWarnings: true,
        canDisable: true,
      }).warnings.map((w) => w.kind),
    ).not.toContain('bare-key');
  });

  it('stays silent when devWarnings is off but still throws on bad syntax', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const registry = new HotkeyRegistry();
    registry.register(owner(), 'Mod+W', { apple: false });
    registry.register(owner(), 'mod+w', { apple: false });
    expect(warn).not.toHaveBeenCalled();
    expect(() => registry.register(owner(), 'Foo+W', { apple: false })).toThrow(
      /Foo/,
    );
  });

  it('removes bindings on dispose', () => {
    const registry = new HotkeyRegistry();
    const registration = registry.register(owner(), 'Mod+K', { apple: false });
    expect(registry.getActiveHotkeys()).toHaveLength(1);
    registration.dispose();
    expect(registry.getActiveHotkeys()).toHaveLength(0);
  });
});

describe('KeyboardShortcutController', () => {
  const press = (host: ControllerHost): void => {
    host.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, cancelable: true }),
    );
  };

  it('stops firing after destroy()', () => {
    const host = fakeHost();
    const action = vi.fn();
    const shortcuts = new KeyboardShortcutController(
      host,
      { 'Mod+K': action },
      { platform: 'Linux' },
    );
    shortcuts.hostConnected();
    press(host);
    expect(action).toHaveBeenCalledTimes(1);
    shortcuts.destroy();
    shortcuts.hostConnected();
    press(host);
    expect(action).toHaveBeenCalledTimes(1);
  });

  it('reports bindings to a registry while connected', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const registry = new HotkeyRegistry();
    const make = (): KeyboardShortcutController =>
      new KeyboardShortcutController(
        fakeHost(),
        { 'Mod+K': () => undefined },
        { platform: 'Linux', development: true, diagnostics: registry },
      );
    const first = make();
    const second = make();
    first.hostConnected();
    second.hostConnected();
    expect(registry.getActiveHotkeys()).toHaveLength(2);
    expect(console.warn).toHaveBeenCalled();
    second.destroy();
    expect(registry.getActiveHotkeys()).toHaveLength(1);
  });
});