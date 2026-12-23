import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getAutoCompleteCacheStore,
  autoCompleteResetSharedCaches,
  autoCompleteStorageAdapter,
} from './autocomplete-cache.js';
import { WarAutocomplete } from './war-autocomplete.js';

const flush = async (el: WarAutocomplete): Promise<void> => {
  for (let i = 0; i < 8; i++) {
    await Promise.resolve();
    await el.updateComplete;
  }
};
async function create(
  setup: (el: WarAutocomplete) => void,
): Promise<WarAutocomplete> {
  const el = new WarAutocomplete();
  el.debounce = 0;
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
async function type(el: WarAutocomplete, text: string): Promise<void> {
  const f = el.shadowRoot!.querySelector<HTMLInputElement>('[part=input]')!;
  f.value = text;
  f.dispatchEvent(new Event('input', { bubbles: true }));
  await flush(el);
}
afterEach(() => {
  document.body.replaceChildren();
  autoCompleteResetSharedCaches();
});

describe('cache store', () => {
  it('F12 evicts by LRU and emits hit events', () => {
    const hits: string[] = [];
    const s = getAutoCompleteCacheStore<number>({
      maxEntries: 2,
      onHit: (k) => hits.push(k),
    });
    s.set('a', 1);
    s.set('b', 2);
    s.set('c', 3);
    expect(s.get('a')).toBeUndefined();
    expect(s.get('c')).toBe(3);
    expect(hits).toEqual(['c']);
  });
  it('F14 invalidates by key and predicate', () => {
    const gone: string[][] = [];
    const s = getAutoCompleteCacheStore<number>({
      onInvalidated: (k) => gone.push([...k]),
    });
    s.set('x1', 1);
    s.set('x2', 2);
    s.set('y', 3);
    expect(s.invalidate((k) => k.startsWith('x'))).toBe(2);
    expect(s.invalidate('y')).toBe(1);
    expect(gone).toEqual([['x1', 'x2'], ['y']]);
  });
  it('F24 shares a namespace and swaps the backend', () => {
    const a = getAutoCompleteCacheStore<number>({ namespace: 'n' });
    const b = getAutoCompleteCacheStore<number>({ namespace: 'n' });
    a.set('k', 1);
    expect(b.get('k')).toBe(1);
    const mem = new Map<string, string>();
    const storage = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => void mem.set(k, v),
      removeItem: (k: string) => void mem.delete(k),
      key: (i: number) => [...mem.keys()][i] ?? null,
      get length() {
        return mem.size;
      },
    };
    const st = getAutoCompleteCacheStore<number>({
      adapter: autoCompleteStorageAdapter<number>(storage),
    });
    st.set('q', 5);
    expect(st.get('q')).toBe(5);
    expect([...mem.keys()][0]).toContain('q');
    st.clear();
    expect(mem.size).toBe(0);
  });
});

describe('element cache behaviour', () => {
  it('F12/F14 caches, emits cache-hit and invalidateCache refetches', async () => {
    const fetch = vi.fn(() => Promise.resolve({ items: ['one'] }));
    const el = await create((e) => {
      e.dataSource = fetch;
      e.cache = { ttlMs: 60000 };
    });
    const hits = vi.fn();
    el.addEventListener('war-cache-hit', hits);
    await type(el, 'q');
    await type(el, 'z');
    await type(el, 'q');
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(hits).toHaveBeenCalled();
    expect(el.invalidateCache(() => true)).toBeGreaterThan(0);
    await type(el, 'z');
    expect(fetch).toHaveBeenCalledTimes(3);
  });
  it('F16 prefetch fills the cache', async () => {
    const fetch = vi.fn(() => Promise.resolve({ items: ['pop'] }));
    const el = await create((e) => {
      e.dataSource = fetch;
      e.cache = true;
      e.prefetchQuery = 'top';
    });
    el.prefetch();
    await flush(el);
    await type(el, 'top');
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it('F19 dedupes identical in-flight requests', async () => {
    let resolve: (v: { items: string[] }) => void = () => undefined;
    const fetch = vi.fn(
      () => new Promise<{ items: string[] }>((r) => (resolve = r)),
    );
    const el = await create((e) => {
      e.dataSource = fetch;
    });
    await type(el, 'a');
    await type(el, 'a');
    resolve({ items: ['A'] });
    await flush(el);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it('F20 can silence the live region', async () => {
    const el = await create((e) => {
      e.options = ['x'];
      e.announcements = { enabled: false };
    });
    el.show();
    await flush(el);
    expect(
      el.shadowRoot!.querySelector('[part=status]')?.textContent.trim(),
    ).toBe('');
  });
  it('F23 serves cached results offline with a notice', async () => {
    let offline = false;
    const fetch = vi.fn(() => Promise.resolve({ items: ['saved'] }));
    const el = await create((e) => {
      e.dataSource = fetch;
      e.cache = true;
      e.isOffline = () => offline;
    });
    await type(el, 'a');
    await type(el, 'b');
    offline = true;
    await type(el, 'a');
    expect(el.shadowRoot!.querySelectorAll('[role=option]').length).toBe(1);
  });
});
