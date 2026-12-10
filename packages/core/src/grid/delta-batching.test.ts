import { describe, expect, it } from 'vitest';
import { afterEach, vi } from 'vitest';
import { createDeltaBatcher } from './delta-batching.js';
import type { StreamDelta } from './delta-streaming.js';

afterEach(() => vi.useRealTimers());
interface R {
  id: string;
  v: number;
}

function setup(options: { interval?: number; maxPending?: number } = {}) {
  vi.useFakeTimers();
  const flushes: StreamDelta<R>[][] = [];
  const b = createDeltaBatcher<R>({
    getId: (r) => r.id,
    onFlush: (d) => flushes.push(d),
    ...options,
  });
  return { b, flushes };
}

describe('delta batching', () => {
  it('merges updates and flushes once per interval', () => {
    const { b, flushes } = setup({ interval: 100 });
    b.push({ type: 'update', id: 'a', changes: { v: 1 } });
    b.push({ type: 'update', id: 'a', changes: { v: 2 } });
    b.push({ type: 'update', id: 'b', changes: { v: 9 } });
    expect(b.pending).toBe(2);
    vi.advanceTimersByTime(100);
    expect(flushes).toEqual([
      [
        { type: 'update', id: 'a', changes: { v: 2 } },
        { type: 'update', id: 'b', changes: { v: 9 } },
      ],
    ]);
    expect(b.saved).toBe(1);
  });
  it('cancels add then remove and folds update into add', () => {
    const { b, flushes } = setup();
    b.push({ type: 'add', row: { id: 'x', v: 1 } });
    b.push({ type: 'remove', id: 'x' });
    b.push({ type: 'add', row: { id: 'y', v: 1 } });
    b.push({ type: 'update', id: 'y', changes: { v: 5 } });
    b.flush();
    expect(flushes).toEqual([
      [{ type: 'add', row: { id: 'y', v: 5 }, index: undefined }],
    ]);
  });
  it('keeps only the remove after updates and turns remove then add into an update', () => {
    const { b, flushes } = setup();
    b.push({ type: 'update', id: 'a', changes: { v: 1 } });
    b.push({ type: 'remove', id: 'a' });
    b.push({ type: 'remove', id: 'b' });
    b.push({ type: 'add', row: { id: 'b', v: 3 } });
    b.flush();
    expect(flushes[0]).toEqual([
      { type: 'remove', id: 'a' },
      { type: 'update', id: 'b', changes: { id: 'b', v: 3 } },
    ]);
  });
  it('flushes early under backpressure and when disposed stops the timer', () => {
    const { b, flushes } = setup({ maxPending: 2 });
    b.push({ type: 'remove', id: 'a' });
    b.push({ type: 'remove', id: 'b' });
    expect(flushes).toHaveLength(1);
    b.push({ type: 'remove', id: 'c' });
    b.dispose();
    vi.advanceTimersByTime(1000);
    expect(flushes).toHaveLength(1);
  });
});
