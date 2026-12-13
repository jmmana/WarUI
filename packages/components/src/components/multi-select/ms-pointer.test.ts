import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  MultiSelectLongPress,
  multiSelectAutoScrollSpeed,
  multiSelectCanReorder,
  multiSelectExceededSlop,
  multiSelectIsInsidePress,
  multiSelectLockScroll,
  multiSelectPointerType,
  multiSelectSupportsHover,
  multiSelectTagActions,
} from './ms-pointer.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe('ms-pointer', () => {
  it('normalises pointer types and hover support (F22)', () => {
    expect(multiSelectPointerType('touch')).toBe('touch');
    expect(multiSelectPointerType('pen')).toBe('pen');
    expect(multiSelectPointerType('')).toBe('mouse');
    expect(multiSelectSupportsHover('touch')).toBe(false);
    expect(multiSelectSupportsHover('pen')).toBe(true);
  });
  it('detects slop (F09)', () => {
    expect(multiSelectExceededSlop({ x: 0, y: 0 }, { x: 3, y: 4 }, 10)).toBe(
      false,
    );
    expect(multiSelectExceededSlop({ x: 0, y: 0 }, { x: 0, y: 11 }, 10)).toBe(
      true,
    );
  });
  it('auto-scroll speed grows with proximity to an edge (F07)', () => {
    expect(multiSelectAutoScrollSpeed(50, 0, 100)).toBe(0);
    expect(multiSelectAutoScrollSpeed(100, 0, 100)).toBe(24);
    expect(multiSelectAutoScrollSpeed(0, 0, 100)).toBe(-24);
    const near = multiSelectAutoScrollSpeed(75, 0, 100);
    const close = multiSelectAutoScrollSpeed(95, 0, 100);
    expect(close).toBeGreaterThan(near);
    expect(near).toBeGreaterThan(0);
  });
  it('treats ignored selectors and elements as inside (F16)', () => {
    const host = document.createElement('div');
    const bar = document.createElement('div');
    bar.className = 'bar';
    const child = document.createElement('span');
    bar.append(child);
    const stranger = document.createElement('p');
    expect(multiSelectIsInsidePress([host], host)).toBe(true);
    expect(multiSelectIsInsidePress([child, bar], host, ['.bar'])).toBe(true);
    expect(multiSelectIsInsidePress([child, bar], host, [bar])).toBe(true);
    expect(multiSelectIsInsidePress([stranger], host, ['.bar'])).toBe(false);
  });
  it('locks and restores page scroll with a reference count (F19)', () => {
    const a = multiSelectLockScroll(document);
    const b = multiSelectLockScroll(document);
    expect(document.documentElement.style.overflow).toBe('hidden');
    a();
    a();
    expect(document.documentElement.style.overflow).toBe('hidden');
    b();
    expect(document.documentElement.style.overflow).toBe('');
  });
  it('long-press fires after the delay and can be cancelled (F10)', () => {
    vi.useFakeTimers();
    const press = new MultiSelectLongPress(300);
    const fire = vi.fn();
    press.start(fire);
    expect(press.pending).toBe(true);
    vi.advanceTimersByTime(299);
    expect(fire).not.toHaveBeenCalled();
    vi.advanceTimersByTime(2);
    expect(fire).toHaveBeenCalledOnce();
    press.start(fire);
    press.cancel();
    vi.advanceTimersByTime(1000);
    expect(fire).toHaveBeenCalledOnce();
  });
  it('validates reorders around pinned tags (F14)', () => {
    const v = ['a', 'b', 'c', 'd'];
    const pinned = new Set(['a']);
    expect(multiSelectCanReorder(v, 1, 3, pinned)).toBe(true);
    expect(multiSelectCanReorder(v, 0, 3, pinned)).toBe(false);
    expect(multiSelectCanReorder(v, 3, 0, pinned)).toBe(false);
    expect(multiSelectCanReorder(v, 3, 1, new Set(['c']))).toBe(false);
    expect(multiSelectCanReorder(v, 1, 1, pinned)).toBe(false);
    expect(multiSelectCanReorder(v, 1, 9, pinned)).toBe(false);
    expect(multiSelectCanReorder(v, 1, 2, pinned, () => false)).toBe(false);
  });
  it('lists the tag menu actions that make sense (F11)', () => {
    expect(multiSelectTagActions(0, 3, false)).toEqual([
      'remove',
      'end',
      'pin',
    ]);
    expect(multiSelectTagActions(1, 3, false)).toEqual([
      'remove',
      'start',
      'end',
      'pin',
    ]);
    expect(multiSelectTagActions(1, 3, true)).toEqual(['remove', 'pin']);
  });
});
