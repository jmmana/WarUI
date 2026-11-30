import { describe, expect, it, vi } from 'vitest';
import {
  HistoryStore,
  SectionComposer,
  pinnedProvider,
  recentsProvider,
  type HistoryConfig,
  type StorageAdapter,
} from './index.js';

function memoryStorage(): StorageAdapter & {
  data: Map<string, string>;
  fire: () => void;
} {
  const data = new Map<string, string>();
  const listeners = new Set<() => void>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
    subscribe: (_k, l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    fire: () => listeners.forEach((l) => l()),
  };
}

function store(config: HistoryConfig = {}) {
  let t = 1000;
  const clock = { tick: (ms = 1) => (t += ms) };
  return { h: new HistoryStore({ now: () => t, ...config }), clock };
}

describe('HistoryStore recording', () => {
  it('records, dedupes case-insensitively and moves repeats to the top', () => {
    const { h, clock } = store();
    h.record('alpha');
    clock.tick();
    h.record('beta');
    clock.tick();
    h.record('ALPHA');
    expect(h.recents().map((e) => e.text)).toEqual(['ALPHA', 'beta']);
  });

  it('limits size and drops the oldest unpinned entries', () => {
    const { h, clock } = store({ maxItems: 2 });
    for (const t of ['a', 'b', 'c']) {
      h.record(t);
      clock.tick();
    }
    expect(h.recents().map((e) => e.text)).toEqual(['c', 'b']);
  });

  it('records only on configured triggers', () => {
    const { h } = store({ recordOn: ['enter'] });
    expect(h.record('x', 'select')).toBe(false);
    expect(h.record('x', 'enter')).toBe(true);
  });

  it('skips empty, sensitive and private input', () => {
    const { h } = store({ isSensitive: (t) => /^\d{12,}$/.test(t) });
    expect(h.record('  ')).toBe(false);
    expect(h.record('4111111111111111')).toBe(false);
    const priv = store({ private: true }).h;
    expect(priv.record('a')).toBe(false);
  });

  it('matches recents while typing, ignoring diacritics', () => {
    const { h } = store();
    h.record('Café menu');
    h.record('Tea');
    expect(h.recents('cafe').map((e) => e.text)).toEqual(['Café menu']);
  });

  it('removes one, clears all and can keep pins', () => {
    const { h } = store();
    h.record('a');
    h.record('b');
    h.pin('a');
    expect(h.remove('b')).toBe(true);
    expect(h.remove('zzz')).toBe(false);
    h.clear(true);
    expect(h.entries().map((e) => e.text)).toEqual(['a']);
    h.clear();
    expect(h.entries()).toEqual([]);
  });

  it('pins and unpins, pins survive the size limit', () => {
    const { h, clock } = store({ maxItems: 2 });
    h.record('keep');
    h.pin('keep');
    for (const t of ['a', 'b', 'c']) {
      clock.tick();
      h.record(t);
    }
    expect(h.pinned().map((e) => e.text)).toEqual(['keep']);
    expect(h.recents()).toHaveLength(1);
    expect(h.pin('keep', false)).toBe(true);
    expect(h.pinned()).toEqual([]);
  });

  it('expires old entries', () => {
    const onEvent = vi.fn();
    const { h, clock } = store({ ttlMs: 100, onEvent });
    h.record('old');
    clock.tick(150);
    h.record('new');
    expect(h.recents().map((e) => e.text)).toEqual(['new']);
    expect(onEvent).toHaveBeenCalledWith({ type: 'expire', count: 1 });
  });
});

describe('HistoryStore persistence', () => {
  it('is memory-only without storage and persists with it', () => {
    const storage = memoryStorage();
    const { h } = store({ storage, namespace: 'app', context: 'search' });
    h.record('x');
    expect(storage.data.has('app:history:search')).toBe(true);
    const again = new HistoryStore({
      storage,
      namespace: 'app',
      context: 'search',
    });
    expect(again.recents().map((e) => e.text)).toEqual(['x']);
  });

  it('keeps contexts apart', () => {
    const storage = memoryStorage();
    const a = new HistoryStore({ storage, context: 'a' });
    const b = new HistoryStore({ storage, context: 'b' });
    a.record('only-a');
    expect(b.recents()).toEqual([]);
  });

  it('does not write without consent', () => {
    const storage = memoryStorage();
    let consent = false;
    const { h } = store({ storage, hasConsent: () => consent });
    h.record('x');
    expect(storage.data.size).toBe(0);
    expect(h.persistent).toBe(false);
    consent = true;
    h.record('y');
    expect(storage.data.size).toBe(1);
  });

  it('falls back to memory when storage throws', () => {
    const onEvent = vi.fn();
    const storage = memoryStorage();
    storage.setItem = () => {
      throw new Error('quota');
    };
    const { h } = store({ storage, onEvent });
    expect(h.record('x')).toBe(true);
    expect(h.recents()).toHaveLength(1);
    expect(h.persistent).toBe(false);
    expect(onEvent).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'storageError' }),
    );
  });

  it('migrates older schema versions and discards corrupt data', () => {
    const storage = memoryStorage();
    storage.data.set('warui:history', JSON.stringify({ v: 1, items: ['old'] }));
    const migrated = new HistoryStore({
      storage,
      version: 2,
      now: () => 5,
      migrate: (items) => (items as string[]).map((text) => ({ text, at: 1 })),
    });
    expect(migrated.recents().map((e) => e.text)).toEqual(['old']);
    storage.data.set('warui:history', '{not json');
    expect(new HistoryStore({ storage }).recents()).toEqual([]);
    storage.data.set('warui:history', JSON.stringify({ v: 9, items: [] }));
    expect(new HistoryStore({ storage }).recents()).toEqual([]);
  });

  it('syncs when another tab changes storage', () => {
    const storage = memoryStorage();
    const a = new HistoryStore({ storage });
    const listener = vi.fn();
    a.onChange(listener);
    a.record('mine');
    const other = new HistoryStore({ storage });
    other.record('theirs');
    storage.fire();
    expect(a.recents().map((e) => e.text)).toContain('theirs');
    expect(listener).toHaveBeenCalled();
  });

  it('exports and imports with merge and replace', () => {
    const { h, clock } = store();
    h.record('a');
    clock.tick();
    const json = h.export();
    const other = store({ isSensitive: (t) => t === 'a' }).h;
    other.record('b');
    expect(other.import(json)).toBe(true);
    expect(other.entries().map((e) => e.text)).toEqual(['b']);
    const plain = store().h;
    plain.record('z');
    plain.import(json);
    expect(
      plain
        .entries()
        .map((e) => e.text)
        .sort(),
    ).toEqual(['a', 'z']);
    plain.import(json, 'replace');
    expect(plain.entries().map((e) => e.text)).toEqual(['a']);
    expect(plain.import('nope')).toBe(false);
  });
});

describe('SectionComposer', () => {
  it('orders by priority, limits, and de-duplicates across sections', async () => {
    const c = new SectionComposer();
    c.register({
      id: 'pop',
      label: 'Popular',
      priority: 2,
      items: () => [
        { text: 'a', section: '' },
        { text: 'b', section: '' },
      ],
    });
    c.register({
      id: 'pin',
      label: 'Pinned',
      priority: 1,
      items: () => [{ text: 'A', section: '' }],
    });
    const sections = await c.compose('');
    expect(sections?.map((s) => [s.id, s.items.map((i) => i.text)])).toEqual([
      ['pin', ['A']],
      ['pop', ['b']],
    ]);
  });

  it('applies total and per-section limits and can skip dedupe', async () => {
    const c = new SectionComposer({ dedupe: false, totalLimit: 3 });
    const items = () => ['a', 'b', 'c'].map((text) => ({ text, section: '' }));
    c.register({ id: 'one', label: '1', limit: 2, items });
    c.register({ id: 'two', label: '2', items });
    const sections = await c.compose('');
    expect(sections?.map((s) => s.items.length)).toEqual([2, 1]);
  });

  it('shows providers by query state', async () => {
    const c = new SectionComposer();
    const item = [{ text: 'x', section: '' }];
    c.register({ id: 'e', label: 'E', when: 'empty', items: () => item });
    c.register({
      id: 't',
      label: 'T',
      when: 'typing',
      items: () => item.map((i) => ({ ...i, text: 'y' })),
    });
    expect((await c.compose(''))?.map((s) => s.id)).toEqual(['e']);
    expect((await c.compose('q'))?.map((s) => s.id)).toEqual(['t']);
  });

  it('scopes providers to contexts', async () => {
    const c = new SectionComposer();
    c.register({
      id: 'docs',
      label: 'D',
      contexts: ['docs'],
      items: () => [{ text: 'x', section: '' }],
    });
    expect(await c.compose('')).toEqual([]);
    expect((await c.compose('', 'docs'))?.length).toBe(1);
  });

  it('caches async providers for cacheMs', async () => {
    let now = 0;
    const calls = vi.fn(() => Promise.resolve([{ text: 'x', section: '' }]));
    const c = new SectionComposer({ now: () => now });
    c.register({ id: 'p', label: 'P', cacheMs: 100, items: calls });
    await c.compose('');
    await c.compose('');
    now = 200;
    await c.compose('');
    expect(calls).toHaveBeenCalledTimes(2);
  });

  it('isolates a failing provider and supersedes older runs', async () => {
    const onProviderError = vi.fn();
    const c = new SectionComposer({ onProviderError });
    c.register({
      id: 'bad',
      label: 'B',
      items: () => Promise.reject(new Error('x')),
    });
    c.register({
      id: 'ok',
      label: 'O',
      items: () => [{ text: 'fine', section: '' }],
    });
    const first = c.compose('');
    const second = c.compose('');
    expect(await first).toBeNull();
    expect((await second)?.map((s) => s.id)).toEqual(['ok']);
    expect(onProviderError).toHaveBeenCalled();
  });

  it('builds recent and pinned sections from a history store', async () => {
    const h = new HistoryStore({ now: () => 1 });
    h.record('a');
    h.record('b');
    h.pin('a');
    const c = new SectionComposer();
    c.register(pinnedProvider(h));
    c.register(recentsProvider(h));
    const sections = await c.compose('');
    expect(sections?.map((s) => [s.id, s.items.map((i) => i.text)])).toEqual([
      ['pinned', ['a']],
      ['recent', ['b']],
    ]);
    expect((await c.compose('b'))?.map((s) => s.id)).toEqual(['recent']);
  });

  it('announces the number of suggestions', async () => {
    const said: string[] = [];
    const c = new SectionComposer({ onAnnounce: (m) => said.push(m) });
    c.register({
      id: 'a',
      label: 'A',
      items: () => [{ text: 'x', section: '' }],
    });
    await c.compose('');
    expect(said).toEqual(['1 suggestion in 1 section']);
  });
});
