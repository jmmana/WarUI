import { afterEach, describe, expect, it, vi } from 'vitest';
import { createToaster } from './toast-store.js';
import type { WarToastTimerEvent } from './toast-store.js';
import { createVirtualClock } from './toast-testing.js';

let n = 0;

describe('timers and clock', () => {
  afterEach(() => vi.useRealTimers());

  it('runs on an injected clock, not on real timers', () => {
    const clock = createVirtualClock();
    const store = createToaster({
      id: `clock${++n}`,
      bufferBeforeMount: false,
      enterDuration: 0,
      exitDuration: 0,
      clock,
    });
    const handle = store.show('Hi', { duration: 5000 });
    clock.advance(4999);
    expect(handle.isActive()).toBe(true);
    clock.advance(1);
    expect(handle.isActive()).toBe(false);
  });

  it('reports timer lifecycle events in order', () => {
    const clock = createVirtualClock();
    const events: WarToastTimerEvent[] = [];
    const store = createToaster({
      id: `timer${++n}`,
      bufferBeforeMount: false,
      enterDuration: 0,
      exitDuration: 0,
      clock,
      onTimer: (event) => events.push(event),
    });
    const handle = store.show('Hi', { duration: 1000 });
    clock.advance(400);
    store.pause(handle.id);
    store.resume(handle.id);
    handle.update({ duration: 2000 });
    clock.advance(2000);
    expect(events.map((e) => e.type)).toEqual([
      'start',
      'pause',
      'resume',
      'reset',
      'timeout',
    ]);
    expect(events[1]?.remaining).toBe(600);
  });

  it('records the duration pipeline with debugTiming', () => {
    const store = createToaster({
      id: `trace${++n}`,
      bufferBeforeMount: false,
      debugTiming: true,
      durationScale: 2,
      maxDuration: 6000,
    });
    const { id } = store.show('Hi', { duration: 4000 });
    const trace = store.getTimingTrace(id);
    expect(trace.map((s) => s.step)).toEqual([
      'requested',
      'type',
      'scale',
      'clamp',
      'final',
    ]);
    expect(trace.at(-1)?.value).toBe(6000);
  });

  it('multiplies durations under reduced motion', () => {
    const store = createToaster({
      id: `rm${++n}`,
      bufferBeforeMount: false,
      reducedMotion: 'always',
      reducedMotionDurationMultiplier: 1.5,
    });
    expect(store.show('Hi', { duration: 4000 }).id).toBeTruthy();
    expect(store.getSnapshot()[0]?.duration).toBe(6000);
    const normal = createToaster({
      id: `rm${++n}`,
      bufferBeforeMount: false,
      reducedMotion: 'never',
      reducedMotionDurationMultiplier: 1.5,
    });
    normal.show('Hi', { duration: 4000 });
    expect(normal.getSnapshot()[0]?.duration).toBe(4000);
  });

  it('follows the media query in auto mode', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const store = createToaster({
      id: `rm${++n}`,
      reducedMotion: 'auto',
    });
    expect(store.isReducedMotion()).toBe(true);
    vi.unstubAllGlobals();
  });
});

describe('testing helpers', () => {
  it('advances and flushes a virtual clock', async () => {
    const {
      createVirtualClock,
      advanceToastTimers,
      flushToasts,
      waitForToastIdle,
    } = await import('./toast-testing.js');
    const clock = createVirtualClock();
    const store = createToaster({
      id: `helpers${++n}`,
      bufferBeforeMount: false,
      enterDuration: 0,
      exitDuration: 100,
      clock,
    });
    const handle = store.show('Hi', { duration: 1000 });
    advanceToastTimers(999);
    expect(handle.isActive()).toBe(true);
    advanceToastTimers(1);
    expect(store.getSnapshot()[0]?.state).toBe('exiting');
    expect(flushToasts()).toBe(100);
    expect(store.getSnapshot()).toHaveLength(0);
    store.show('Again', { duration: 500 });
    await waitForToastIdle(store);
    expect(clock.pending).toBe(0);
  });
});
