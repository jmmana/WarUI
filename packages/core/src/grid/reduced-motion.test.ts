import { describe, expect, it } from 'vitest';
import {
  flashStyle,
  motionDuration,
  onReducedMotionChange,
  prefersReducedMotion,
  resolveScrollBehavior,
} from './reduced-motion.js';

function fakeWindow(initial: boolean) {
  const listeners = new Set<(e: { matches: boolean }) => void>();
  let matches = initial;
  const query = {
    get matches() {
      return matches;
    },
    addEventListener: (_: string, l: (e: { matches: boolean }) => void) =>
      listeners.add(l),
    removeEventListener: (_: string, l: (e: { matches: boolean }) => void) =>
      listeners.delete(l),
  };
  return {
    win: { matchMedia: () => query } as unknown as Window,
    set(v: boolean) {
      matches = v;
      listeners.forEach((l) => l({ matches: v }));
    },
    listeners,
  };
}

describe('reduced motion', () => {
  it('reads the preference', () => {
    expect(prefersReducedMotion(fakeWindow(true).win)).toBe(true);
    expect(prefersReducedMotion(fakeWindow(false).win)).toBe(false);
    expect(prefersReducedMotion(undefined)).toBe(false);
  });
  it('subscribes and unsubscribes', () => {
    const f = fakeWindow(false);
    const seen: boolean[] = [];
    const off = onReducedMotionChange((v) => seen.push(v), f.win);
    f.set(true);
    off();
    f.set(false);
    expect(seen).toEqual([true]);
    expect(f.listeners.size).toBe(0);
  });
  it('resolves scroll behaviour, durations and flashes', () => {
    expect(resolveScrollBehavior('smooth', false)).toBe('smooth');
    expect(resolveScrollBehavior('smooth', true)).toBe('instant');
    expect(resolveScrollBehavior('auto', false)).toBe('instant');
    expect(motionDuration(200, true)).toBe(0);
    expect(motionDuration(200, false)).toBe(200);
    expect(motionDuration(-5, false)).toBe(0);
    expect(flashStyle(true)).toBe('outline');
    expect(flashStyle(false)).toBe('animation');
  });
});
