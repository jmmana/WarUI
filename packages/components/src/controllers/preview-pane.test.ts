import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createPreviewLoader,
  previewRegionAttributes,
  resolvePreviewWidth,
  type PreviewState,
} from './preview-pane.js';

function deferred<R>() {
  let resolve!: (value: R) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<R>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const flush = () => Promise.resolve().then(() => Promise.resolve());

describe('createPreviewLoader', () => {
  it('renders the active item through loading to ready', async () => {
    const states: PreviewState<string, string>[] = [];
    const loader = createPreviewLoader<string, string>({
      load: (item) => `content of ${item}`,
      onState: (state) => states.push(state),
      debounceMs: 0,
    });
    loader.show('a');
    await flush();
    expect(states).toEqual([
      { status: 'loading', item: 'a' },
      { status: 'ready', item: 'a', content: 'content of a' },
    ]);
  });

  it('discards responses for earlier items', async () => {
    const pending = new Map<string, ReturnType<typeof deferred<string>>>();
    const states: PreviewState<string, string>[] = [];
    const loader = createPreviewLoader<string, string>({
      load: (item) => {
        const entry = deferred<string>();
        pending.set(item, entry);
        return entry.promise;
      },
      onState: (state) => states.push(state),
      debounceMs: 0,
    });
    loader.show('a');
    loader.show('b');
    pending.get('b')?.resolve('B');
    await flush();
    pending.get('a')?.resolve('A');
    await flush();
    expect(states.at(-1)).toEqual({ status: 'ready', item: 'b', content: 'B' });
    expect(states.some((s) => s.status === 'ready' && s.item === 'a')).toBe(
      false,
    );
  });

  it('aborts the previous request', () => {
    const signals: AbortSignal[] = [];
    const loader = createPreviewLoader<string, string>({
      load: (_item, signal) => {
        signals.push(signal);
        return new Promise<string>(() => undefined);
      },
      onState: () => undefined,
      debounceMs: 0,
    });
    loader.show('a');
    loader.show('b');
    expect(signals[0]?.aborted).toBe(true);
    expect(signals[1]?.aborted).toBe(false);
  });

  it('shows the empty state and cancels pending loads when nothing is active', async () => {
    const states: PreviewState<string, string>[] = [];
    const load = deferred<string>();
    const loader = createPreviewLoader<string, string>({
      load: () => load.promise,
      onState: (state) => states.push(state),
      debounceMs: 0,
    });
    loader.show('a');
    loader.show(undefined);
    load.resolve('late');
    await flush();
    expect(states.at(-1)).toEqual({ status: 'empty' });
  });

  it('falls back to an error state when the loader throws or rejects', async () => {
    const states: PreviewState<string, string>[] = [];
    const loader = createPreviewLoader<string, string>({
      load: (item) => {
        if (item === 'sync') throw new Error('sync failure');
        return Promise.reject(new Error('async failure'));
      },
      onState: (state) => states.push(state),
      debounceMs: 0,
    });
    loader.show('sync');
    await flush();
    expect(states.at(-1)?.status).toBe('error');
    loader.show('async');
    await flush();
    expect(states.at(-1)).toMatchObject({ status: 'error', item: 'async' });
  });

  it('recovers after an error', async () => {
    const states: PreviewState<string, string>[] = [];
    const loader = createPreviewLoader<string, string>({
      load: (item) => {
        if (item === 'bad') throw new Error('bad');
        return item;
      },
      onState: (state) => states.push(state),
      debounceMs: 0,
    });
    loader.show('bad');
    loader.show('good');
    await flush();
    expect(states.at(-1)).toEqual({ status: 'ready', item: 'good', content: 'good' });
  });

  it('stops after dispose', async () => {
    const onState = vi.fn();
    const loader = createPreviewLoader<string, string>({
      load: (item) => item,
      onState,
      debounceMs: 0,
    });
    loader.dispose();
    loader.show('a');
    await flush();
    expect(onState).not.toHaveBeenCalled();
  });

  describe('debounce', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });
    afterEach(() => {
      vi.useRealTimers();
    });

    it('loads only the last item of a rapid sequence', async () => {
      const load = vi.fn((item: string) => item);
      const loader = createPreviewLoader<string, string>({
        load,
        onState: () => undefined,
        debounceMs: 50,
      });
      loader.show('a');
      loader.show('b');
      loader.show('c');
      await vi.advanceTimersByTimeAsync(49);
      expect(load).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(1);
      expect(load).toHaveBeenCalledTimes(1);
      expect(load.mock.calls[0]?.[0]).toBe('c');
    });
  });
});

describe('resolvePreviewWidth', () => {
  it('defaults to 40%', () => {
    expect(resolvePreviewWidth()).toBe('40%');
  });

  it('accepts percentages, pixels and numbers', () => {
    expect(resolvePreviewWidth('50%')).toBe('50%');
    expect(resolvePreviewWidth('320px')).toBe('320px');
    expect(resolvePreviewWidth(280)).toBe('280px');
  });

  it('rejects invalid widths', () => {
    expect(() => resolvePreviewWidth('wide')).toThrow(TypeError);
    expect(() => resolvePreviewWidth('0%')).toThrow(TypeError);
    expect(() => resolvePreviewWidth(-1)).toThrow(RangeError);
  });
});

describe('previewRegionAttributes', () => {
  it('returns a labelled region that is not a tab stop', () => {
    expect(previewRegionAttributes('File preview')).toEqual({
      role: 'region',
      'aria-label': 'File preview',
    });
  });

  it('adds tabindex -1 when focus can be moved into the preview', () => {
    expect(previewRegionAttributes('File preview', true).tabindex).toBe('-1');
  });

  it('requires a label', () => {
    expect(() => previewRegionAttributes('  ')).toThrow(TypeError);
  });
});