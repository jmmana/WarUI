import { describe, expect, it } from 'vitest';
import { createAsyncComputed } from './async-computed.js';

const deferred = <T>() => {
  let resolve!: (v: T) => void;
  let reject!: (e: Error) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

describe('async computed', () => {
  it('aborts the earlier lookup when the input changes', async () => {
    const calls: {
      input: string;
      d: ReturnType<typeof deferred<string>>;
      signal: AbortSignal;
    }[] = [];
    const c = createAsyncComputed<string, string>({
      load: (input, signal) => {
        const d = deferred<string>();
        calls.push({ input, d, signal });
        return d.promise;
      },
    });
    const first = c.request('r1', 'A1');
    await Promise.resolve();
    const second = c.request('r1', 'A2');
    await Promise.resolve();
    expect(calls[0]!.signal.aborted).toBe(true);
    calls[0]!.d.resolve('old');
    calls[1]!.d.resolve('new');
    await Promise.all([first, second]);
    expect(c.value('r1')).toBe('new');
  });
  it('fails, retries and respects the concurrency limit', async () => {
    let live = 0;
    let peak = 0;
    let fail = true;
    const c = createAsyncComputed<number, number>({
      maxConcurrent: 2,
      load: async (n) => {
        live++;
        peak = Math.max(peak, live);
        await Promise.resolve();
        live--;
        if (fail && n === 0) throw new Error('boom');
        return n * 2;
      },
    });
    await Promise.all([0, 1, 2, 3].map((n) => c.request(`c${n}`, n)));
    expect(peak).toBeLessThanOrEqual(2);
    expect(c.state('c0')).toEqual({ status: 'failed', error: 'boom' });
    fail = false;
    await c.retry('c0');
    expect(c.value('c0')).toBe(0);
    expect(c.value('c3')).toBe(6);
    expect(c.running()).toBe(0);
  });
  it('holds results for review until approved', async () => {
    const c = createAsyncComputed<string, string>({
      review: true,
      load: (s) => Promise.resolve(s.toUpperCase()),
    });
    await c.request('k', 'abc');
    expect(c.state('k')).toEqual({ status: 'review', value: 'ABC' });
    expect(c.value('k')).toBeUndefined();
    expect(c.approve('k')).toBe(true);
    expect(c.value('k')).toBe('ABC');
    expect(c.approve('k')).toBe(false);
  });
});
