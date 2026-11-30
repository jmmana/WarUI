import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Visibility, type VisibilityPhase } from './visibility.js';

describe('Visibility', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('resolves open after the animation duration', async () => {
    const visibility = new Visibility(() => 100);
    let done = false;
    void visibility.set(true).then(() => (done = true));
    expect(visibility.phase).toBe('opening');
    await vi.advanceTimersByTimeAsync(99);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(done).toBe(true);
    expect(visibility.phase).toBe('open');
  });

  it('resolves close after the animation duration', async () => {
    const visibility = new Visibility(() => 100);
    visibility.reset(true);
    let done = false;
    void visibility.set(false).then(() => (done = true));
    expect(visibility.phase).toBe('closing');
    await vi.advanceTimersByTimeAsync(100);
    expect(done).toBe(true);
    expect(visibility.phase).toBe('closed');
  });

  it('is idempotent when the state does not change', async () => {
    const phases: VisibilityPhase[] = [];
    const visibility = new Visibility(
      () => 100,
      (phase) => phases.push(phase),
    );
    visibility.reset(true);
    phases.length = 0;
    await visibility.set(true);
    expect(phases).toEqual([]);
    expect(visibility.phase).toBe('open');
  });

  it('shares one settle point for repeated requests during a transition', async () => {
    const visibility = new Visibility(() => 100);
    const first = visibility.set(true);
    const second = visibility.set(true);
    await vi.advanceTimersByTimeAsync(100);
    await expect(Promise.all([first, second])).resolves.toBeDefined();
    expect(visibility.phase).toBe('open');
  });

  it('reverses a running transition for the progress already made', async () => {
    const visibility = new Visibility(() => 100);
    const opening = visibility.set(true);
    await vi.advanceTimersByTimeAsync(40);
    const closing = visibility.set(false);
    expect(visibility.phase).toBe('closing');
    await vi.advanceTimersByTimeAsync(39);
    expect(visibility.phase).toBe('closing');
    await vi.advanceTimersByTimeAsync(1);
    expect(visibility.phase).toBe('closed');
    await Promise.all([opening, closing]);
  });

  it('survives rapid alternating requests', async () => {
    const visibility = new Visibility(() => 100);
    void visibility.set(true);
    void visibility.set(false);
    void visibility.set(true);
    void visibility.set(false);
    await vi.advanceTimersByTimeAsync(200);
    expect(visibility.phase).toBe('closed');
    expect(visibility.isOpen).toBe(false);
  });

  it('settles synchronously when the duration is zero', async () => {
    const visibility = new Visibility(() => 0);
    const promise = visibility.set(true);
    expect(visibility.phase).toBe('open');
    await promise;
  });

  it('finish() completes a running transition and resolves waiters', async () => {
    const visibility = new Visibility(() => 100);
    const promise = visibility.set(true);
    visibility.finish();
    await promise;
    expect(visibility.phase).toBe('open');
  });
});