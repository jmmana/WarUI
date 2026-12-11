import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildUrl, RemoteController } from './bar-chart-remote.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('remote adapter', () => {
  it('builds the url from params', () => {
    expect(buildUrl({ url: '/s', params: { year: 2024, a: 'b c' } })).toBe(
      '/s?year=2024&a=b+c',
    );
    expect(buildUrl({ url: '/s?x=1', params: { y: 2 } })).toBe('/s?x=1&y=2');
  });
  it('makes no request unless configured and sends one after the debounce', async () => {
    const fetch = vi.fn(() => Promise.resolve({ items: [{ a: 1 }] }));
    const setData = vi.fn();
    const events: string[] = [];
    const c = new RemoteController({
      setData,
      emit: (n) => void events.push(n),
    });
    c.configure(undefined);
    await vi.advanceTimersByTimeAsync(500);
    expect(fetch).not.toHaveBeenCalled();
    const base = {
      url: '/s',
      debounceMs: 100,
      fetch,
      transformResponse: (b: unknown) => (b as { items: unknown[] }).items,
    };
    c.configure({ ...base, params: { year: 2023 } });
    c.configure({ ...base, params: { year: 2024 } });
    await vi.advanceTimersByTimeAsync(150);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith('/s?year=2024', expect.anything());
    expect(setData).toHaveBeenCalledWith([{ a: 1 }]);
  });
  it('aborted requests never update the chart', async () => {
    let release: (v: unknown) => void = () => {};
    const fetch = vi.fn(() => new Promise((r) => (release = r)));
    const setData = vi.fn();
    const events: string[] = [];
    const c = new RemoteController({
      setData,
      emit: (n) => void events.push(n),
    });
    c.configure({ url: '/s', fetch });
    await vi.advanceTimersByTimeAsync(1);
    c.abort();
    release([{ a: 1 }]);
    await vi.advanceTimersByTimeAsync(1);
    expect(setData).not.toHaveBeenCalled();
    expect(events).toContain('remote-abort');
  });
});
