import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AsyncSource, OfflineError } from './index.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const tick = (ms = 0) => vi.advanceTimersByTimeAsync(ms);

describe('A04-F15 stale-while-revalidate', () => {
  it('shows the previous results while revalidating', async () => {
    let version = 1;
    const s = new AsyncSource<string>({
      dataSource: () =>
        new Promise((r) => setTimeout(() => r([`v${version}`]), 100)),
      debounceMs: 0,
      staleWhileRevalidate: true,
    });
    s.input('a');
    await tick(100);
    expect(s.results).toEqual(['v1']);
    version = 2;
    s.input('b');
    await tick(100);
    s.input('a');
    expect(s.results).toEqual(['v1']);
    expect(s.revalidating).toBe(true);
    expect(s.loading).toBe(false);
    await tick(100);
    expect(s.results).toEqual(['v2']);
    expect(s.revalidating).toBe(false);
  });

  it('keeps stale results when revalidation fails', async () => {
    let fail = false;
    const s = new AsyncSource<string>({
      dataSource: () =>
        fail ? Promise.reject(new Error('x')) : Promise.resolve(['ok']),
      debounceMs: 0,
      staleWhileRevalidate: true,
    });
    s.input('a');
    await tick();
    fail = true;
    s.input('b');
    await tick();
    s.input('a');
    await tick();
    expect(s.state).toBe('error');
    expect(s.results).toEqual(['ok']);
    expect(s.revalidating).toBe(false);
  });
});

describe('A04-F16 prefetch', () => {
  it('fills the cache without changing state', async () => {
    const calls: string[] = [];
    const s = new AsyncSource<string>({
      dataSource: (c) => {
        calls.push(c.query);
        return ['x'];
      },
      debounceMs: 0,
      cache: true,
    });
    s.prefetch('abc');
    s.prefetch('abc');
    await tick();
    expect(s.state).toBe('idle');
    expect(calls).toEqual(['abc']);
    s.input('abc');
    expect(s.results).toEqual(['x']);
    expect(calls).toEqual(['abc']);
  });

  it('does nothing without a cache', async () => {
    const dataSource = vi.fn(() => ['x']);
    const s = new AsyncSource<string>({ dataSource, debounceMs: 0 });
    s.prefetch('abc');
    await tick();
    expect(dataSource).not.toHaveBeenCalled();
  });
});

describe('A04-F17 prefix refinement', () => {
  const refine = (items: readonly string[], q: string) =>
    items.filter((i) => i.toLowerCase().includes(q.toLowerCase()));

  it('narrows locally when the previous results were complete', async () => {
    const dataSource = vi.fn(() => ['barcelona', 'baracoa', 'bari']);
    const s = new AsyncSource<string>({ dataSource, debounceMs: 0, refine });
    s.input('bar');
    await tick();
    s.input('barc');
    expect(dataSource).toHaveBeenCalledTimes(1);
    expect(s.results).toEqual(['barcelona']);
    s.input('barcx');
    expect(s.state).toBe('empty');
  });

  it('fetches when the previous results had more pages', async () => {
    const dataSource = vi.fn(() => ({ items: ['bar1'], nextCursor: 'c' }));
    const s = new AsyncSource<string>({ dataSource, debounceMs: 0, refine });
    s.input('bar');
    await tick();
    s.input('barc');
    await tick();
    expect(dataSource).toHaveBeenCalledTimes(2);
  });

  it('fetches when the query is not an extension', async () => {
    const dataSource = vi.fn(() => ['a']);
    const s = new AsyncSource<string>({ dataSource, debounceMs: 0, refine });
    s.input('bar');
    await tick();
    s.input('foo');
    await tick();
    expect(dataSource).toHaveBeenCalledTimes(2);
  });
});

describe('A04-F23 offline', () => {
  it('serves cached results while offline', async () => {
    let offline = false;
    const s = new AsyncSource<string>({
      dataSource: () => ['a'],
      debounceMs: 0,
      cache: true,
      isOffline: () => offline,
    });
    s.input('q');
    await tick();
    offline = true;
    s.input('x');
    expect(s.state).toBe('error');
    expect(s.error).toBeInstanceOf(OfflineError);
    s.input('q');
    expect(s.results).toEqual(['a']);
    expect(s.offlineFallback).toBe(true);
    offline = false;
    s.refresh();
    await tick();
    expect(s.offlineFallback).toBe(false);
  });
});

describe('A04-F26 adaptive debounce', () => {
  it('follows observed latency within bounds', async () => {
    const s = new AsyncSource<string>({
      dataSource: () => new Promise((r) => setTimeout(() => r(['a']), 400)),
      debounceMs: 100,
      adaptiveDebounce: { minMs: 50, maxMs: 300, factor: 0.5 },
    });
    expect(s.effectiveDebounceMs).toBe(100);
    s.input('a');
    await tick(100);
    await tick(400);
    expect(s.effectiveDebounceMs).toBe(200);
  });

  it('clamps to the maximum', async () => {
    const s = new AsyncSource<string>({
      dataSource: () => new Promise((r) => setTimeout(() => r(['a']), 2000)),
      debounceMs: 100,
      adaptiveDebounce: { minMs: 50, maxMs: 300 },
    });
    s.input('a');
    await tick(2200);
    expect(s.effectiveDebounceMs).toBe(300);
  });
});
