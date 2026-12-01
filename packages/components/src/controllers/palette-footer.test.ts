import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createResultCountAnnouncer,
  footerVisible,
  formatResultCount,
  isTouchOnly,
  resolveFooterHints,
  resolveShowKeyboardHints,
} from './palette-footer.js';

describe('resolveFooterHints', () => {
  it('shows the Command glyph on macOS and Ctrl elsewhere', () => {
    const toggle = (platform: 'mac' | 'windows' | 'linux') =>
      resolveFooterHints(platform).find((hint) => hint.action === 'toggle');
    expect(toggle('mac')?.keys).toBe('⌘K');
    expect(toggle('windows')?.keys).toBe('Ctrl+K');
    expect(toggle('linux')?.keys).toBe('Ctrl+K');
  });

  it('provides visually hidden text equivalents', () => {
    const hints = resolveFooterHints('linux');
    expect(hints.map((hint) => hint.label)).toEqual([
      'Up arrow and Down arrow to navigate',
      'Enter to select',
      'Escape to close',
      'Control K to toggle',
    ]);
    expect(
      resolveFooterHints('mac').find((hint) => hint.action === 'toggle')?.label,
    ).toBe('Command K to toggle');
  });

  it('combines the arrow glyphs', () => {
    expect(resolveFooterHints('mac')[0]?.keys).toBe('↑↓');
  });
});

describe('touch handling', () => {
  it('detects touch-only devices through matchMedia', () => {
    const win = (matches: boolean) => ({ matchMedia: () => ({ matches }) });
    expect(isTouchOnly(win(true))).toBe(true);
    expect(isTouchOnly(win(false))).toBe(false);
    expect(isTouchOnly(null)).toBe(false);
    expect(isTouchOnly({})).toBe(false);
  });

  it('hides hints by default on touch-only devices but honors an explicit option', () => {
    expect(resolveShowKeyboardHints(undefined, true)).toBe(false);
    expect(resolveShowKeyboardHints(undefined, false)).toBe(true);
    expect(resolveShowKeyboardHints(true, true)).toBe(true);
    expect(resolveShowKeyboardHints(false, false)).toBe(false);
  });
});

describe('footerVisible', () => {
  it('is not rendered without content', () => {
    expect(
      footerVisible({ slotContent: false, showHints: false, showResultCount: false }),
    ).toBe(false);
  });

  it('renders when any content source is present', () => {
    expect(
      footerVisible({ slotContent: true, showHints: false, showResultCount: false }),
    ).toBe(true);
    expect(
      footerVisible({ slotContent: false, showHints: true, showResultCount: false }),
    ).toBe(true);
    expect(
      footerVisible({ slotContent: false, showHints: false, showResultCount: true }),
    ).toBe(true);
  });
});

describe('formatResultCount', () => {
  it('formats singular, plural and empty counts', () => {
    expect(formatResultCount(0)).toBe('No results');
    expect(formatResultCount(1)).toBe('1 result');
    expect(formatResultCount(12)).toBe('12 results');
  });

  it('rejects invalid counts', () => {
    expect(() => formatResultCount(-1)).toThrow(RangeError);
    expect(() => formatResultCount(1.5)).toThrow(RangeError);
  });
});

describe('createResultCountAnnouncer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('announces only the latest count after the debounce delay', () => {
    const announce = vi.fn();
    const announcer = createResultCountAnnouncer(announce, 300);
    announcer.update(10);
    announcer.update(5);
    announcer.update(3);
    vi.advanceTimersByTime(299);
    expect(announce).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(announce).toHaveBeenCalledTimes(1);
    expect(announce).toHaveBeenCalledWith('3 results');
  });

  it('does not repeat an unchanged message', () => {
    const announce = vi.fn();
    const announcer = createResultCountAnnouncer(announce, 100);
    announcer.update(4);
    vi.advanceTimersByTime(100);
    announcer.update(4);
    vi.advanceTimersByTime(100);
    expect(announce).toHaveBeenCalledTimes(1);
  });

  it('cancels a pending announcement when the count returns to the announced value', () => {
    const announce = vi.fn();
    const announcer = createResultCountAnnouncer(announce, 100);
    announcer.update(4);
    vi.advanceTimersByTime(100);
    announcer.update(2);
    announcer.update(4);
    vi.advanceTimersByTime(200);
    expect(announce).toHaveBeenCalledTimes(1);
  });

  it('stops announcing after dispose', () => {
    const announce = vi.fn();
    const announcer = createResultCountAnnouncer(announce, 100);
    announcer.update(1);
    announcer.dispose();
    vi.advanceTimersByTime(200);
    expect(announce).not.toHaveBeenCalled();
  });
});