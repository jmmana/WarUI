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

describe('content safety', () => {
  const make = (config = {}) =>
    createToaster({
      id: `safe${++n}`,
      bufferBeforeMount: false,
      ...config,
    });
  const unsafe =
    '<b>bold</b> <a href="javascript:alert(1)" onclick="x()">x</a><img src=x onerror=alert(1)><script>alert(1)</script>';

  it('keeps text mode literal', () => {
    const store = make();
    store.show(unsafe);
    expect(store.getSnapshot()[0]?.message).toBe(unsafe);
  });

  it('sanitizes html mode with the allowlist and reports what it removed', () => {
    const store = make();
    const seen: unknown[] = [];
    store.onSecurity((e) => seen.push(e));
    store.show(unsafe, { contentMode: 'html' });
    const node = store.getSnapshot()[0]?.message as HTMLElement;
    expect(node.querySelector('b')?.textContent).toBe('bold');
    expect(node.querySelector('script, img')).toBeNull();
    expect(node.querySelector('a')?.hasAttribute('href')).toBe(false);
    expect(node.querySelector('a')?.hasAttribute('onclick')).toBe(false);
    expect(seen).toMatchObject([
      { type: 'sanitized', detail: expect.arrayContaining(['<script>']) },
    ]);
  });

  it('refuses html mode when the sanitizer is disabled', () => {
    const store = make();
    const seen: string[] = [];
    store.onSecurity((e) => seen.push(e.type));
    store.show('<b>x</b>', { contentMode: 'html', sanitize: null });
    expect(store.getSnapshot()[0]?.message).toBe('<b>x</b>');
    expect(seen).toEqual(['sanitize-missing']);
  });

  it('falls back to text when a custom sanitizer throws', () => {
    const onSanitizeError = vi.fn();
    const store = make({ onSanitizeError });
    const seen: string[] = [];
    store.onSecurity((e) => seen.push(e.type));
    store.show('<i>x</i>', {
      contentMode: 'html',
      sanitize: () => {
        throw new Error('boom');
      },
    });
    expect(store.getSnapshot()[0]?.message).toBe('<i>x</i>');
    expect(onSanitizeError).toHaveBeenCalledOnce();
    expect(seen).toEqual(['sanitize-error']);
  });

  it('still allowlists the output of a custom sanitizer', () => {
    const store = make();
    store.show('x', {
      contentMode: 'html',
      sanitize: (html) => `<em>${html}</em><script>1</script>`,
    });
    const node = store.getSnapshot()[0]?.message as HTMLElement;
    expect(node.innerHTML).toBe('<em>x</em>');
  });

  it('blocks unsafe action links', () => {
    const store = make();
    const seen: string[] = [];
    store.onSecurity((e) => seen.push(String(e.detail)));
    store.show('x', {
      actions: [
        { id: 'a', label: 'Bad', href: ' jav\tascript:alert(1)' },
        { id: 'b', label: 'Good', href: 'https://example.com' },
        { id: 'c', label: 'Local', href: '/docs' },
      ],
    });
    const actions = store.getSnapshot()[0]?.actions;
    expect(actions?.map((a) => a.href)).toEqual([
      undefined,
      'https://example.com',
      '/docs',
    ]);
    expect(seen).toEqual([' jav\tascript:alert(1)']);
  });
});
