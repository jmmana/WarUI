import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineWarElement } from '../../base/registration.js';
import {
  WarCommandPalette,
  type WarCommandPaletteOpenChangeDetail,
} from './war-command-palette.js';

const tag = defineWarElement('command-palette', WarCommandPalette);

async function mount(props: Partial<WarCommandPalette> = {}) {
  const el = document.createElement(tag) as WarCommandPalette;
  el.platform = 'Win32';
  el.animationDuration = 0;
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

function press(init: KeyboardEventInit): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    bubbles: true,
    cancelable: true,
    ...init,
  });
  window.dispatchEvent(event);
  return event;
}

const ctrlK = { key: 'k', code: 'KeyK', ctrlKey: true };

function record(el: WarCommandPalette) {
  const seen: WarCommandPaletteOpenChangeDetail[] = [];
  el.addEventListener('war-open-change', (e) =>
    seen.push((e as CustomEvent<WarCommandPaletteOpenChangeDetail>).detail),
  );
  return seen;
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('WarCommandPalette default hotkey (F01)', () => {
  it('opens with Ctrl+K on non-Apple platforms and prevents default', async () => {
    const el = await mount();
    const event = press(ctrlK);
    await el.updateComplete;
    expect(event.defaultPrevented).toBe(true);
    expect(el.isOpen()).toBe(true);
  });

  it('opens with Cmd+K on Apple platforms', async () => {
    const el = await mount({ platform: 'MacIntel' });
    press({ key: 'k', code: 'KeyK', metaKey: true });
    await el.updateComplete;
    expect(el.isOpen()).toBe(true);
  });

  it('ignores unhandled combinations without preventing default', async () => {
    const el = await mount({ platform: 'MacIntel' });
    const event = press(ctrlK);
    await el.updateComplete;
    expect(event.defaultPrevented).toBe(false);
    expect(el.isOpen()).toBe(false);
  });

  it('toggles closed with the same shortcut', async () => {
    const el = await mount();
    press(ctrlK);
    await el.updateComplete;
    press(ctrlK);
    await el.updateComplete;
    expect(el.isOpen()).toBe(false);
  });

  it('closes on Escape', async () => {
    const el = await mount();
    await el.show();
    const event = press({ key: 'Escape' });
    await el.updateComplete;
    expect(event.defaultPrevented).toBe(true);
    expect(el.isOpen()).toBe(false);
  });

  it('does nothing when hotkeys is empty', async () => {
    const el = await mount({ hotkeys: [] });
    const event = press(ctrlK);
    await el.updateComplete;
    expect(event.defaultPrevented).toBe(false);
    expect(el.isOpen()).toBe(false);
  });

  it('does not toggle on key auto-repeat', async () => {
    const el = await mount();
    press(ctrlK);
    await el.updateComplete;
    press({ ...ctrlK, repeat: true });
    await el.updateComplete;
    expect(el.isOpen()).toBe(true);
  });

  it('removes the global listener when disconnected', async () => {
    const el = await mount();
    el.remove();
    const event = press(ctrlK);
    expect(event.defaultPrevented).toBe(false);
  });
});

describe('WarCommandPalette programmatic control (F02)', () => {
  it('show() resolves only after the open animation completes', async () => {
    const el = await mount({ animationDuration: 100 });
    let resolved = false;
    const promise = el.show().then(() => {
      resolved = true;
    });
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(99);
    expect(resolved).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await promise;
    expect(resolved).toBe(true);
  });

  it('close() resolves after the close animation and closes the dialog', async () => {
    const el = await mount({ animationDuration: 100 });
    const opened = el.show();
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(100);
    await opened;
    const closed = el.close();
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(100);
    await closed;
    expect(el.shadowRoot?.querySelector('dialog')?.open).toBe(false);
  });

  it('toggle() flips the state', async () => {
    const el = await mount();
    await el.toggle();
    expect(el.isOpen()).toBe(true);
    await el.toggle();
    expect(el.isOpen()).toBe(false);
  });

  it('is idempotent and fires no duplicate events', async () => {
    const el = await mount();
    const seen = record(el);
    await el.show();
    await el.show();
    await el.close();
    await el.close();
    expect(seen).toEqual([
      { open: true, reason: 'api' },
      { open: false, reason: 'api' },
    ]);
  });

  it('reverses cleanly when close() is called during the opening animation', async () => {
    const el = await mount({ animationDuration: 100 });
    const opening = el.show();
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(50);
    const closing = el.close();
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(100);
    await opening;
    await closing;
    expect(el.isOpen()).toBe(false);
    expect(el.shadowRoot?.querySelector('dialog')?.open).toBe(false);
  });

  it('survives rapid alternating calls', async () => {
    const el = await mount({ animationDuration: 100 });
    const calls = [el.show(), el.close(), el.show(), el.close(), el.show()];
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(200);
    await Promise.all(calls);
    expect(el.isOpen()).toBe(true);
    expect(el.shadowRoot?.querySelector('dialog')?.open).toBe(true);
  });

  it('rejects with a clear error after the element is removed', async () => {
    const el = await mount();
    el.remove();
    await expect(el.show()).rejects.toThrow(/disconnected/);
  });

  it('restores focus to the previously focused element on close', async () => {
    const button = document.createElement('button');
    document.body.append(button);
    button.focus();
    const el = await mount();
    await el.show();
    await el.close();
    expect(document.activeElement).toBe(button);
  });
});

describe('WarCommandPalette controlled and uncontrolled state (F03)', () => {
  it('reports the requested value and reason', async () => {
    const el = await mount();
    const seen = record(el);
    press(ctrlK);
    await el.updateComplete;
    expect(seen).toEqual([{ open: true, reason: 'hotkey' }]);
  });

  it('renders open on mount with defaultOpen', async () => {
    const el = await mount({ defaultOpen: true });
    expect(el.isOpen()).toBe(true);
    expect(el.shadowRoot?.querySelector('dialog')?.open).toBe(true);
  });

  it('stays closed in controlled mode until the parent updates open', async () => {
    const el = await mount({ open: false });
    const seen = record(el);
    press(ctrlK);
    await el.updateComplete;
    expect(seen).toEqual([{ open: true, reason: 'hotkey' }]);
    expect(el.isOpen()).toBe(false);
  });

  it('follows the parent when it applies the requested value', async () => {
    const el = await mount({ open: false });
    el.addEventListener('war-open-change', (e) => {
      el.open = (e as CustomEvent<WarCommandPaletteOpenChangeDetail>).detail.open;
    });
    press(ctrlK);
    await el.updateComplete;
    expect(el.isOpen()).toBe(true);
    expect(el.shadowRoot?.querySelector('dialog')?.open).toBe(true);
  });

  it('lets a listener veto a change in uncontrolled mode', async () => {
    const el = await mount();
    el.addEventListener('war-open-change', (e) => e.preventDefault());
    press(ctrlK);
    await el.updateComplete;
    expect(el.isOpen()).toBe(false);
  });

  it('prefers open over defaultOpen when both are provided', async () => {
    const el = await mount({ open: false, defaultOpen: true });
    expect(el.isOpen()).toBe(false);
  });

  it('warns when switching between controlled and uncontrolled', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await mount();
    el.open = true;
    await el.updateComplete;
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]?.[0])).toMatch(/uncontrolled to controlled/);
  });

  it('reverses when the parent sets open=true during the close animation', async () => {
    const el = await mount({ open: true, animationDuration: 100 });
    el.open = false;
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(40);
    el.open = true;
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(100);
    expect(el.isOpen()).toBe(true);
    expect(el.shadowRoot?.querySelector('dialog')?.open).toBe(true);
  });
});