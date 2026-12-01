import { describe, expect, it } from 'vitest';
import {
  createResolvedModeNotifier,
  ignoresOpenState,
  resolveMode,
  type PresentationMode,
  type ResponsiveMode,
} from './responsive-mode.js';

const map: ResponsiveMode = { base: 'sheet', md: 'drawer', lg: 'modal' };

describe('resolveMode', () => {
  it('is mobile-first', () => {
    expect(resolveMode(map, { width: 320 })).toBe('sheet');
    expect(resolveMode(map, { width: 767 })).toBe('sheet');
    expect(resolveMode(map, { width: 768 })).toBe('drawer');
    expect(resolveMode(map, { width: 1023 })).toBe('drawer');
    expect(resolveMode(map, { width: 1024 })).toBe('modal');
    expect(resolveMode(map, { width: 4000 })).toBe('modal');
  });

  it('uses the base mode without a width (server-side rendering)', () => {
    expect(resolveMode(map)).toBe('sheet');
    expect(resolveMode(map, { width: Number.NaN })).toBe('sheet');
  });

  it('accepts custom breakpoints', () => {
    const options = { breakpoints: { md: 500, lg: 700 } };
    expect(resolveMode(map, { ...options, width: 600 })).toBe('drawer');
    expect(resolveMode(map, { ...options, width: 700 })).toBe('modal');
  });

  it('falls back to modal when there is no base entry', () => {
    expect(resolveMode({ lg: 'drawer' }, { width: 100 })).toBe('modal');
    expect(resolveMode({ lg: 'drawer' }, { width: 2000 })).toBe('drawer');
  });

  it('accepts a single fixed mode', () => {
    expect(resolveMode('inline', { width: 10 })).toBe('inline');
  });

  it('lets a coarse pointer override the width', () => {
    expect(
      resolveMode(map, { width: 2000, pointer: 'coarse', coarseMode: 'drawer' }),
    ).toBe('drawer');
    expect(
      resolveMode(map, { width: 2000, pointer: 'fine', coarseMode: 'drawer' }),
    ).toBe('modal');
    expect(resolveMode(map, { width: 2000, pointer: 'coarse' })).toBe('modal');
  });
});

describe('ignoresOpenState', () => {
  it('is true only for inline', () => {
    expect(ignoresOpenState('inline')).toBe(true);
    expect(ignoresOpenState('modal')).toBe(false);
  });
});

function manualTimer() {
  let callback: (() => void) | undefined;
  return {
    setTimer: (fn: () => void) => {
      callback = fn;
      return 1;
    },
    clearTimer: () => {
      callback = undefined;
    },
    fire: () => {
      const fn = callback;
      callback = undefined;
      fn?.();
    },
    get pending() {
      return callback !== undefined;
    },
  };
}

describe('createResolvedModeNotifier', () => {
  it('commits the last candidate once after the debounce', () => {
    const timer = manualTimer();
    const seen: [PresentationMode, PresentationMode][] = [];
    const n = createResolvedModeNotifier('sheet', {
      ...timer,
      onChange: (m, p) => seen.push([m, p]),
    });
    n.update('drawer');
    n.update('modal');
    expect(n.current).toBe('sheet');
    expect(seen).toEqual([]);
    timer.fire();
    expect(n.current).toBe('modal');
    expect(seen).toEqual([['modal', 'sheet']]);
  });

  it('emits nothing when the mode returns before the timer fires', () => {
    const timer = manualTimer();
    let count = 0;
    const n = createResolvedModeNotifier('sheet', { ...timer, onChange: () => count++ });
    n.update('drawer');
    n.update('sheet');
    expect(timer.pending).toBe(false);
    timer.fire();
    expect(count).toBe(0);
  });

  it('applies changes immediately when debounce is 0', () => {
    let count = 0;
    const n = createResolvedModeNotifier('sheet', {
      debounceMs: 0,
      onChange: () => count++,
    });
    n.update('drawer');
    n.update('drawer');
    expect(n.current).toBe('drawer');
    expect(count).toBe(1);
  });

  it('does not fire after dispose', () => {
    const timer = manualTimer();
    let count = 0;
    const n = createResolvedModeNotifier('sheet', { ...timer, onChange: () => count++ });
    n.update('modal');
    n.dispose();
    timer.fire();
    expect(count).toBe(0);
  });
});