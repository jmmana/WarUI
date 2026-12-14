import { describe, expect, it } from 'vitest';
import { RequestLimiterFull, createRequestLimiter } from './request-limiter.js';

const deferred = <T>() => {
  let resolve!: (v: T) => void;
  const promise = new Promise<T>((r) => (resolve = r));
  return { promise, resolve };
};

describe('request limiter', () => {
  it('runs at most N tasks and keeps order', async () => {
    const limiter = createRequestLimiter({ maxConcurrent: 2 });
    const order: number[] = [];
    const gates = [deferred<void>(), deferred<void>(), deferred<void>()];
    const results = gates.map((g, i) =>
      limiter.run(async () => {
        order.push(i);
        await g.promise;
        return i;
      }),
    );
    await Promise.resolve();
    expect(limiter.running).toBe(2);
    expect(limiter.queued).toBe(1);
    expect(order).toEqual([0, 1]);
    gates[0]!.resolve();
    await results[0];
    await Promise.resolve();
    expect(order).toEqual([0, 1, 2]);
    gates[1]!.resolve();
    gates[2]!.resolve();
    expect(await Promise.all(results)).toEqual([0, 1, 2]);
    expect(limiter.running).toBe(0);
  });
  it('rejects when the queue is full', async () => {
    const limiter = createRequestLimiter({ maxConcurrent: 1, maxQueue: 1 });
    const gate = deferred<void>();
    const a = limiter.run(() => gate.promise);
    const b = limiter.run(() => Promise.resolve());
    await expect(limiter.run(() => Promise.resolve())).rejects.toBeInstanceOf(
      RequestLimiterFull,
    );
    gate.resolve();
    await a;
    await b;
  });
  it('drops queued tasks that abort and passes the signal to running ones', async () => {
    const limiter = createRequestLimiter({ maxConcurrent: 1 });
    const gate = deferred<void>();
    const first = limiter.run(() => gate.promise);
    const controller = new AbortController();
    const queued = limiter.run(
      () => Promise.resolve('never'),
      controller.signal,
    );
    controller.abort();
    await expect(queued).rejects.toBeDefined();
    expect(limiter.queued).toBe(0);
    gate.resolve();
    await first;
    const c2 = new AbortController();
    const seen = limiter.run((s) => Promise.resolve(s.aborted), c2.signal);
    expect(await seen).toBe(false);
  });
  it('keeps going after a failing task', async () => {
    const limiter = createRequestLimiter({ maxConcurrent: 1 });
    await expect(
      limiter.run(() => Promise.reject(new Error('x'))),
    ).rejects.toThrow('x');
    expect(await limiter.run(() => Promise.resolve(7))).toBe(7);
  });
});
