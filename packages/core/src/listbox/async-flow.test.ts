import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AsyncSource, RequestTimeoutError } from './index.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const flush = () => vi.advanceTimersByTimeAsync(0);

describe('A04-F02 loading delay', () => {
  it('hides the indicator for fast responses', async () => {
    const changes: boolean[] = [];
    const s = new AsyncSource<string>({
      dataSource: () => new Promise((r) => setTimeout(() => r(['a']), 100)),
      debounceMs: 0,
      loadingDelayMs: 150,
      onLoadingChange: (l) => changes.push(l),
    });
    s.input('a');
    expect(s.loading).toBe(true);
    expect(s.showLoading).toBe(false);
    await vi.advanceTimersByTimeAsync(100);
    expect(s.showLoading).toBe(false);
    expect(changes).toEqual([true, false]);
  });

  it('shows the indicator for slow responses', async () => {
    const s = new AsyncSource<string>({
      dataSource: () => new Promise((r) => setTimeout(() => r(['a']), 500)),
      debounceMs: 0,
      loadingDelayMs: 150,
    });
    s.input('a');
    await vi.advanceTimersByTimeAsync(150);
    expect(s.showLoading).toBe(true);
    await vi.advanceTimersByTimeAsync(400);
    expect(s.showLoading).toBe(false);
  });

  it('falls back to 0 for NaN and fires transitions once on overlap', async () => {
    const changes: boolean[] = [];
    const s = new AsyncSource<string>({
      dataSource: () => new Promise((r) => setTimeout(() => r(['a']), 50)),
      debounceMs: 0,
      loadingDelayMs: Number.NaN,
      onLoadingChange: (l) => changes.push(l),
    });
    s.input('a');
    expect(s.showLoading).toBe(true);
    s.input('ab');
    await vi.advanceTimersByTimeAsync(60);
    expect(changes).toEqual([true, false]);
  });
});

describe('A04-F03 flushPending and onQueryScheduled', () => {
  it('flushes the debounced query immediately', async () => {
    const calls: string[] = [];
    const scheduled: string[] = [];
    const s = new AsyncSource<string>({
      dataSource: (c) => {
        calls.push(c.query);
        return [];
      },
      debounceMs: 300,
      onQueryScheduled: (d) => scheduled.push(d.query),
    });
    s.input('bar');
    s.input('barc');
    expect(scheduled).toEqual(['bar', 'barc']);
    expect(s.flushPending()).toBe(true);
    await flush();
    expect(calls).toEqual(['barc']);
    await vi.advanceTimersByTimeAsync(400);
    expect(calls).toEqual(['barc']);
    expect(s.flushPending()).toBe(false);
  });
});

describe('A04-F05 throttle', () => {
  function setup(opts: { leading?: boolean; trailing?: boolean }) {
    const calls: string[] = [];
    const s = new AsyncSource<string>({
      dataSource: (c) => {
        calls.push(c.query);
        return [];
      },
      debounceMs: 100,
      inputRateMode: 'throttle',
      throttleLeading: opts.leading,
      throttleTrailing: opts.trailing,
    });
    return { s, calls };
  }

  it('runs leading then trailing with the latest text', async () => {
    const { s, calls } = setup({});
    s.input('a');
    await flush();
    s.input('ab');
    s.input('abc');
    await vi.advanceTimersByTimeAsync(100);
    expect(calls).toEqual(['a', 'abc']);
  });

  it('can disable leading', async () => {
    const { s, calls } = setup({ leading: false });
    s.input('a');
    await flush();
    expect(calls).toEqual([]);
    await vi.advanceTimersByTimeAsync(100);
    expect(calls).toEqual(['a']);
  });

  it('can disable trailing', async () => {
    const { s, calls } = setup({ trailing: false });
    s.input('a');
    s.input('ab');
    await vi.advanceTimersByTimeAsync(300);
    expect(calls).toEqual(['a']);
  });
});

describe('A04-F09 automatic retry', () => {
  it('retries with exponential backoff and then succeeds', async () => {
    let n = 0;
    const delays: number[] = [];
    const s = new AsyncSource<string>({
      dataSource: () => {
        n++;
        return n < 3
          ? Promise.reject(new Error('boom'))
          : Promise.resolve(['ok']);
      },
      debounceMs: 0,
      retry: { attempts: 3, baseMs: 100, factor: 2 },
      onRetryAttempt: (d) => delays.push(d.delayMs),
    });
    s.input('a');
    await vi.advanceTimersByTimeAsync(1000);
    expect(s.results).toEqual(['ok']);
    expect(delays).toEqual([100, 200]);
  });

  it('gives up after the attempts and reports one error', async () => {
    const errors: unknown[] = [];
    const s = new AsyncSource<string>({
      dataSource: () => Promise.reject(new Error('boom')),
      debounceMs: 0,
      retry: { attempts: 1, baseMs: 10 },
      onRequestError: (d) => errors.push(d.error),
    });
    s.input('a');
    await vi.advanceTimersByTimeAsync(100);
    expect(s.state).toBe('error');
    expect(errors).toHaveLength(1);
  });

  it('shouldRetry can stop retries', async () => {
    let n = 0;
    const s = new AsyncSource<string>({
      dataSource: () => {
        n++;
        return Promise.reject(new Error('400'));
      },
      debounceMs: 0,
      retry: { attempts: 5, baseMs: 10, shouldRetry: () => false },
    });
    s.input('a');
    await vi.advanceTimersByTimeAsync(500);
    expect(n).toBe(1);
  });

  it('a new query cancels pending retries', async () => {
    let n = 0;
    const s = new AsyncSource<string>({
      dataSource: (c) => {
        n++;
        return c.query === 'a' ? Promise.reject(new Error('x')) : ['b'];
      },
      debounceMs: 0,
      retry: { attempts: 3, baseMs: 100 },
    });
    s.input('a');
    await flush();
    s.input('b');
    await vi.advanceTimersByTimeAsync(1000);
    expect(s.results).toEqual(['b']);
    expect(n).toBe(2);
  });
});

describe('A04-F10 timeout', () => {
  it('fails slow requests and aborts their signal', async () => {
    let signal: AbortSignal | undefined;
    const s = new AsyncSource<string>({
      dataSource: (c) => {
        signal = c.signal;
        return new Promise<string[]>(() => undefined);
      },
      debounceMs: 0,
      timeoutMs: 200,
    });
    s.input('a');
    await vi.advanceTimersByTimeAsync(200);
    expect(s.state).toBe('error');
    expect(s.error).toBeInstanceOf(RequestTimeoutError);
    expect(signal?.aborted).toBe(true);
  });

  it('does not fire when the request is fast', async () => {
    const s = new AsyncSource<string>({
      dataSource: () => ['a'],
      debounceMs: 0,
      timeoutMs: 200,
    });
    s.input('a');
    await vi.advanceTimersByTimeAsync(500);
    expect(s.state).toBe('ready');
  });
});

describe('A04-F19 in-flight dedupe', () => {
  it('reuses the in-flight request for the same query', async () => {
    let n = 0;
    const s = new AsyncSource<string>({
      dataSource: () => {
        n++;
        return new Promise((r) => setTimeout(() => r(['a']), 50));
      },
      debounceMs: 0,
    });
    s.input('a');
    s.input('A ');
    await vi.advanceTimersByTimeAsync(60);
    expect(n).toBe(1);
    expect(s.results).toEqual(['a']);
  });

  it('can be disabled and retry bypasses it', async () => {
    let n = 0;
    const s = new AsyncSource<string>({
      dataSource: () => {
        n++;
        return new Promise((r) => setTimeout(() => r(['a']), 50));
      },
      debounceMs: 0,
      dedupe: false,
    });
    s.input('a');
    s.input('a');
    expect(n).toBe(2);
    s.retry();
    expect(n).toBe(3);
    await vi.advanceTimersByTimeAsync(60);
  });
});

describe('A04-F20 announcements', () => {
  it('announces state changes once, with the loading delay respected', async () => {
    const said: string[] = [];
    const s = new AsyncSource<string>({
      dataSource: (c) =>
        new Promise((r) =>
          setTimeout(() => r(c.query === 'z' ? [] : ['a', 'b']), 300),
        ),
      debounceMs: 0,
      loadingDelayMs: 100,
      onAnnounce: (t) => said.push(t),
    });
    s.input('a');
    await vi.advanceTimersByTimeAsync(400);
    expect(said).toEqual(['Loading…', '2 results available']);
    s.input('z');
    await vi.advanceTimersByTimeAsync(400);
    expect(said.at(-1)).toBe('No results');
    expect(s.announcement).toBe('No results');
  });

  it('supports custom messages', async () => {
    const said: string[] = [];
    const s = new AsyncSource<string>({
      dataSource: () => ['a'],
      debounceMs: 0,
      messages: { results: (n) => `${n} resultado` },
      onAnnounce: (t) => said.push(t),
    });
    s.input('a');
    await flush();
    expect(said).toEqual(['Loading…', '1 resultado']);
  });
});
