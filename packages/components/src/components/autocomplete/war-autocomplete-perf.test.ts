import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AutoCompleteFilterMemo,
  AutoCompleteMetrics,
  autoCompleteBuildIndex,
  autoCompleteFilterChunked,
  autoCompleteSearchIndex,
} from './autocomplete-perf.js';
import { WarAutocomplete } from './war-autocomplete.js';

describe('perf helpers', () => {
  it('F11 memo reuses and narrows incrementally', () => {
    const memo = new AutoCompleteFilterMemo<string>(2);
    const all = ['berlin', 'bern', 'bonn'];
    const f = vi.fn((q: string) => all.filter((x) => x.includes(q)));
    memo.get('be', f);
    memo.get('be', f);
    expect(memo.hits).toBe(1);
    const n = vi.fn((items: readonly string[], q: string) =>
      items.filter((x) => x.includes(q)),
    );
    expect(memo.get('ber', f, n)).toEqual(['berlin', 'bern']);
    expect(memo.incremental).toBe(1);
    expect(f).toHaveBeenCalledTimes(1);
    memo.get('x', f);
    expect(memo.size).toBe(2);
  });
  it('F12 index folds case and accents', () => {
    const keys = autoCompleteBuildIndex(['Árbol', 'Pino'], (i) => [i]);
    expect(autoCompleteSearchIndex(keys, 'ARB')).toEqual([0]);
    expect(autoCompleteSearchIndex(keys, '')).toEqual([0, 1]);
  });
  it('F13/F14 chunked filter yields and drops stale work', async () => {
    const items = Array.from({ length: 25 }, (_, i) => i);
    let yields = 0;
    const out = await autoCompleteFilterChunked(items, (n) => n % 5 === 0, {
      chunkSize: 10,
      yieldFn: () => {
        yields++;
        return Promise.resolve();
      },
    });
    expect(out).toEqual([0, 5, 10, 15, 20]);
    expect(yields).toBe(2);
    expect(
      await autoCompleteFilterChunked(items, () => true, {
        chunkSize: 10,
        isStale: () => true,
      }),
    ).toBeUndefined();
  });
  it('F21 metrics sample and aggregate', () => {
    const m = new AutoCompleteMetrics();
    expect(m.record({ phase: 'open', ms: 1 })).toBe(false);
    m.enabled = true;
    m.record({ phase: 'open', ms: 2 });
    m.record({ phase: 'open', ms: 4 });
    expect(m.snapshot().open).toEqual({ count: 2, avgMs: 3, maxMs: 4 });
  });
});

describe('element performance options', () => {
  afterEach(() => document.body.replaceChildren());
  async function make(setup: (e: WarAutocomplete) => void) {
    const el = new WarAutocomplete();
    el.options = Array.from({ length: 50 }, (_, i) => `Item ${i}`);
    setup(el);
    document.body.append(el);
    await el.updateComplete;
    return el;
  }
  const type = async (el: WarAutocomplete, text: string) => {
    const i = el.shadowRoot!.querySelector<HTMLInputElement>('[part=input]')!;
    i.value = text;
    i.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
  };
  it('F20 maxRendered caps the list and reports it', async () => {
    const seen: unknown[] = [];
    const el = await make((e) => {
      e.maxRendered = 10;
    });
    el.addEventListener('war-budget', (e) =>
      seen.push((e as CustomEvent).detail),
    );
    el.show();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('[role=option]').length).toBe(10);
    expect(seen.length).toBeGreaterThan(0);
  });
  it('F07 lazyMount renders rows only after the first open', async () => {
    const el = await make((e) => {
      e.lazyMount = true;
    });
    expect(el.shadowRoot!.querySelectorAll('[role=option]').length).toBe(0);
    el.show();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('[role=option]').length).toBe(50);
  });
  it('F11 memoizeFilter caches by query', async () => {
    const el = await make((e) => {
      e.memoizeFilter = true;
    });
    await type(el, 'Item 1');
    await type(el, 'Item 2');
    await type(el, 'Item 1');
    expect((await el.getFilterCacheStats()).hits).toBeGreaterThan(0);
  });
  it('F10 filterDelayMs defers local filtering', async () => {
    vi.useFakeTimers();
    const el = await make((e) => {
      e.filterDelayMs = 100;
    });
    await type(el, 'Item 49');
    expect(el.shadowRoot!.querySelectorAll('[role=option]').length).toBe(50);
    vi.advanceTimersByTime(150);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('[role=option]').length).toBe(1);
    vi.useRealTimers();
  });
  it('F21 metrics snapshot after typing', async () => {
    const el = await make((e) => {
      e.enableMetrics = true;
    });
    await type(el, 'Item 3');
    expect((await el.getMetricsSnapshot()).filter?.count).toBeGreaterThan(0);
  });
  it('F08 scroll state API', async () => {
    const el = await make(() => undefined);
    el.show();
    await el.updateComplete;
    el.setScrollState({ scrollTop: 0, activeIndex: 3 });
    expect(el.getScrollState().activeIndex).toBe(3);
  });
});
