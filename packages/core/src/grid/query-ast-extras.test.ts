import { describe, expect, it } from 'vitest';
import type { WarQueryAst } from './query-ast.js';
import {
  applyQueryPatch, applyToUrl, canonicalize, canonicalizeFilterNode, checkAstVersion, createMemoryViewStorage,
  createMigrationRegistry, createQueryHistory, diffQuery, evaluateGroups, fromSavedView, fromUrlParam, isEquivalent,
  MIGRATION_MISSING, queryHash, rowsAfterRefusal, schemaFingerprint, sha256Hex, toSavedView, toUrlParam,
  validateGroupSpec,
} from './query-ast-extras.exports.js';

const ast = (over: Partial<WarQueryAst> = {}): WarQueryAst => ({
  v: 1,
  sort: [{ columnId: 'name', direction: 'asc', nulls: 'last' }],
  filter: { columnId: 'name', text: 'a' },
  page: { mode: 'offset', offset: 0, limit: 25 },
  ...over,
});

describe('canonical form and hash (A05-F12)', () => {
  it('matches the SHA-256 test vectors', () => {
    expect(sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    expect(sha256Hex('')).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  });
  it('is idempotent and keeps sort order', () => {
    const a = ast({ sort: [{ columnId: 'b', direction: 'desc', nulls: 'first' }, { columnId: 'a', direction: 'asc', nulls: 'last' }] });
    expect(canonicalize(canonicalize(a))).toEqual(canonicalize(a));
    expect(canonicalize(a).sort.map((s) => s.columnId)).toEqual(['b', 'a']);
  });
  it('normalizes filter trees: flatten, sort in-lists, collapse', () => {
    const x = canonicalizeFilterNode({
      type: 'group', op: 'and',
      children: [
        { type: 'group', op: 'and', children: [{ type: 'condition', field: 'b', operator: 'eq', value: 1 }] },
        { type: 'condition', field: 'a', operator: 'in', value: [3, 1, 2, 1] },
      ],
    });
    const y = canonicalizeFilterNode({
      type: 'group', op: 'and',
      children: [
        { type: 'condition', field: 'a', operator: 'in', value: [1, 2, 3] },
        { type: 'condition', field: 'b', operator: 'eq', value: 1 },
      ],
    });
    expect(x).toEqual(y);
  });
  it('hashes equivalent queries equally and NFC-normalizes', () => {
    expect(queryHash(ast({ filter: { columnId: 'n', text: 'é' } }))).toBe(queryHash(ast({ filter: { columnId: 'n', text: 'é' } })));
    expect(isEquivalent(ast(), ast({ sort: [{ columnId: 'name', direction: 'asc', nulls: 'last' }] }))).toBe(true);
    expect(isEquivalent(ast(), ast({ filter: null }))).toBe(false);
    expect(queryHash(ast())).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe('URL serialization (A05-F13)', () => {
  for (const urlEncoding of ['readable', 'base64url'] as const)
    it(`round-trips with ${urlEncoding}`, () => {
      const r = toUrlParam(ast(), { urlEncoding });
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      const back = fromUrlParam(r.value);
      expect(back.ok && back.ast).toEqual(canonicalize(ast()));
    });
  it('rejects truncated, tampered and newer input', () => {
    const r = toUrlParam(ast());
    if (!r.ok) throw new Error('x');
    expect(fromUrlParam(r.value.slice(0, -5)).ok).toBe(false);
    expect(fromUrlParam('zz').ok).toBe(false);
    expect(fromUrlParam('j.' + encodeURIComponent('{"v":9,"sort":[]}')).ok).toBe(false);
  });
  it('enforces maxUrlLength and preserves other params', () => {
    expect(toUrlParam(ast(), { maxUrlLength: 10 })).toMatchObject({ ok: false, reason: 'TOO_LONG' });
    const url = new URL('https://x.test/?tab=2');
    applyToUrl(url, ast());
    expect(url.searchParams.get('tab')).toBe('2');
    expect(url.searchParams.get('q')).toMatch(/^j\./);
  });
});

describe('saved views (A05-F14)', () => {
  const fields = [{ id: 'name' }, { id: 'age' }];
  const fp = schemaFingerprint(fields);
  it('writes v and fingerprint, validates on import, reports missing fields', () => {
    const view = toSavedView('Mine', ast(), fp);
    expect(view.astVersion).toBe(1);
    expect(view.schemaFingerprint).toBe(fp);
    const ok = fromSavedView(JSON.stringify(view), fp, ['name', 'age']);
    expect(ok).toMatchObject({ ok: true, stale: false, missingFields: [] });
    const stale = fromSavedView(view, schemaFingerprint([{ id: 'age' }]), ['age']);
    expect(stale).toMatchObject({ ok: true, stale: true });
    expect(stale.ok && stale.missingFields.map((m) => m.path)).toEqual(['/ast/sort/0/columnId', '/ast/filter/columnId']);
  });
  it('rejects corrupted input and invalid envelopes', () => {
    expect(fromSavedView('{oops', fp, []).ok).toBe(false);
    expect(fromSavedView({ name: 'x', schemaFingerprint: fp, astVersion: 1, ast: { v: 7 } }, fp, []).ok).toBe(false);
  });
  it('storage is pluggable and in memory by default', async () => {
    const s = createMemoryViewStorage();
    await s.save(toSavedView('A', ast(), fp));
    expect(await s.list()).toHaveLength(1);
    await s.remove('A');
    expect(await s.list()).toHaveLength(0);
  });
});

describe('migrations and forward versions (A05-F15, F16)', () => {
  const make = () => {
    const r = createMigrationRegistry(3, 1);
    r.registerMigration({ from: 1, to: 2, migrate: (a) => ({ ast: { ...a, op: 'contains' } }) });
    r.registerMigration({ from: 2, to: 3, migrate: (a) => ({ ast: { ...a, extra: 1 }, warnings: ['lossy'] }) });
    return r;
  };
  it('chains in order, is pure and reports steps', () => {
    const input = { v: 1 };
    const res = make().migrateQuery(input);
    expect(input).toEqual({ v: 1 });
    expect(res.ok && res.report.steps.map((s) => [s.from, s.to])).toEqual([[1, 2], [2, 3]]);
    expect(res.ok && res.ast).toMatchObject({ v: 3, op: 'contains' });
    expect(res.ok && res.report.warnings).toEqual(['lossy']);
  });
  it('returns current unchanged and MIGRATION_MISSING without partial result', () => {
    expect(make().migrateQuery({ v: 3 })).toMatchObject({ ok: true, report: { steps: [] } });
    const r = createMigrationRegistry(3, 1);
    r.registerMigration({ from: 2, to: 3, migrate: (a) => ({ ast: a }) });
    const res = r.migrateQuery({ v: 1 });
    expect(res).toMatchObject({ ok: false, code: MIGRATION_MISSING });
    expect('ast' in res).toBe(false);
  });
  it('refuses newer versions and non-numeric versions; no downgrade', () => {
    expect(make().migrateQuery({ v: 4 })).toMatchObject({ ok: false, code: 'UNSUPPORTED_VERSION', supportedVersions: [1, 3] });
    expect(make().migrateQuery({ v: '1' }).ok).toBe(false);
    expect(make().migrateQuery({}).ok).toBe(false);
  });
  it('fails closed on unknown nodes and carries the supported range', () => {
    expect(checkAstVersion({ v: 1, sort: [] })).toEqual({ ok: true });
    expect(checkAstVersion({ v: 2 })).toMatchObject({ ok: false, code: 'UNSUPPORTED_VERSION', supportedVersions: [1] });
    expect(checkAstVersion({ v: 1, having: {} })).toMatchObject({ ok: false, code: 'UNKNOWN_NODE_KIND', path: '/having' });
    expect(checkAstVersion({ sort: [] }).ok).toBe(false);
    expect(rowsAfterRefusal([1, 2])).toEqual([]);
    expect(rowsAfterRefusal([1, 2], 'keep-previous')).toEqual([1, 2]);
  });
});

describe('diff and history (A05-F26)', () => {
  it('diff applies to the previous canonical AST', () => {
    const a = ast();
    const b = ast({ filter: null, sort: [{ columnId: 'age', direction: 'desc', nulls: 'first' }] });
    expect(applyQueryPatch(a, diffQuery(a, b))).toEqual(canonicalize(b));
  });
  it('undo, redo, cap, coalescing and policy changes', () => {
    const h = createQueryHistory(ast(), 2);
    h.record(ast({ filter: { columnId: 'name', text: 'b' } }), 'ui', { coalesce: true });
    h.record(ast({ filter: { columnId: 'name', text: 'bc' } }), 'ui', { coalesce: true });
    h.record(ast({ filter: { columnId: 'name', text: 'bcd' } }), 'ui', { coalesce: true });
    expect(h.size()).toBe(1);
    expect(h.undoQuery()?.filter?.text).toBe('a');
    expect(h.undoQuery()).toBeNull();
    expect(h.redoQuery()?.filter?.text).toBe('bcd');
    const before = h.size();
    expect(h.record(ast({ page: { mode: 'offset', offset: 25, limit: 25 } }), 'policy')).not.toBeNull();
    expect(h.size()).toBe(before);
    expect(h.record(ast(), 'ui')?.source).toBe('ui');
    for (const t of ['x', 'y', 'z']) h.record(ast({ filter: { columnId: 'name', text: t } }), 'api');
    expect(h.size()).toBe(2);
    expect(() => h.record(ast(), 'bogus' as never)).toThrow();
  });
});

describe('group and aggregate nodes (A05-F06)', () => {
  const fields = { region: 'text', total: 'number', at: 'date' } as const;
  it('enforces type matrix, aliases and date buckets', () => {
    const r = validateGroupSpec(
      { groupBy: [{ field: 'region', dateBucket: 'month' }], aggregates: [{ aggFn: 'sum', field: 'region', aggAlias: 's' }, { aggFn: 'avg', field: 'total', aggAlias: 's' }, { aggFn: 'count', aggAlias: 'bad alias' }] },
      fields,
    );
    expect(r.issues.map((i) => i.path)).toEqual(['/groupBy/0/dateBucket', '/aggregates/0/aggFn', '/aggregates/1/aggAlias', '/aggregates/2/aggAlias']);
  });
  it('evaluates with a null group and documents the order', () => {
    const v = validateGroupSpec({ groupBy: [{ field: 'at', dateBucket: 'month' }], aggregates: [{ aggFn: 'sum', field: 'total', aggAlias: 'sum_total' }, { aggFn: 'count', aggAlias: 'n' }] }, fields);
    expect(v.spec?.order).toBe('filter-group-aggregate');
    const out = evaluateGroups(
      [{ at: '2026-01-05', total: 2 }, { at: '2026-01-20', total: 3 }, { at: null, total: 1 }],
      v.spec!,
    );
    expect(out).toEqual([{ at: '2026-01', sum_total: 5, n: 2 }, { at: null, sum_total: 1, n: 1 }]);
  });
});
