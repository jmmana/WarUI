// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import {
  createServerAdapter, createStateKit, createStateMigrations, createUrlSync, createViews, createMemoryStorageAdapter, decodeStateFromUrl,
  encodeStateForUrl, exportStateFile, importStateFile, mountStateInspector, mountViewSwitcher, redactState, ViewError, withPrivacy,
  type GridStateSnapshot, type StateBridges,
} from './grid-state-kit.exports.js';

type Row = { id: string; name: string; secret: string };
const rows: Row[] = Array.from({ length: 12 }, (_, i) => ({ id: `r${i}`, name: `n${i}`, secret: `s${i}` }));
const mk = () => createGrid<Row>({ rows, columns: [{ id: 'name', field: 'name' }, { id: 'secret', field: 'secret' }, { id: 'id', field: 'id' }], getRowId: (r) => r.id, batching: 'sync' });

function bridges() {
  const store = { agg: { name: 'count' } as Record<string, string>, pivot: { pivotColumns: [] as string[], valueColumns: [] as string[], pivotMode: false }, pin: { columns: { left: [] as string[], right: [] as string[] }, rows: { top: [] as string[], bottom: [] as string[] } }, page: { pageIndex: 0, pageSize: 5 } };
  const b: StateBridges = {
    aggregation: { get: () => store.agg, set: (v) => { store.agg = { ...v }; }, registered: () => ['count', 'sum'] },
    pivot: { get: () => store.pivot, set: (v) => { store.pivot = { ...v, pivotColumns: [...v.pivotColumns], valueColumns: [...v.valueColumns] }; } },
    pinning: { get: () => store.pin, set: (v) => { store.pin = { columns: { left: [...v.columns.left], right: [...v.columns.right] }, rows: { top: [...(v.rows?.top ?? [])], bottom: [...(v.rows?.bottom ?? [])] } }; } },
    pagination: { get: () => store.page, set: (v) => { store.page = { ...v }; }, pageCount: (size) => Math.ceil(rows.length / size) },
  };
  return { store, b };
}

describe('grouping, aggregation, pivot, pinning, pagination slices (A21-F04, F05, F07)', () => {
  it('stores grouping as an ordered list and restores it, aggregation by name only', () => {
    const g = mk();
    const { store, b } = bridges();
    const kit = createStateKit(g, { bridges: b });
    g.setGroupBy(['name', 'secret']);
    const state = kit.getState();
    expect(state.grouping).toEqual(['name', 'secret']);
    expect(state.aggregation).toEqual({ name: 'count' });
    g.setGroupBy([]);
    const report = kit.setState({ ...state, aggregation: { name: 'bogus', secret: 'sum' } });
    expect(g.getGroupBy()).toEqual(['name', 'secret']);
    expect(report.issues.map((i) => i.code)).toEqual(['UNKNOWN_AGGREGATION']);
    expect(store.agg).toEqual({ secret: 'sum' });
  });
  it('late-registered aggregations are accepted', () => {
    const g = mk();
    let names = ['count'];
    const { b } = bridges();
    const kit = createStateKit(g, { bridges: { ...b, aggregation: { ...b.aggregation!, registered: () => names } } });
    expect(kit.validateState({ aggregation: { name: 'median' } }).issues).toHaveLength(1);
    names = ['count', 'median'];
    expect(kit.validateState({ aggregation: { name: 'median' } }).issues).toHaveLength(0);
  });
  it('pivot ids are filtered to known columns', () => {
    const g = mk();
    const { store, b } = bridges();
    const kit = createStateKit(g, { bridges: b });
    kit.setState({ pivot: { pivotMode: true, pivotColumns: ['name', 'pivot_generated'], valueColumns: ['secret'] } });
    expect(store.pivot).toEqual({ pivotMode: true, pivotColumns: ['name'], valueColumns: ['secret'] });
  });
  it('pinning: left and right arrays, both-sides conflict, stale row ids dropped, rows need getRowId', () => {
    const g = mk();
    const { store, b } = bridges();
    const kit = createStateKit(g, { bridges: b });
    const report = kit.setState({ pinning: { columns: { left: ['name'], right: ['name', 'id'] }, rows: { top: ['r1', 'gone'], bottom: ['r2'] } } });
    expect(report.issues.map((i) => i.code).sort()).toEqual(['PIN_CONFLICT', 'STALE_ROW_ID']);
    expect(store.pin).toEqual({ columns: { left: ['name'], right: ['id'] }, rows: { top: ['r1'], bottom: ['r2'] } });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const noId = createStateKit(g, { bridges: b, hasRowId: false });
    expect(noId.getState().pinning?.rows).toBeUndefined();
    expect(noId.validateState({ pinning: { columns: { left: [], right: [] }, rows: { top: ['r1'], bottom: [] } } }).issues[0]?.code).toBe('PIN_ROW_NEEDS_ROW_ID');
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
  it('pagination clamps a page beyond the last page', () => {
    const g = mk();
    const { store, b } = bridges();
    const kit = createStateKit(g, { bridges: b });
    const r = kit.setState({ pagination: { pageIndex: 99, pageSize: 5 } });
    expect(r.issues[0]?.code).toBe('PAGE_CLAMPED');
    expect(store.page).toEqual({ pageIndex: 2, pageSize: 5 });
  });
});

describe('privacy (A21-F21)', () => {
  const state = { meta: { schemaVersion: 1, columnFingerprint: 'x' }, filter: { model: { secret: { op: 'eq', value: 'TOPSECRET' }, name: { op: 'eq', value: 'ok' } }, quickFilterText: 'TOPSECRET' }, selection: { mode: 'some', ids: ['r1'] } } as unknown as GridStateSnapshot;
  const policy = { sensitiveColumns: ['secret'], redactFilterValues: 'remove' as const, excludeQuickFilter: true, perDestination: { local: false as const } };
  it('removes sensitive operands from redacting destinations, verified by scanning the payload', () => {
    const out = JSON.stringify(redactState(state, policy, 'server'));
    expect(out).not.toContain('TOPSECRET');
    expect(out).toContain('"ok"');
    expect(JSON.stringify(redactState(state, policy, 'local'))).toContain('TOPSECRET');
  });
  it('placeholder keeps the operator with a non-reversible marker, and restore does not apply it', () => {
    const out = redactState(state, { ...policy, redactFilterValues: 'placeholder' }, 'export');
    expect((out.filter?.model.secret as { op: string; value: string })).toEqual({ op: 'eq', value: '[redacted]' });
    const g = mk();
    const kit = createStateKit(g, { filter: { getFilter: () => ({ model: {} }), setFilter: vi.fn() } });
    expect(kit.validateState(out).issues.map((i) => i.code)).toContain('REDACTED_FILTER');
  });
  it('the sanitizer can only remove, and withPrivacy redacts before the adapter sees it', async () => {
    expect(() => redactState(state, { ...policy, stateSanitizer: (s) => ({ ...s, extra: 1 }) as unknown as GridStateSnapshot }, 'server')).toThrow(/only remove/);
    expect(redactState(state, { ...policy, stateSanitizer: (s) => ({ ...s, selection: undefined }) }, 'server').selection).toBeUndefined();
    const inner = createMemoryStorageAdapter();
    const guarded = withPrivacy(inner, policy, 'server');
    await guarded.save('k', JSON.stringify(state));
    expect(await inner.load('k')).not.toContain('TOPSECRET');
    await expect(guarded.save('k', 'not json')).rejects.toThrow();
  });
});

describe('migrations (A21-F20)', () => {
  const make = (extra = {}) => {
    const m = createStateMigrations({ currentVersion: 3, ...extra });
    m.registerStateMigration({ from: 0, to: 1, migrate: (s) => ({ ...s, v1: true }) });
    m.registerStateMigration({ from: 1, to: 2, migrate: (s) => ({ ...s, v2: true }) });
    return m;
  };
  it('runs pure ascending steps, fails atomically on a gap, and supports dry runs', () => {
    const input = { columns: [] };
    const gap = make().migrateState(input);
    expect(gap).toMatchObject({ ok: false });
    expect(gap.ok === false && gap.error).toMatch(/missing migration from v2/);
    const m = make();
    m.registerStateMigration({ from: 2, to: 3, migrate: (s) => ({ ...s, v3: true }) });
    const ok = m.migrateState(input, { dryRun: true });
    expect(input).toEqual({ columns: [] });
    expect(ok.ok && ok.trace.map((t) => t.to)).toEqual([1, 2, 3]);
    expect(ok.ok && ok.applied).toBe(false);
    expect(m.migrateState({ meta: { schemaVersion: 9 } })).toMatchObject({ ok: false });
  });
  it('renames columns everywhere, notifies once and persists once when asked', () => {
    const migrated = vi.fn();
    const persist = vi.fn();
    const m = createStateMigrations({ currentVersion: 1, columnRenameMap: { old: 'nu' }, onStateMigrated: migrated, persistAfterMigration: true, persist });
    m.registerStateMigration({ from: 0, to: 1, migrate: (s) => s });
    const r = m.migrateState({ columns: [{ id: 'old', order: 0 }], sort: [{ colId: 'old', direction: 'asc' }], filter: { model: { old: 1 } }, grouping: ['old'] });
    expect(JSON.stringify(r.ok && r.state)).not.toContain('"old"');
    expect(migrated).toHaveBeenCalledTimes(1);
    expect(persist).toHaveBeenCalledTimes(1);
    expect(m.migrateState({ meta: { schemaVersion: 1 }, columns: [] })).toMatchObject({ ok: true, applied: false });
  });
});

describe('URL state (A21-F16)', () => {
  const env = (initial: string) => { let url = initial; const writes: [string, string][] = []; return { env: { getUrl: () => url, write: (u: string, m: 'push' | 'replace') => { url = u; writes.push([u, m]); } }, writes, get url() { return url; } }; };
  it('round-trips both encodings and compressed is no longer than readable', () => {
    const g = mk();
    g.setSort([{ columnId: 'name', direction: 'desc' }]);
    const s = createStateKit(g).getState({ include: ['sort', 'filter'] });
    for (const enc of ['readable', 'compressed'] as const) {
      const d = decodeStateFromUrl(encodeStateForUrl(s, enc));
      expect(d.ok && (d.state as GridStateSnapshot).sort).toEqual(s.sort);
    }
    expect(encodeStateForUrl(s, 'compressed').length).toBeLessThanOrEqual(encodeStateForUrl(s, 'readable').length);
    expect(decodeStateFromUrl('c.@@@').ok).toBe(false);
  });
  it('writes only included slices, preserves other params, honours maxLength and applies from the URL', () => {
    const g = mk();
    const e = env('https://x.test/?tab=1');
    const warn = vi.fn();
    const kit = createStateKit(g);
    const sync = createUrlSync({ kit, env: e.env, onWarning: warn, history: 'push' });
    g.setSort([{ columnId: 'id', direction: 'asc' }]);
    expect(sync.write()).toBe(true);
    expect(new URL(e.url).searchParams.get('tab')).toBe('1');
    expect(decodeURIComponent(new URL(e.url).searchParams.get('gs')!)).not.toContain('columns');
    expect(e.writes[0]?.[1]).toBe('push');
    expect(createUrlSync({ kit, env: e.env, maxLength: 5, onWarning: warn }).write()).toBe(false);
    expect(warn).toHaveBeenCalled();
    const g2 = mk();
    const applied = vi.fn();
    expect(createUrlSync({ kit: createStateKit(g2), env: e.env, onUrlStateApplied: applied }).applyFromUrl()).toBe(true);
    expect(g2.getSortModel()).toMatchObject([{ columnId: 'id' }]);
    const bad = createUrlSync({ kit: createStateKit(g2), env: env('https://x.test/?gs=zz').env, onWarning: warn });
    expect(bad.applyFromUrl()).toBe(false);
  });
});

describe('server adapter (A21-F17)', () => {
  const res = (status: number, body: unknown) => Promise.resolve(new Response(JSON.stringify(body), { status }));
  it('sends the last revision, updates it, and only talks to the endpoint', async () => {
    const calls: { url: string; body: unknown }[] = [];
    const fetcher = vi.fn((url: RequestInfo | URL, init?: RequestInit) => { calls.push({ url: typeof url === 'string' ? url : 'other', body: typeof init?.body === 'string' ? (JSON.parse(init.body) as unknown) : null }); return res(200, { revision: calls.length }); });
    const a = createServerAdapter({ endpoint: 'https://api.test/state', fetcher: fetcher });
    await a.save('A');
    await a.save('B');
    expect(calls.map((c) => c.url)).toEqual(['https://api.test/state', 'https://api.test/state']);
    expect(calls[1]?.body).toMatchObject({ state: 'B', revision: '1' });
    expect(a.getRevision()).toBe('2');
  });
  it('resolves conflicts by strategy and prompts with both states', async () => {
    const mkFetch = () => vi.fn((_u: RequestInfo | URL, init?: RequestInit) => (init?.method === 'PUT' && (JSON.parse(init.body as string) as { revision: string | null }).revision !== '9' ? res(409, { state: 'REMOTE', revision: '9' }) : res(200, { revision: '10' })));
    const server = createServerAdapter({ endpoint: 'e', fetcher: mkFetch(), conflictStrategy: 'server-wins' });
    expect(await server.save('L')).toBe('server-wins');
    const client = createServerAdapter({ endpoint: 'e', fetcher: mkFetch(), conflictStrategy: 'client-wins' });
    expect(await client.save('L')).toBe('saved');
    const onStateConflict = vi.fn(() => 'local' as const);
    const prompt = createServerAdapter({ endpoint: 'e', fetcher: mkFetch(), conflictStrategy: 'prompt', onStateConflict });
    expect(await prompt.save('L')).toBe('saved');
    expect(onStateConflict).toHaveBeenCalledWith({ local: 'L', remote: 'REMOTE', remoteRevision: '9' });
  });
  it('collapses offline saves into one pending save and cancels on abort', async () => {
    let online = false;
    const fetcher = vi.fn(() => res(200, { revision: 1 }));
    const a = createServerAdapter({ endpoint: 'e', fetcher: fetcher, offlineQueue: true, isOnline: () => online });
    expect(await a.save('1')).toBe('queued');
    expect(await a.save('2')).toBe('queued');
    expect(fetcher).not.toHaveBeenCalled();
    online = true;
    await a.flush();
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(a.hasPending()).toBe(false);
    const slow = createServerAdapter({ endpoint: 'e', fetcher: ((_u: unknown, init?: RequestInit) => new Promise((_r, rej) => init?.signal?.addEventListener('abort', () => rej(new Error('aborted'))))) as unknown as typeof fetch });
    const p = slow.save('x');
    slow.abort();
    await expect(p).rejects.toThrow('aborted');
  });
});

describe('named and scoped views (A21-F18, F22)', () => {
  const setup = (extra = {}) => {
    const g = mk();
    const kit = createStateKit(g);
    const adapter = createMemoryStorageAdapter();
    let n = 0;
    const views = createViews({ kit, adapter, newId: () => `id${n++}`, now: () => new Date(0), ...extra });
    return { g, kit, adapter, views };
  };
  it('creates, renames with stable ids, enforces unique case-insensitive names, duplicates, defaults and partial apply', async () => {
    const { g, views } = setup();
    g.setSort([{ columnId: 'name', direction: 'desc' }]);
    const v = await views.create('Mine', { include: ['sort'] });
    await views.create('Other');
    await expect(views.create('mine')).rejects.toMatchObject({ code: 'VIEW_NAME_TAKEN' });
    await expect(views.create('x'.repeat(100))).rejects.toMatchObject({ code: 'VIEW_NAME_INVALID' });
    const renamed = await views.rename(v.id, 'Renamed');
    expect(renamed.id).toBe(v.id);
    const dup = await views.duplicate(v.id);
    expect(dup.name).toBe('Renamed (2)');
    await views.setDefault(v.id);
    expect(views.list().filter((x) => x.isDefault)).toHaveLength(1);
    g.setSort([]);
    g.setColumnWidth('name', 77);
    expect(views.applyDefault()).toBe(true);
    expect(g.getSortModel()).toMatchObject([{ columnId: 'name', direction: 'desc' }]);
    expect(g.getColumns().find((c) => c.id === 'name')?.width).toBe(77);
  });
  it('persists through the adapter and reloads', async () => {
    const { views, adapter, kit } = setup();
    await views.create('A');
    const again = createViews({ kit, adapter });
    await again.load();
    expect(again.list().map((v) => v.name)).toEqual(['A']);
  });
  it('scoped views: read-only, canEditView, copy provenance, privacy on publish, stable scope grouping', async () => {
    const { views } = setup({ canEditView: (v: { owner: string }) => v.owner === 'me', privacy: { sensitiveColumns: ['secret'], redactFilterValues: 'remove' } });
    const shared = await views.create('Shared', { scope: 'team', readOnly: true });
    const mine = await views.create('Personal');
    await expect(views.update(shared.id)).rejects.toMatchObject({ code: 'VIEW_READ_ONLY' });
    await expect(views.remove(shared.id)).rejects.toBeInstanceOf(ViewError);
    const copy = await views.copy(shared.id);
    expect(copy).toMatchObject({ scope: 'personal', copiedFrom: shared.id, readOnly: false });
    expect(copy.id).not.toBe(shared.id);
    expect((await views.publish(mine.id, 'global')).scope).toBe('global');
    expect(views.list().map((v) => v.scope)).toEqual(['personal', 'team', 'global']);
  });
  it('canEditView blocks update and remove with a documented code', async () => {
    const { views } = setup({ canEditView: () => false });
    const v = await views.create('A');
    await expect(views.update(v.id)).rejects.toMatchObject({ code: 'VIEW_FORBIDDEN' });
  });
});

describe('view switcher and inspector (A21-F19, F23)', () => {
  beforeEach(() => { document.body.replaceChildren(); });
  afterEach(() => { document.body.replaceChildren(); });
  it('is a menu button with arrow navigation, type-ahead, escape and a modified marker', async () => {
    const g = mk();
    const kit = createStateKit(g);
    const views = createViews({ kit, adapter: createMemoryStorageAdapter() });
    const a = await views.create('Alpha', { include: ['sort'] });
    await views.create('Beta', { include: ['sort'] });
    views.apply(a.id);
    const host = document.createElement('div');
    document.body.append(host);
    const sw = mountViewSwitcher(host, views, kit, { labels: { button: 'Vistas' } });
    const trigger = host.querySelector('button') as HTMLButtonElement;
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.textContent).toContain('Vistas: Alpha');
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    const menu = host.querySelector('[role=menu]') as HTMLElement;
    expect(menu.hidden).toBe(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement?.textContent).toBe('Alpha');
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement?.textContent).toBe('Beta');
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
    expect(document.activeElement?.textContent).toBe('Alpha');
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(menu.hidden).toBe(true);
    expect(document.activeElement).toBe(trigger);
    g.setSort([{ columnId: 'name', direction: 'asc' }]);
    sw.refresh();
    expect(trigger.textContent).toContain('(modified)');
    sw.destroy();
  });
  it('exports an enveloped file with checksum, warns on mismatch, previews without applying, and redacts by default policy', () => {
    const g = mk();
    g.setSort([{ columnId: 'name', direction: 'desc' }]);
    const kit = createStateKit(g, { filter: { getFilter: () => ({ model: { secret: { op: 'eq', value: 'TOPSECRET' } } }), setFilter: () => {} } });
    const text = exportStateFile(kit, { redact: { sensitiveColumns: ['secret'], redactFilterValues: 'remove' } });
    const file = JSON.parse(text) as { format: string; checksum: string };
    expect(file.format).toBe('warui-grid-state');
    expect(file.checksum).toMatch(/^[0-9a-f]{64}$/);
    expect(text).not.toContain('TOPSECRET');
    const g2 = mk();
    const kit2 = createStateKit(g2);
    const tampered = JSON.stringify({ ...JSON.parse(text), checksum: 'bad' });
    const preview = importStateFile(kit2, tampered, { preview: true });
    expect(preview.warnings).toEqual(['CHECKSUM_MISMATCH']);
    expect(g2.getSortModel()).toHaveLength(0);
    expect(preview.diff.length).toBeGreaterThan(0);
    expect(preview.confirm().applied).toBe(true);
    expect(g2.getSortModel()).toMatchObject([{ columnId: 'name' }]);
    expect(importStateFile(kit2, '{nope').report.applied).toBe(false);
  });
  it('mounts an inspector with labelled controls', () => {
    const g = mk();
    const host = document.createElement('div');
    document.body.append(host);
    const ins = mountStateInspector(host, createStateKit(g), { labels: { title: 'Inspector' } });
    expect(host.querySelector('[aria-label=Inspector]')).not.toBeNull();
    expect(host.querySelector('textarea')?.getAttribute('aria-label')).toBe('State JSON');
    ins.destroy();
    expect(host.children).toHaveLength(0);
  });
});
