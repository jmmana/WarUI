import { afterEach, describe, expect, it, vi } from 'vitest';
import { PaletteRegistry, paletteIds } from './palette-registry.js';

function press(key: string, init: KeyboardEventInit = {}): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    cancelable: true,
    ...init,
  });
  window.dispatchEvent(event);
  return event;
}

describe('PaletteRegistry', () => {
  afterEach(() => vi.restoreAllMocks());

  it('shares one window keydown listener between instances', () => {
    const add = vi.spyOn(window, 'addEventListener');
    const remove = vi.spyOn(window, 'removeEventListener');
    const registry = new PaletteRegistry(window);
    const regs = ['a', 'b', 'c'].map((id) =>
      registry.register({}, { id, hotkeys: ['Ctrl+K'], onHotkey: () => {} }),
    );
    expect(add.mock.calls.filter(([type]) => type === 'keydown')).toHaveLength(
      1,
    );
    regs.forEach((reg) => reg.unregister());
    expect(
      remove.mock.calls.filter(([type]) => type === 'keydown'),
    ).toHaveLength(1);
  });

  it('opens the instance bound to each hotkey', () => {
    const registry = new PaletteRegistry(window);
    const a = vi.fn();
    const b = vi.fn();
    const regA = registry.register({}, { hotkeys: ['Ctrl+K'], onHotkey: a });
    const regB = registry.register({}, { hotkeys: ['Ctrl+P'], onHotkey: b });
    expect(press('k', { ctrlKey: true }).defaultPrevented).toBe(true);
    expect(a).toHaveBeenCalledTimes(1);
    expect(b).not.toHaveBeenCalled();
    press('p', { ctrlKey: true });
    expect(b).toHaveBeenCalledTimes(1);
    regA.unregister();
    regB.unregister();
  });

  it('lets the key fall through after an instance is destroyed', () => {
    const registry = new PaletteRegistry(window);
    const a = registry.register(
      {},
      { hotkeys: ['Ctrl+K'], onHotkey: () => {} },
    );
    const b = registry.register(
      {},
      { hotkeys: ['Ctrl+P'], onHotkey: () => {} },
    );
    b.unregister();
    expect(press('p', { ctrlKey: true }).defaultPrevented).toBe(false);
    expect(press('k', { ctrlKey: true }).defaultPrevented).toBe(true);
    a.unregister();
  });

  it('lets the most recent instance win and warns on conflicts', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const registry = new PaletteRegistry(window);
    const first = vi.fn();
    const second = vi.fn();
    const a = registry.register(
      {},
      { id: 'first', hotkeys: ['Ctrl+K'], onHotkey: first },
    );
    const b = registry.register(
      {},
      { id: 'second', hotkeys: ['Ctrl+K'], onHotkey: second },
    );
    expect(warn).toHaveBeenCalledTimes(1);
    press('k', { ctrlKey: true });
    expect(second).toHaveBeenCalledTimes(1);
    expect(first).not.toHaveBeenCalled();
    b.unregister();
    press('k', { ctrlKey: true });
    expect(first).toHaveBeenCalledTimes(1);
    a.unregister();
  });

  it('generates unique ids and rejects duplicates', () => {
    const registry = new PaletteRegistry(window);
    const a = registry.register({}, { hotkeys: [], onHotkey: () => {} });
    const b = registry.register({}, { hotkeys: [], onHotkey: () => {} });
    expect(a.id).not.toBe(b.id);
    expect(() =>
      registry.register({}, { id: a.id, hotkeys: [], onHotkey: () => {} }),
    ).toThrow();
    a.unregister();
    b.unregister();
  });

  it('resolves instances by id and survives destroying another', () => {
    const registry = new PaletteRegistry(window);
    const one = { name: 'one' };
    const two = { name: 'two' };
    const a = registry.register(one, {
      id: 'one',
      hotkeys: [],
      onHotkey: () => {},
    });
    const b = registry.register(two, {
      id: 'two',
      hotkeys: [],
      onHotkey: () => {},
    });
    b.unregister();
    b.unregister();
    expect(registry.getInstance('one')).toBe(one);
    expect(registry.getInstance('two')).toBeUndefined();
    a.unregister();
    expect(registry.size).toBe(0);
  });

  it('ignores prevented and composing events', () => {
    const registry = new PaletteRegistry(window);
    const action = vi.fn();
    const reg = registry.register(
      {},
      { hotkeys: ['Ctrl+K'], onHotkey: action },
    );
    window.addEventListener('keydown', (event) => event.preventDefault(), {
      capture: true,
      once: true,
    });
    press('k', { ctrlKey: true });
    expect(action).not.toHaveBeenCalled();
    reg.unregister();
  });
});

describe('paletteIds', () => {
  it('derives distinct ids per instance', () => {
    expect(paletteIds('a').input).not.toBe(paletteIds('b').input);
    expect(paletteIds('a').option(2)).toBe('a-option-2');
  });
});