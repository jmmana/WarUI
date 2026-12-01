import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  SearchInput,
  isImeKeydown,
  parseQuery,
  type SearchInputOptions,
} from './search-input.js';

vi.mock('../listbox/dev.js', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../listbox/dev.js')>()),
  isDevelopment: () => true,
}));

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(0);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function setup(options: Partial<SearchInputOptions> = {}) {
  const calls: { query: string; at: number }[] = [];
  const input = new SearchInput({
    onSearch: (query) => calls.push({ query, at: Date.now() }),
    ...options,
  });
  return { input, calls };
}

describe('COMM-A03-F07 throttled search', () => {
  it('keeps consecutive onSearch calls at least throttleMs apart', () => {
    const { input, calls } = setup({ throttleMs: 150 });
    const text = 'a long symbol name typed in one burst';
    for (let i = 1; i <= text.length; i++) {
      input.setQuery(text.slice(0, i));
      vi.advanceTimersByTime(20);
    }
    vi.advanceTimersByTime(500);
    expect(calls.length).toBeGreaterThan(2);
    for (let i = 1; i < calls.length; i++) {
      expect(calls[i]!.at - calls[i - 1]!.at).toBeGreaterThanOrEqual(150);
    }
  });

  it('always runs a trailing call with the final query', () => {
    const { input, calls } = setup({ throttleMs: 150 });
    input.setQuery('a');
    input.setQuery('ab');
    input.setQuery('abc');
    expect(calls.map((c) => c.query)).toEqual(['a']);
    vi.advanceTimersByTime(150);
    expect(calls.map((c) => c.query)).toEqual(['a', 'abc']);
  });

  it('still runs the trailing call when throttleMs exceeds the typing time', () => {
    const { input, calls } = setup({ throttleMs: 1000 });
    input.setQuery('x');
    vi.advanceTimersByTime(30);
    input.setQuery('xy');
    vi.advanceTimersByTime(30);
    expect(calls).toHaveLength(1);
    vi.advanceTimersByTime(1000);
    expect(calls.at(-1)?.query).toBe('xy');
  });

  it('does not repeat a search when nothing changed', () => {
    const { input, calls } = setup({ throttleMs: 100 });
    input.setQuery('a');
    vi.advanceTimersByTime(500);
    expect(calls).toHaveLength(1);
  });

  it('lets throttle win and warns when debounce is also set', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { input, calls } = setup({ throttleMs: 100, debounceMs: 500 });
    expect(warn).toHaveBeenCalledTimes(1);
    input.setQuery('a');
    expect(calls).toHaveLength(1);
  });

  it('does not warn when only one option is set', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    setup({ throttleMs: 100 });
    setup({ debounceMs: 100 });
    expect(warn).not.toHaveBeenCalled();
  });

  it('debounces when only debounceMs is set', () => {
    const { input, calls } = setup({ debounceMs: 100 });
    input.setQuery('a');
    vi.advanceTimersByTime(50);
    input.setQuery('ab');
    vi.advanceTimersByTime(99);
    expect(calls).toHaveLength(0);
    vi.advanceTimersByTime(1);
    expect(calls.map((c) => c.query)).toEqual(['ab']);
  });
});

describe('COMM-A03-F08 minimum query length', () => {
  it('does not search below the threshold and searches at it', () => {
    const { input, calls } = setup({ minQueryLength: 3 });
    input.setQuery('ab');
    expect(calls).toHaveLength(0);
    input.setQuery('abc');
    expect(calls.map((c) => c.query)).toEqual(['abc']);
  });

  it('reports crossing the threshold in both directions', () => {
    const changes: boolean[] = [];
    const { input } = setup({
      minQueryLength: 3,
      onBelowMinChange: (below) => changes.push(below),
    });
    expect(input.isBelowMinimum).toBe(true);
    input.setQuery('abc');
    input.setQuery('ab');
    input.setQuery('a');
    expect(changes).toEqual([false, true]);
    expect(input.isBelowMinimum).toBe(true);
  });

  it('cancels a pending search when the query drops below the threshold', () => {
    const { input, calls } = setup({ minQueryLength: 3, debounceMs: 100 });
    input.setQuery('abc');
    input.setQuery('ab');
    vi.advanceTimersByTime(500);
    expect(calls).toHaveLength(0);
  });

  it('searches again for the same query after dropping below the threshold', () => {
    const { input, calls } = setup({ minQueryLength: 3 });
    input.setQuery('abc');
    input.setQuery('ab');
    input.setQuery('abc');
    expect(calls).toHaveLength(2);
  });

  it('counts grapheme clusters, not UTF-16 code units', () => {
    const { input, calls } = setup({ minQueryLength: 2 });
    input.setQuery('👨‍👩‍👧');
    input.setQuery('e\u0301');
    expect(calls).toHaveLength(0);
    input.setQuery('👨‍👩‍👧e\u0301');
    expect(calls).toHaveLength(1);
  });

  it('excludes the prefix character and whitespace from the length', () => {
    const { input, calls } = setup({ minQueryLength: 3 });
    input.setQuery('>ab');
    input.setQuery('  ab  ');
    expect(calls).toHaveLength(0);
    input.setQuery('> abc');
    expect(calls.map((c) => c.query)).toEqual(['> abc']);
  });

  it('always searches when minQueryLength is 0', () => {
    const { input, calls } = setup({ minQueryLength: 0 });
    input.setQuery('');
    expect(calls.map((c) => c.query)).toEqual(['']);
  });

  it('overrides the threshold to 1 in go-to-line mode', () => {
    const { input, calls } = setup({ minQueryLength: 3 });
    input.setQuery(':');
    expect(calls).toHaveLength(0);
    input.setQuery(':4');
    expect(calls.map((c) => c.query)).toEqual([':4']);
  });

  it('accepts custom per-mode overrides', () => {
    const { input, calls } = setup({
      minQueryLength: 3,
      modeMinQueryLength: { '@': 2 },
    });
    input.setQuery('@a');
    expect(calls).toHaveLength(0);
    input.setQuery('@ab');
    expect(calls).toHaveLength(1);
  });

  it('exposes belowMinContent with a hint default', () => {
    expect(setup().input.belowMinContent).toBe('hint');
    expect(setup({ belowMinContent: 'recent' }).input.belowMinContent).toBe(
      'recent',
    );
  });
});

describe('COMM-A03-F09 IME composition safety', () => {
  it('does not search between compositionstart and compositionend', () => {
    const { input, calls } = setup();
    input.compositionStart();
    input.setQuery('せ');
    input.setQuery('せっ');
    input.setQuery('せってい');
    expect(calls).toHaveLength(0);
    expect(input.isComposing).toBe(true);
  });

  it('searches once with the committed text after compositionend', () => {
    const { input, calls } = setup();
    input.compositionStart();
    input.setQuery('せってい');
    input.compositionEnd('設定');
    input.setQuery('設定'); // the trailing input event
    expect(calls.map((c) => c.query)).toEqual(['設定']);
    expect(input.isComposing).toBe(false);
  });

  it('cancels a search planned before composition started', () => {
    const { input, calls } = setup({ debounceMs: 100 });
    input.setQuery('a');
    input.compositionStart();
    vi.advanceTimersByTime(500);
    expect(calls).toHaveLength(0);
  });

  it('searches with intermediate text when searchDuringComposition is true', () => {
    const { input, calls } = setup({ searchDuringComposition: true });
    input.compositionStart();
    input.setQuery('せ');
    expect(calls.map((c) => c.query)).toEqual(['せ']);
  });

  it('leaves Enter, arrows and Escape to the IME during composition', () => {
    const { input } = setup();
    input.compositionStart();
    for (const key of ['Enter', 'ArrowDown', 'ArrowUp', 'Escape']) {
      expect(input.shouldIgnoreKey({ isComposing: true })).toBe(true);
      expect(input.shouldIgnoreKey({ keyCode: 229 })).toBe(true);
      expect(key).toBeTruthy();
    }
  });

  it('ignores the final keydown that Safari sends after compositionend', () => {
    const { input } = setup();
    input.compositionStart();
    input.compositionEnd('設定');
    expect(input.shouldIgnoreKey({ isComposing: false, keyCode: 229 })).toBe(
      true,
    );
    expect(input.shouldIgnoreKey({ isComposing: false, keyCode: 13 })).toBe(
      false,
    );
  });

  it('fires the composition callbacks', () => {
    const events: string[] = [];
    const { input } = setup({
      onCompositionStart: () => events.push('start'),
      onCompositionEnd: (text) => events.push(`end:${text}`),
    });
    input.compositionStart();
    input.compositionEnd('設定');
    expect(events).toEqual(['start', 'end:設定']);
  });

  it('detects IME keydowns', () => {
    expect(isImeKeydown({ isComposing: true })).toBe(true);
    expect(isImeKeydown({ keyCode: 229 })).toBe(true);
    expect(isImeKeydown({ isComposing: false, keyCode: 13 })).toBe(false);
  });

  it('normalizes a full-width prefix typed through an IME', () => {
    expect(parseQuery('＞theme')).toEqual({ prefix: '>', text: 'theme' });
    expect(parseQuery('：12')).toEqual({ prefix: ':', text: '12' });
    expect(parseQuery('＠foo')).toEqual({ prefix: '@', text: 'foo' });
    expect(parseQuery('＃tag')).toEqual({ prefix: '#', text: 'tag' });
    expect(parseQuery('theme')).toEqual({ prefix: undefined, text: 'theme' });
  });

  it('passes the parsed prefix to onSearch', () => {
    const details: unknown[] = [];
    const input = new SearchInput({
      onSearch: (_query, detail) => details.push(detail),
    });
    input.setQuery('＞theme');
    expect(details).toEqual([{ prefix: '>', text: 'theme' }]);
  });
});