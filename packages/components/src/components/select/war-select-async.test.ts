/* eslint-disable @typescript-eslint/require-await -- stub loaders */
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  $,
  announced,
  create,
  events,
  labels,
  message,
  settle,
  type,
  value,
} from './select-test-kit.js';

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

async function open(props: Record<string, unknown>) {
  const el = await create({ options: [], ...props });
  el.show();
  await settle(el);
  return el;
}

describe('WarSelect async loading', () => {
  it('SELE-A06-F01 loads options on open', async () => {
    const el = await open({ loader: async () => ['One'] });
    expect(labels(el)).toEqual(['One']);
  });
  it('SELE-A06-F02 shows loading in trigger and list', async () => {
    const el = await open({ loader: () => new Promise(() => {}) });
    expect(message(el)).toBe('Loading…');
    expect($(el, 'trigger').getAttribute('aria-busy')).toBe('true');
  });
  it('SELE-A06-F03 sends the query to the server', async () => {
    const loader = vi.fn(async (q: string) => [`hit ${q}`]);
    const el = await open({ loader, searchable: true });
    await type(el, 'ab');
    expect(labels(el)).toEqual(['hit ab']);
  });
  it('SELE-A06-F04 debounces requests', async () => {
    const loader = vi.fn(async () => []);
    const el = await open({ loader, searchable: true, searchDebounce: 100 });
    vi.useFakeTimers();
    await type(el, 'a');
    await type(el, 'ab');
    vi.advanceTimersByTime(100);
    expect(loader).toHaveBeenCalledTimes(2);
  });
  it('SELE-A06-F05 does not request below the minimum', async () => {
    const loader = vi.fn(async () => []);
    const el = await open({ loader, searchable: true, minQueryLength: 3 });
    await type(el, 'ab');
    expect(loader).not.toHaveBeenCalled();
    expect(message(el)).toBe('Type at least 3 characters');
  });
  it('SELE-A06-F06 aborts and ignores stale requests', async () => {
    const signals: AbortSignal[] = [];
    const resolve: ((v: string[]) => void)[] = [];
    const el = await open({
      searchable: true,
      loader: (_: string, c: { signal: AbortSignal }) => {
        signals.push(c.signal);
        return new Promise<string[]>((r) => resolve.push(r));
      },
    });
    await type(el, 'a');
    resolve[1]!(['new']);
    resolve[0]!(['old']);
    await settle(el);
    expect(signals[0]!.aborted).toBe(true);
    expect(labels(el)).toEqual(['new']);
  });
  it('SELE-A06-F07 shows an empty state', async () => {
    const el = await open({ loader: async () => [] });
    expect(message(el)).toBe('No results');
  });
  it('SELE-A06-F08 offers retry after an error', async () => {
    let calls = 0;
    const el = await create({
      options: [],
      loader: async () => {
        if (!calls++) throw new Error('x');
        return ['ok'];
      },
    });
    const errors = events(el, 'war-load-error');
    el.show();
    await settle(el);
    expect(message(el)).toContain('Could not load options');
    expect(errors).toHaveLength(1);
    $(el, 'retry').click();
    await settle(el);
    expect(labels(el)).toEqual(['ok']);
  });
  it('SELE-A06-F09 retries automatically', async () => {
    let calls = 0;
    const el = await open({
      loadRetries: 2,
      retryDelay: 1,
      loader: async () => {
        if (calls++ < 2) throw new Error('x');
        return ['ok'];
      },
    });
    // Wait for the outcome, not for a fixed time: timers slip on a busy runner.
    await vi.waitFor(() => expect(labels(el)).toEqual(['ok']), {
      timeout: 4000,
    });
    expect(calls).toBe(3);
  });
  it('SELE-A06-F10 times out', async () => {
    const el = await open({
      loadTimeout: 5,
      loader: () => new Promise(() => {}),
    });
    await vi.waitFor(
      () => expect(message(el)).toContain('Could not load options'),
      { timeout: 4000 },
    );
  });
  it('SELE-A06-F11 caches by query', async () => {
    const loader = vi.fn(async () => ['a']);
    const el = await open({ loader, cacheResults: true });
    el.hide();
    el.show();
    await settle(el);
    expect(loader).toHaveBeenCalledTimes(1);
  });
  it('SELE-A06-F12 reloads past the cache', async () => {
    const loader = vi.fn(async () => ['a']);
    const el = await open({ loader, cacheResults: true });
    el.reload();
    await settle(el);
    expect(loader).toHaveBeenCalledTimes(2);
  });
  it('SELE-A06-F16 resolves a preset value', async () => {
    const el = await create({
      options: [],
      value: 9,
      resolveValue: async () => ({ value: 9, label: 'Nine' }),
    });
    await settle(el);
    expect(value(el)).toBe('Nine');
  });
  it('SELE-A06-F22 reloads when the parent changes the loader', async () => {
    const el = await open({ loader: async () => ['Cali'] });
    el.loader = async () => ['Lima'];
    await settle(el);
    expect(labels(el)).toEqual(['Lima']);
  });
  it('SELE-A06-F23 shows seed options before loading', async () => {
    const el = await open({
      options: ['seed'],
      loader: () => new Promise(() => {}),
    });
    expect(labels(el)).toEqual(['seed']);
  });
  it('SELE-A13-F15 announces loading and marks busy', async () => {
    const el = await open({ loader: () => new Promise(() => {}) });
    expect(announced(el)).toBe('Loading…');
    expect($(el, 'listbox').getAttribute('aria-busy')).toBe('true');
  });
});
