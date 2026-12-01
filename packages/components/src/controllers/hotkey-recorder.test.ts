import { LitElement } from 'lit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  chordFromEvent,
  HotkeyController,
  HotkeyRecordingCancelled,
  type HotkeysChangeDetail,
} from './hotkey-recorder.js';

class HotkeyTestHost extends LitElement {}
customElements.define('hotkey-test-host', HotkeyTestHost);

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key: string) => map.get(key) ?? null,
    key: (index: number) => [...map.keys()][index] ?? null,
    removeItem: (key: string) => void map.delete(key),
    setItem: (key: string, value: string) => void map.set(key, value),
  };
}

function setup(
  options: {
    storage?: Storage;
    storageKey?: string;
    platform?: string;
  } = {},
) {
  const host = new HotkeyTestHost();
  const controller = new HotkeyController(host, {
    defaults: { open: 'Mod+K', other: 'Mod+J' },
    platform: options.platform ?? 'Win32',
    storageKey: () => options.storageKey,
    storage: () => options.storage,
  });
  document.body.append(host);
  return { host, controller };
}

function press(init: KeyboardEventInit): void {
  document.body.dispatchEvent(
    new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }),
  );
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('chordFromEvent', () => {
  it('maps Control to Mod on non-Apple platforms', () => {
    const event = new KeyboardEvent('keydown', {
      key: 'p',
      ctrlKey: true,
      shiftKey: true,
    });
    expect(chordFromEvent(event, false)).toBe('Mod+Shift+P');
  });

  it('maps Meta to Mod and keeps Control on Apple platforms', () => {
    const event = new KeyboardEvent('keydown', {
      key: 'k',
      metaKey: true,
      ctrlKey: true,
    });
    expect(chordFromEvent(event, true)).toBe('Mod+Ctrl+K');
  });

  it('names the space key and ignores modifier-only presses', () => {
    expect(
      chordFromEvent(new KeyboardEvent('keydown', { key: ' ', altKey: true }), false),
    ).toBe('Alt+Space');
    expect(
      chordFromEvent(new KeyboardEvent('keydown', { key: 'Shift' }), false),
    ).toBeUndefined();
  });
});

describe('HotkeyController recording', () => {
  it('resolves with a normalised chord', async () => {
    const { controller } = setup();
    const pending = controller.recordHotkey();
    expect(controller.isRecording).toBe(true);
    press({ key: 'p', ctrlKey: true, shiftKey: true });
    await expect(pending).resolves.toBe('Mod+Shift+P');
    expect(controller.isRecording).toBe(false);
  });

  it('rejects on Escape', async () => {
    const { controller } = setup();
    const pending = controller.recordHotkey();
    press({ key: 'Escape' });
    await expect(pending).rejects.toBeInstanceOf(HotkeyRecordingCancelled);
    expect(controller.isRecording).toBe(false);
  });

  it('keeps waiting after a modifier-only press', async () => {
    const { controller } = setup();
    const pending = controller.recordHotkey();
    press({ key: 'Control', ctrlKey: true });
    expect(controller.isRecording).toBe(true);
    press({ key: ' ', altKey: true });
    await expect(pending).resolves.toBe('Alt+Space');
  });

  it('suspends other keydown listeners while recording', async () => {
    const { controller } = setup();
    const listener = vi.fn();
    document.addEventListener('keydown', listener);
    const pending = controller.recordHotkey();
    press({ key: 'k', ctrlKey: true });
    await pending;
    document.removeEventListener('keydown', listener);
    expect(listener).not.toHaveBeenCalled();
  });

  it('gives inline feedback for conflicts and validate failures, then continues', async () => {
    const { controller } = setup();
    const onInvalid = vi.fn();
    const pending = controller.recordHotkey({
      name: 'open',
      onInvalid,
      validate: (chord) => (chord === 'Mod+W' ? 'Reserved by the browser' : undefined),
    });
    press({ key: 'j', ctrlKey: true });
    press({ key: 'w', ctrlKey: true });
    press({ key: '+', ctrlKey: true });
    press({ key: ' ', altKey: true });
    await expect(pending).resolves.toBe('Alt+Space');
    expect(onInvalid.mock.calls.map(([message]) => message)).toEqual([
      'Already used by "other"',
      'Reserved by the browser',
      'The + key cannot be bound',
    ]);
  });

  it('announces its state for a live region', async () => {
    const { controller } = setup();
    const announce = vi.fn();
    const pending = controller.recordHotkey({ announce });
    expect(announce).toHaveBeenCalledWith('Recording, press keys');
    press({ key: 'Escape' });
    await expect(pending).rejects.toBeDefined();
    expect(announce).toHaveBeenLastCalledWith('Recording cancelled');
  });

  it('cancels a recording in progress when the host disconnects', async () => {
    const { host, controller } = setup();
    const pending = controller.recordHotkey();
    host.remove();
    await expect(pending).rejects.toBeInstanceOf(HotkeyRecordingCancelled);
  });
});

describe('HotkeyController bindings', () => {
  it('fires war-hotkeys-change with old and new bindings', () => {
    const { host, controller } = setup();
    const details: HotkeysChangeDetail[] = [];
    host.addEventListener('war-hotkeys-change', (event) =>
      details.push((event as CustomEvent<HotkeysChangeDetail>).detail),
    );
    controller.setHotkeys({ open: 'Alt+Space' });
    controller.setHotkeys({ open: 'Alt+Space' });
    expect(details).toEqual([
      {
        previous: { open: 'Mod+K', other: 'Mod+J' },
        current: { open: 'Alt+Space', other: 'Mod+J' },
      },
    ]);
  });

  it('rejects unknown names and invalid chords', () => {
    const { controller } = setup();
    expect(() => controller.setHotkeys({ nope: 'Mod+K' })).toThrow(TypeError);
    expect(() => controller.setHotkeys({ open: 'Hyper+K' })).toThrow(TypeError);
  });

  it('persists to storage and restores after a reload', () => {
    const storage = memoryStorage();
    const first = setup({ storage, storageKey: 'war-hotkeys' });
    first.controller.setHotkeys({ open: 'Alt+Space' });
    expect(JSON.parse(storage.getItem('war-hotkeys') ?? '{}')).toEqual({
      open: 'Alt+Space',
      other: 'Mod+J',
    });
    const second = setup({ storage, storageKey: 'war-hotkeys' });
    expect(second.controller.hotkeys.open).toBe('Alt+Space');
  });

  it('ignores invalid or unknown stored values', () => {
    const storage = memoryStorage();
    storage.setItem('k', JSON.stringify({ open: 'Hyper+K', ghost: 'Mod+G' }));
    const { controller } = setup({ storage, storageKey: 'k' });
    expect(controller.hotkeys).toEqual({ open: 'Mod+K', other: 'Mod+J' });
  });

  it('does not persist without a storage key and resets to defaults', () => {
    const storage = memoryStorage();
    const { controller } = setup({ storage });
    controller.setHotkeys({ open: 'Alt+Space' });
    expect(storage.length).toBe(0);

    const persisted = setup({ storage, storageKey: 'k' });
    persisted.controller.setHotkeys({ open: 'Alt+Space' });
    persisted.controller.resetHotkeys();
    expect(persisted.controller.hotkeys.open).toBe('Mod+K');
    expect(storage.getItem('k')).toBeNull();
  });

  it('keeps working when storage is unavailable or throws', () => {
    const unavailable = setup({ storageKey: 'k' });
    expect(() => unavailable.controller.setHotkeys({ open: 'Alt+Space' })).not.toThrow();
    expect(unavailable.controller.hotkeys.open).toBe('Alt+Space');

    const storage = memoryStorage();
    storage.setItem = () => {
      throw new DOMException('denied', 'SecurityError');
    };
    const throwing = setup({ storage, storageKey: 'k' });
    expect(() => throwing.controller.setHotkeys({ open: 'Alt+Space' })).not.toThrow();
    expect(throwing.controller.hotkeys.open).toBe('Alt+Space');
  });
});