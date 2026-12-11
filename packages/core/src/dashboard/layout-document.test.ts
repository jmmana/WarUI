// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  createDirtyTracker,
  createLayoutStore,
  createMemoryStorage,
  createPersistence,
  createPresetStore,
  diffLayouts,
  exportLayoutFile,
  importLayoutFile,
  migrateLayout,
  reconcileLayout,
  resolveStorageKey,
  restoreLayout,
  saveRemote,
  serializeLayout,
  setBreakpointLayout,
  resetBreakpointLayout,
  storageAdapter,
  summarizeDiff,
  validateLayoutDocument,
  type LayoutDocument,
  type PanelRecord,
  type RemoteBackend,
} from './layout-document.js';

const p = (id: string, x: number, y: number, w = 2, h = 1): PanelRecord => ({ id, x, y, w, h });

describe('serialize and validate', () => {
  it('serializes in reading order, isolates serializers, protects geometry', () => {
    const r = serializeLayout(
      [{ id: 'b', x: 2, y: 0, w: 2, h: 1, z: 3, label: 'B' }, { id: 'a', x: 0, y: 0, w: 2, h: 1 }],
      { exclude: ['geometry', 'z'], serializers: { a: () => ({ n: 1 }), b: () => { throw new Error('x'); } } },
    );
    expect(r.document.panels.map((x) => x.id)).toEqual(['a', 'b']);
    expect(r.document.panels[1]).not.toHaveProperty('z');
    expect(r.document.panels[0]?.state).toEqual({ n: 1 });
    expect(r.warnings).toHaveLength(2);
    expect(r.document.version).toBe(2);
  });
  it('reports pointer paths and codes', () => {
    const v = validateLayoutDocument({ panels: [p('a', 0, 0), p('a', 1, 0), { id: 'c', x: 0.5, y: 0, w: 0, h: 1 }, { x: 0, y: 0, w: 1, h: 1 }] });
    expect(v.errors).toEqual([
      { path: '/panels/1/id', code: 'duplicate-id' },
      { path: '/panels/2/x', code: 'non-integer' },
      { path: '/panels/2/w', code: 'invalid-size' },
      { path: '/panels/3/id', code: 'missing-field' },
    ]);
    expect(validateLayoutDocument(null).errors[0]?.code).toBe('not-object');
  });
  it('restores with fallbacks', () => {
    const doc = JSON.stringify({ version: 2, panels: [p('a', 0, 0)] });
    expect(restoreLayout(doc).source).toBe('document');
    expect(restoreLayout('{bad', { defaultPanels: [p('d', 0, 0)] }).source).toBe('default');
    expect(restoreLayout('{bad', { fallback: 'lastGood', lastGood: [p('g', 0, 0)] }).panels?.[0]?.id).toBe('g');
    expect(() => restoreLayout('{bad', { fallback: 'throw' })).toThrow(RangeError);
  });
});

describe('migration, reconcile, diff', () => {
  const up1 = { from: 1, up: (d: LayoutDocument) => ({ ...d, panels: d.panels.map((x) => ({ ...x, h: x.h + 1 })) }) };
  it('chains migrations on copies', () => {
    const src: LayoutDocument = { version: 1, panels: [p('a', 0, 0)] };
    const r = migrateLayout(src, [up1], { target: 2, backupOriginal: true });
    expect(r.document.version).toBe(2);
    expect(r.document.panels[0]?.h).toBe(2);
    expect(src.panels[0]?.h).toBe(1);
    expect(r.backup).toEqual(src);
    expect(migrateLayout(src, [], { target: 2 }).error).toEqual({ code: 'gap', missingFrom: 1 });
    expect(migrateLayout({ version: 5, panels: [] }, [], { target: 2 }).error?.code).toBe('future-version');
    expect(migrateLayout(src, [{ from: 1, up: () => ({ version: 2, panels: 'x' as never }) }], { target: 2 }).error?.code).toBe('invalid-result');
  });
  it('reconciles unknown and missing panels without overlap', () => {
    const r = reconcileLayout([p('a', 0, 0), p('old', 2, 0)], [p('a', 0, 0), p('n', 0, 0)], 4, { unknown: 'drop', missing: 'defaultPosition' });
    expect(r.dropped).toEqual(['old']);
    expect(r.added).toEqual(['n']);
    const n = r.panels.find((x) => x.id === 'n');
    expect(n).toMatchObject({ x: 2, y: 0 });
    const keep = reconcileLayout([p('old', 0, 0)], [], 4, { unknown: 'retain' });
    expect(keep.retained).toEqual(['old']);
    expect(keep.panels).toHaveLength(1);
  });
  it('diffs deterministically', () => {
    const a = [p('a', 0, 0), p('b', 2, 0)];
    expect(diffLayouts(a, a)).toEqual({ added: [], removed: [], moved: [], resized: [] });
    const d = diffLayouts(a, [p('a', 1, 0, 3, 2), p('c', 0, 3)]);
    expect(d.moved[0]?.id).toBe('a');
    expect(d.resized[0]?.id).toBe('a');
    expect(d.removed).toEqual(['b']);
    expect(d.added).toEqual(['c']);
    expect(summarizeDiff(diffLayouts(a, a))).toEqual(['No changes']);
    expect(summarizeDiff(d)[0]).toBe('Added: c');
  });
});

describe('state and persistence', () => {
  it('tracks dirty on transitions only', () => {
    const events: boolean[] = [];
    const t = createDirtyTracker([p('a', 0, 0)], (d) => events.push(d));
    t.update([p('a', 1, 0)]);
    t.update([p('a', 2, 0)]);
    t.update([p('a', 0, 0)]);
    expect(events).toEqual([true, false]);
    t.update([p('a', 5, 0)]);
    t.markClean([p('a', 5, 0)]);
    expect(t.isDirty()).toBe(false);
  });
  it('escapes storage keys', () => {
    expect(resolveStorageKey('dash', ['user:1', 'a%b'])).toBe('dash:user%3A1:a%25b');
    expect(resolveStorageKey('dash', ['x:y'])).not.toBe(resolveStorageKey('dash', ['x', 'y']));
  });
  it('debounces, flushes and switches keys', async () => {
    const storage = createMemoryStorage();
    const fns: (() => void)[] = [];
    const timers = { set: (f: () => void) => (fns.push(f), fns.length), clear: () => {} };
    const saved: number[] = [];
    const pers = createPersistence({ adapter: storageAdapter(storage), key: 'k1', timers, onSaved: (d) => saved.push(d.panels.length) });
    pers.request({ version: 2, panels: [p('a', 0, 0)] });
    pers.request({ version: 2, panels: [p('a', 0, 0), p('b', 2, 0)] });
    expect(pers.writes()).toBe(0);
    await pers.setKey('k2');
    expect((JSON.parse(storage.getItem('k1') as string) as LayoutDocument).panels).toHaveLength(2);
    expect(await pers.load()).toBeUndefined();
    const manual = createPersistence({ adapter: storageAdapter(storage), key: 'm', mode: 'manual', timers });
    manual.request({ version: 2, panels: [] });
    expect(storage.getItem('m')).toBeNull();
    await manual.flush();
    expect(storage.getItem('m')).not.toBeNull();
    expect(saved).toEqual([2]);
  });
  it('saves remotely with retries and conflicts', async () => {
    let rev = 1;
    let stored = JSON.stringify({ version: 2, panels: [p('r', 0, 0)] });
    let fail = 2;
    const backend: RemoteBackend = {
      get: () => Promise.resolve({ revision: rev, value: stored }),
      put: (_k, v, exp) => {
        if (fail-- > 0) return Promise.reject(Object.assign(new Error('transient'), { retryable: true }));
        if (exp !== rev) return Promise.reject(Object.assign(new Error('conflict'), { conflict: true }));
        stored = v;
        return Promise.resolve({ revision: ++rev, value: v });
      },
    };
    const delays: number[] = [];
    const sleep = (ms: number) => Promise.resolve(void delays.push(ms));
    const local: LayoutDocument = { version: 2, panels: [p('a', 0, 0)] };
    const ok = await saveRemote(backend, 'k', local, 1, { sleep, random: () => 1 });
    expect(ok).toMatchObject({ status: 'saved', attempts: 3 });
    expect(delays).toEqual([100, 200]);
    const c = await saveRemote(backend, 'k', local, 1, { strategy: 'prompt' });
    expect(c.status).toBe('conflict');
    expect(c.conflict?.remote.panels).toHaveLength(1);
    expect(await saveRemote(backend, 'k', local, 1, { strategy: 'local' })).toMatchObject({ status: 'saved' });
    fail = 99;
    expect((await saveRemote(backend, 'k', local, rev, { maxRetries: 1, sleep })).status).toBe('failed');
  });
  it('supports controlled and uncontrolled stores', () => {
    const calls: string[] = [];
    const u = createLayoutStore({ defaultLayout: [p('a', 0, 0)], onLayoutChange: (_n, m) => calls.push(`${m.reason}/${m.phase}/${m.panelIds.join(',')}`) });
    u.setLayout([p('a', 3, 0)], 'drag', 'preview');
    expect(u.getLayout()[0]?.x).toBe(0);
    u.setLayout([p('a', 3, 0)], 'drag');
    expect(u.getLayout()[0]?.x).toBe(3);
    u.setLayout([p('a', 5, 0)], 'api', 'preview');
    u.reset();
    expect(u.getLayout()[0]?.x).toBe(0);
    expect(calls).toEqual(['drag/preview/a', 'drag/commit/a', 'reset/commit/a']);
    const c = createLayoutStore({ layout: [p('a', 0, 0)], onLayoutChange: () => calls.push('c') });
    c.setLayout([p('a', 9, 0)], 'drag');
    expect(c.getLayout()[0]?.x).toBe(0);
    expect(c.controlled()).toBe(true);
  });
  it('handles presets, breakpoints and files', () => {
    const s = createPresetStore({ compact: { name: 'Compact', panels: [p('a', 0, 0)] } });
    const id = s.save('Mine', [p('b', 0, 0)]);
    expect(s.list().map((x) => x.builtin)).toEqual([true, false]);
    expect(s.rename(id, ' ')).toBe(false);
    expect(s.rename(id, 'Renamed')).toBe(true);
    expect(s.remove('compact')).toBe(false);
    expect(s.remove(id)).toBe(true);
    const d = setBreakpointLayout({ version: 2, panels: [] }, 'md', [p('a', 0, 0)]);
    expect(Object.keys(d.breakpoints ?? {})).toEqual(['md']);
    expect(resetBreakpointLayout(d, 'md').breakpoints).toEqual({});
    expect(resetBreakpointLayout(d).breakpoints).toBeUndefined();
    const file = exportLayoutFile(d);
    expect(importLayoutFile(file.content).document?.panels).toEqual([]);
    expect(importLayoutFile('nope').errors.length).toBeGreaterThan(0);
  });
});
