import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearPersistedState,
  createGridPersistence,
  type GridPersistenceStorage,
} from './privacy-persistence.js';

const state = {
  columns: [{ id: 'name', width: 120 }],
  query: {
    sort: [{ columnId: 'name', direction: 'asc' as const }],
    filter: { name: { operator: 'contains', value: 'Jane Patient' } },
  },
  selection: { inclusive: true, ids: ['row-secret-77'] },
};

function mapStorage(): GridPersistenceStorage & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
    keys: () => [...map.keys()],
  };
}

let storage: ReturnType<typeof mapStorage>;
beforeEach(() => {
  storage = mapStorage();
});
const raw = () => [...storage.map.values()].join('\n');

describe('privacy persistence', () => {
  it('AC1: is off by default and writes nothing', () => {
    const p = createGridPersistence({ namespace: 'app', storage });
    expect(p.isEnabled()).toBe(false);
    expect(p.save(state)).toMatchObject({ ok: false, reason: 'disabled' });
    expect(storage.map.size).toBe(0);
    expect(p.load()).toMatchObject({ ok: false, reason: 'disabled' });
  });

  it('AC2: excludes filter values and selection by default', () => {
    const p = createGridPersistence({
      namespace: 'app',
      storage,
      enabled: true,
    });
    expect(p.save(state).ok).toBe(true);
    expect(raw()).not.toContain('Jane Patient');
    expect(raw()).not.toContain('row-secret-77');
    const r = p.load();
    expect(r.ok && r.state.query?.filter).toEqual({
      name: { operator: 'contains' },
    });
    expect(r.ok && r.state.selection).toBeUndefined();
    expect(r.ok && r.state.columns).toEqual(state.columns);
  });

  it('includes filter values only when both include and exclude flags allow it', () => {
    const on = createGridPersistence({
      namespace: 'a',
      storage,
      enabled: true,
      include: { filterValues: true },
      excludeFilterValues: false,
    });
    on.save(state);
    expect(raw()).toContain('Jane Patient');
    storage.map.clear();
    const forced = createGridPersistence({
      namespace: 'a',
      storage,
      enabled: true,
      include: { filterValues: true },
      excludeFilterValues: true,
    });
    forced.save(state);
    expect(raw()).not.toContain('Jane Patient');
    const sel = createGridPersistence({
      namespace: 'a',
      storage,
      enabled: true,
      include: { selection: true },
    });
    sel.save(state);
    expect(raw()).toContain('row-secret-77');
  });

  it('AC3: expired state is ignored and deleted on load', () => {
    let t = 1000;
    const p = createGridPersistence({
      namespace: 'app',
      storage,
      enabled: true,
      ttlMs: 500,
      now: () => t,
    });
    p.save(state);
    t = 1400;
    expect(p.load().ok).toBe(true);
    t = 1500;
    expect(p.load()).toMatchObject({ ok: false, reason: 'expired' });
    expect(storage.map.size).toBe(0);
  });

  it('AC4: corrupt, tampered and polluted state is discarded', () => {
    const p = createGridPersistence({
      namespace: 'app',
      storage,
      enabled: true,
    });
    storage.map.set(p.key, '{not json');
    expect(p.load()).toMatchObject({ ok: false, reason: 'corrupt' });
    expect(storage.map.size).toBe(0);

    p.save(state);
    const env = JSON.parse(raw()) as {
      state: { columns: { width: number }[] };
    };
    env.state.columns[0]!.width = 9999;
    storage.map.set(p.key, JSON.stringify(env));
    expect(p.load()).toMatchObject({ ok: false, reason: 'corrupt' });
    expect(storage.map.size).toBe(0);

    storage.map.set(
      p.key,
      '{"v":1,"savedAt":1,"expiresAt":null,"hash":"x","state":{"version":2,"__proto__":{"x":1}}}',
    );
    expect(p.load()).toMatchObject({ ok: false, reason: 'corrupt' });
    storage.map.set(
      p.key,
      '{"v":1,"savedAt":"1","expiresAt":null,"hash":"x","state":{}}',
    );
    expect(p.load()).toMatchObject({ ok: false, reason: 'corrupt' });
    storage.map.set(
      p.key,
      '{"v":1,"savedAt":1,"expiresAt":null,"hash":"x","state":{},"extra":1}',
    );
    expect(p.load()).toMatchObject({ ok: false, reason: 'corrupt' });
    expect(({} as Record<string, unknown>).x).toBeUndefined();
  });

  it('AC5: clearPersistedState removes every key under the namespace only', () => {
    const a = createGridPersistence({
      namespace: 'app',
      gridId: 'a',
      storage,
      enabled: true,
    });
    const b = createGridPersistence({
      namespace: 'app',
      gridId: 'b',
      storage,
      enabled: true,
    });
    a.save(state);
    b.save(state);
    storage.map.set('other:x', '1');
    storage.map.set('app2:x', '1');
    expect(storage.map.size).toBe(4);
    const res = clearPersistedState('app', storage);
    expect([...res.removed].sort()).toEqual(['app:a', 'app:b']);
    expect([...storage.map.keys()].sort()).toEqual(['app2:x', 'other:x']);
  });

  it('edge: multiple grids sharing a namespace do not overwrite each other', () => {
    const a = createGridPersistence({
      namespace: 'app',
      gridId: 'a',
      storage,
      enabled: true,
    });
    const b = createGridPersistence({
      namespace: 'app',
      gridId: 'b',
      storage,
      enabled: true,
    });
    a.save({ columns: [{ id: 'one' }] });
    b.save({ columns: [{ id: 'two' }] });
    const ra = a.load();
    const rb = b.load();
    expect(ra.ok && ra.state.columns?.[0]?.id).toBe('one');
    expect(rb.ok && rb.state.columns?.[0]?.id).toBe('two');
    expect(a.clear().removed).toHaveLength(2);
  });

  it('edge: quota exceeded returns a code and does not throw', () => {
    const full: GridPersistenceStorage = {
      ...storage,
      setItem() {
        throw new DOMException('full', 'QuotaExceededError');
      },
    };
    const p = createGridPersistence({
      namespace: 'app',
      storage: full,
      enabled: true,
    });
    expect(p.save(state)).toMatchObject({
      ok: false,
      reason: 'quota-exceeded',
    });
  });

  it('edge: storage that throws on access (private mode) is reported, not thrown', () => {
    const broken: GridPersistenceStorage = {
      getItem() {
        throw new Error('denied');
      },
      setItem() {
        throw new Error('denied');
      },
      removeItem() {
        throw new Error('denied');
      },
      keys() {
        throw new Error('denied');
      },
    };
    const p = createGridPersistence({
      namespace: 'app',
      storage: broken,
      enabled: true,
    });
    expect(p.save(state)).toMatchObject({
      ok: false,
      reason: 'storage-unavailable',
    });
    expect(p.load()).toMatchObject({
      ok: false,
      reason: 'storage-unavailable',
    });
    expect(p.clear()).toMatchObject({
      ok: false,
      reason: 'storage-unavailable',
    });
    // window.localStorage getter throwing
    const desc = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('SecurityError');
      },
    });
    try {
      const q = createGridPersistence({
        namespace: 'app',
        storage: 'local',
        enabled: true,
      });
      expect(q.save(state)).toMatchObject({
        ok: false,
        reason: 'storage-unavailable',
      });
      expect(clearPersistedState('app', 'local').ok).toBe(false);
    } finally {
      if (desc) Object.defineProperty(globalThis, 'localStorage', desc);
      else delete (globalThis as Record<string, unknown>).localStorage;
    }
  });

  it('edge: migrates older state versions and rejects unsupported ones', () => {
    const old = createGridPersistence({
      namespace: 'app',
      storage,
      enabled: true,
      currentVersion: 1,
    });
    old.save(state);
    const next = createGridPersistence({
      namespace: 'app',
      storage,
      enabled: true,
      currentVersion: 2,
      stateMigrations: { 1: (s) => ({ ...s, columns: [{ id: 'migrated' }] }) },
    });
    const r = next.load();
    expect(r.ok && r.state.version).toBe(2);
    expect(r.ok && r.state.columns?.[0]?.id).toBe('migrated');

    const noMigration = createGridPersistence({
      namespace: 'app',
      storage,
      enabled: true,
      currentVersion: 2,
    });
    expect(noMigration.load()).toMatchObject({
      ok: false,
      reason: 'version-mismatch',
    });
    expect(storage.map.size).toBe(0);
  });

  it('serialize/deserialize hook wraps stored text', () => {
    const p = createGridPersistence({
      namespace: 'app',
      storage,
      enabled: true,
      serialize: (t) => btoa(t),
      deserialize: (t) => atob(t),
    });
    p.save(state);
    expect(raw().startsWith('{')).toBe(false);
    expect(p.load().ok).toBe(true);
    storage.map.set(p.key, '%%%');
    expect(p.load()).toMatchObject({ ok: false, reason: 'corrupt' });
  });

  it('memory storage is the default', () => {
    const p = createGridPersistence({ namespace: 'mem-test', enabled: true });
    expect(p.save(state).ok).toBe(true);
    expect(p.load().ok).toBe(true);
    expect(p.clear().removed).toEqual(['mem-test:default']);
    expect(p.load()).toMatchObject({ reason: 'empty' });
  });
});

describe('namespace validation', () => {
  it('rejects namespaces that could prefix another namespace', () => {
    expect(() => createGridPersistence({ namespace: 'a:b' })).toThrow(
      RangeError,
    );
    expect(() => createGridPersistence({ namespace: '' })).toThrow(RangeError);
    expect(() => clearPersistedState('app:', 'memory')).toThrow(RangeError);
  });

  it('discards stored state holding a huge array without overflowing the stack', () => {
    const storage: GridPersistenceStorage = {
      getItem: () =>
        JSON.stringify({
          v: 1,
          savedAt: 0,
          expiresAt: null,
          hash: 'x',
          state: { version: 2, columns: new Array(300_000).fill(0) },
        }),
      setItem: () => undefined,
      removeItem: () => undefined,
    };
    const p = createGridPersistence({
      namespace: 'big',
      storage,
      enabled: true,
    });
    expect(p.load()).toMatchObject({ ok: false, reason: 'corrupt' });
  });
});
