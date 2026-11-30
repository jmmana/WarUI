import { describe, expect, test, vi } from 'vitest';
import { ValueResolver } from './index.js';

function deferred<T>() {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
const flush = () => new Promise((r) => setTimeout(r, 0));

describe('A01-F14 value resolution', () => {
  test('shows the interim display, then the resolved label', async () => {
    const d = deferred<string>();
    const onResolved = vi.fn();
    const resolver = new ValueResolver<number>({
      resolveValue: () => d.promise,
      onResolved,
    });
    resolver.resolve(812);
    expect(resolver.status).toBe('pending');
    expect(resolver.busy).toBe(true);
    expect(resolver.label).toBe('812');
    d.resolve('Ada Lovelace');
    await flush();
    expect(resolver.status).toBe('resolved');
    expect(resolver.busy).toBe(false);
    expect(resolver.label).toBe('Ada Lovelace');
    expect(onResolved).toHaveBeenCalledWith(812, 'Ada Lovelace');
  });

  test.each([
    ['raw', '812'],
    ['placeholder', 'Looking up…'],
    ['loading', 'Please wait'],
  ] as const)('unresolvedDisplay %s', (unresolvedDisplay, expected) => {
    const resolver = new ValueResolver<number>({
      resolveValue: () => new Promise(() => {}),
      unresolvedDisplay,
      placeholderText: 'Looking up…',
      loadingText: 'Please wait',
    });
    resolver.resolve(812);
    expect(resolver.label).toBe(expected);
  });

  test('discards a stale resolution when the value changed during the lookup', async () => {
    const slow = deferred<string>();
    const fast = deferred<string>();
    const lookups = new Map([
      [1, slow],
      [2, fast],
    ]);
    const resolver = new ValueResolver<number>({
      resolveValue: (v) => lookups.get(v)!.promise,
    });
    resolver.resolve(1);
    resolver.resolve(2);
    fast.resolve('Two');
    await flush();
    slow.resolve('One');
    await flush();
    expect(resolver.label).toBe('Two');
  });

  test('aborts the superseded lookup through its signal', () => {
    const signals: AbortSignal[] = [];
    const resolver = new ValueResolver<number>({
      resolveValue: (_v, signal) => {
        signals.push(signal);
        return new Promise(() => {});
      },
    });
    resolver.resolve(1);
    resolver.resolve(2);
    expect(signals.map((s) => s.aborted)).toEqual([true, false]);
  });

  test('keeps the raw value, exposes the error and reports it on failure', async () => {
    const d = deferred<string>();
    const onError = vi.fn();
    const resolver = new ValueResolver<number>({
      resolveValue: () => d.promise,
      onError,
    });
    resolver.resolve(812);
    const failure = new Error('offline');
    d.reject(failure);
    await flush();
    expect(resolver.status).toBe('error');
    expect(resolver.error).toBe(failure);
    expect(resolver.label).toBe('812');
    expect(onError).toHaveBeenCalledWith(failure, 812);
  });

  test('a synchronous throw is reported like a rejection', async () => {
    const resolver = new ValueResolver<number>({
      resolveValue: () => {
        throw new Error('sync');
      },
    });
    resolver.resolve(1);
    await flush();
    expect(resolver.status).toBe('error');
  });

  test('a null result resolves to the raw value display', async () => {
    const resolver = new ValueResolver<number>({
      resolveValue: () => Promise.resolve(null),
    });
    resolver.resolve(7);
    await flush();
    expect(resolver.status).toBe('resolved');
    expect(resolver.label).toBe('7');
  });

  test('resolving null cancels, and the same pending value is not requested twice', () => {
    const resolveValue = vi.fn(() => new Promise<string>(() => {}));
    const resolver = new ValueResolver<number>({ resolveValue });
    resolver.resolve(5);
    resolver.resolve(5);
    expect(resolveValue).toHaveBeenCalledTimes(1);
    resolver.resolve(null);
    expect(resolver.status).toBe('idle');
    expect(resolver.label).toBe('');
  });

  test('notifies subscribers', async () => {
    const resolver = new ValueResolver<number>({
      resolveValue: () => Promise.resolve('x'),
    });
    const listener = vi.fn();
    resolver.subscribe(listener);
    resolver.resolve(1);
    await flush();
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
