import { describe, expect, it } from 'vitest';
import { createServerRowRequest } from './filter-ast-guard.js';
import {
  conformanceFixtures, createModeSwitch, createOperatorRegistry, createProjectionPlanner, evaluateQuery, generateClient,
  infiniteDataSource, projectionToOData, referenceRunners, runConformance, seedDataset, toJpa, type SeedRow,
} from './query-cross-mode.exports.js';
import { toGraphQL, toOData, toSql, TranslationError } from './query-translators.exports.js';

const map = { id: 'id', name: 'name', age: 'age', city: 'city', score: 'score', joined: 'joined' };

describe('conformance kit and cross-mode evaluator (A05-F23, F25)', () => {
  it('fixtures are versioned, list features and the client evaluator passes 100%', () => {
    expect(conformanceFixtures.length).toBeGreaterThanOrEqual(16);
    for (const fx of conformanceFixtures) {
      expect(fx.astVersion).toBe(1);
      expect(fx.features.length).toBeGreaterThan(0);
      expect(fx.expectedIds.length).toBeGreaterThan(0);
    }
    const report = runConformance(referenceRunners);
    expect(report.failed).toBe(0);
    expect(report.cells.filter((c) => c.status === 'pass')).toHaveLength(conformanceFixtures.length);
    expect(report.cells.filter((c) => c.status === 'translated').length).toBe(conformanceFixtures.length * 3);
  });
  it('the SQL translator executed on SQLite returns the same ordered IDs as the evaluator', async () => {
    interface SqliteStatement {
      run(...params: unknown[]): unknown;
      all(...params: unknown[]): unknown[];
    }
    interface SqliteDb {
      exec(sql: string): void;
      prepare(sql: string): SqliteStatement;
    }
    const sqlite = (await import(/* @vite-ignore */ ['node', 'sqlite'].join(':')).catch(
      () => null,
    )) as { DatabaseSync: new (path: string) => SqliteDb } | null;
    if (!sqlite) return;
    const db = new sqlite.DatabaseSync(':memory:');
    db.exec('create table people(id integer, name text, age integer, city text, score integer, joined text)');
    const ins = db.prepare('insert into people values (?,?,?,?,?,?)');
    for (const r of seedDataset) ins.run(r.id, r.name, r.age, r.city, r.score, r.joined);
    const report = runConformance({
      sqlite: (fx) => {
        const q = toSql({ request: fx.request }, { sqlDialect: 'sqlite', columnMap: map, tableSource: 'people' });
        return db.prepare(q.text).all(...(q.params as never[])).map((r) => (r as { id: number }).id);
      },
      client: referenceRunners.clientEvaluator as never,
    });
    expect(report.failed).toBe(0);
  });
  it('collation is explicit: locale can differ from binary', () => {
    const rows = [{ id: 1, name: 'b' }, { id: 2, name: 'B' }, { id: 3, name: 'a' }];
    const req = createServerRowRequest({ sortModel: [{ field: 'name', direction: 'asc' }] });
    expect(evaluateQuery(rows, req).map((r) => r.id)).toEqual([2, 3, 1]);
    expect(evaluateQuery(rows, req, { collation: 'locale', locale: 'en' }).map((r) => r.id)).toEqual([3, 1, 2]);
  });
  it('mode switches keep the AST and emit no query change; all modes agree', async () => {
    const rows = seedDataset as SeedRow[];
    const execute = (r: Parameters<typeof evaluateQuery>[1]) => evaluateQuery(rows, r);
    const events: unknown[] = [];
    const req = conformanceFixtures[0]!.request;
    const sw = createModeSwitch<SeedRow>(req, { clientEvaluator: execute, serverDataSource: execute, infiniteDataSource: infiniteDataSource(execute, 3) }, (r) => events.push(r));
    sw.setMode('server');
    sw.setMode('infinite');
    expect(events).toHaveLength(0);
    expect(sw.getRequest()).toBe(req);
    expect(sw.getMode()).toBe('infinite');
    const cmp = await sw.compare((r) => r.id);
    expect(cmp.consistent).toBe(true);
    sw.setRequest(conformanceFixtures[1]!.request);
    expect(events).toHaveLength(1);
  });
});

describe('custom operators (A05-F24)', () => {
  const make = (withSql = true, withOData = false) => {
    const reg = createOperatorRegistry();
    reg.registerOperator({
      name: 'geo:withinRadius',
      valueSchema: [{ name: 'lat', type: 'number' }, { name: 'lon', type: 'number' }, { name: 'km', type: 'number' }],
      evaluate: () => true,
      translators: {
        ...(withSql && { sql: (b: { bind: (v: never) => string; column: string }, a: readonly unknown[]) => `ST_DWithin(${b.column}, ST_MakePoint(${b.bind(a[1] as never)}, ${b.bind(a[0] as never)}), ${b.bind(a[2] as never)})` }),
        ...(withOData && { odata: (b: { path: string; literal: (v: never) => string }, a: readonly unknown[]) => `geo.distance(${b.path},geography'POINT(${b.literal(a[1] as never)} ${b.literal(a[0] as never)})') le ${b.literal(a[2] as never)}` }),
      },
    });
    return reg;
  };
  const input = { request: createServerRowRequest({}), custom: [{ operator: 'geo:withinRadius', field: 'city', args: [10.5, 20.25, 5] }] };
  it('uses bound parameters and a namespaced name; registration is per instance', () => {
    const r = toSql(input, { sqlDialect: 'postgres', columnMap: map, tableSource: 'p', operators: make(), includePaging: false });
    expect(r.text).toContain('WHERE ST_DWithin("city", ST_MakePoint($1, $2), $3)');
    expect(r.params).toEqual([20.25, 10.5, 5]);
    expect(() => createOperatorRegistry().registerOperator({ name: 'eq', valueSchema: [{ name: 'a', type: 'string' }], evaluate: () => true, translators: {} })).toThrow(/namespaced/);
    expect(make().get('geo:withinRadius')).toBeDefined();
    expect(createOperatorRegistry().get('geo:withinRadius')).toBeUndefined();
  });
  it('validates the value schema and reports missing translators', () => {
    const bad = { ...input, custom: [{ operator: 'geo:withinRadius', field: 'city', args: ['x', 1, 2] }] };
    expect(() => toSql(bad, { sqlDialect: 'postgres', columnMap: map, tableSource: 'p', operators: make() })).toThrow(/must be number/);
    try {
      toOData(input, { columnMap: map, operators: make(true, false) });
      throw new Error('should fail');
    } catch (e) {
      expect(e).toBeInstanceOf(TranslationError);
      expect((e as TranslationError).code).toBe('OPERATOR_UNSUPPORTED_BY_TRANSLATOR');
    }
    expect(toOData(input, { columnMap: map, operators: make(true, true) }).options.$filter).toContain('geo.distance(city,');
    expect(() => toGraphQL(input, { columnMap: map, rootField: 'p', operators: make() })).toThrow(/no graphql/);
  });
});

describe('projection (A05-F27, F28)', () => {
  const columns = [{ id: 'id', field: 'id' }, { id: 'amount', field: 'amount', dependsOn: ['currency'] }, { id: 'name', field: 'name' }];
  it('drops hidden fields, keeps identity and dependencies, reports revealed fields', () => {
    const p = createProjectionPlanner({ columns, requiredFields: ['id'] });
    const changes: { added: readonly string[] }[] = [];
    p.onProjectionChange((c) => changes.push(c));
    p.setVisibleColumns(['name']);
    expect(p.getProjectedFields()).toEqual(['id', 'name']);
    p.setVisibleColumns(['name', 'amount']);
    expect(p.getProjectedFields()).toEqual(['id', 'amount', 'currency', 'name']);
    expect(changes.at(-1)?.added).toEqual(['amount', 'currency']);
    expect(createProjectionPlanner({ columns, requiredFields: ['id'], projectionMode: 'all', visible: [] }).getProjectedFields()).toHaveLength(4);
  });
  it('maps relations to $select and $expand and rejects forbidden paths', () => {
    const base = { allowedFields: ['id', 'total'], allowedRelations: ['customer', 'customer/address'], keyFields: ['id'], selectFields: ['total'] };
    expect(projectionToOData({ ...base, expandRelations: [{ path: 'customer', select: ['name'] }] })).toEqual({ $select: 'id,total', $expand: 'customer($select=name)' });
    expect(() => projectionToOData({ ...base, expandRelations: [{ path: 'secret', select: ['x'] }] })).toThrow(/relation not allowed: secret/);
    expect(() => projectionToOData({ ...base, maxExpandDepth: 1, expandRelations: [{ path: 'customer/address', select: ['city'] }] })).toThrow(/too deep/);
    expect(() => projectionToOData({ ...base, selectFields: ['salary'] })).toThrow(TranslationError);
    expect(toOData({ request: createServerRowRequest({}) }, { columnMap: map, projection: { ...base, expandRelations: [] } }).options.$select).toBe('id,total');
  });
});

describe('JPA adapter reference (A05-F29)', () => {
  const contract = { allowedFields: ['id', 'name', 'age'], operators: ['eq', 'gte', 'contains'], keyField: 'id', maxPageSize: 50 };
  it('maps to Pageable with a stable key tiebreaker and a specification tree', () => {
    const r = toJpa(createServerRowRequest({ filterModel: { type: 'condition', field: 'age', operator: 'gte', value: 30 }, sortModel: [{ field: 'name', direction: 'asc' }, { field: 'age', direction: 'desc' }], startRow: 20, endRow: 30 }), contract);
    expect(r.ok && r.pageable).toEqual({ page: 2, size: 10, sort: [
      { property: 'name', direction: 'ASC', nullHandling: 'NULLS_LAST' },
      { property: 'age', direction: 'DESC', nullHandling: 'NULLS_FIRST' },
      { property: 'id', direction: 'ASC', nullHandling: 'NULLS_LAST' },
    ] });
    expect(r.ok && r.specification).toEqual({ kind: 'predicate', property: 'age', op: 'gte', value: 30 });
  });
  it('returns typed errors and generates a typed client', () => {
    expect(toJpa(createServerRowRequest({ sortModel: [{ field: 'salary', direction: 'asc' }] }), contract)).toMatchObject({ ok: false, error: { code: 'UNSUPPORTED_FIELD' } });
    expect(toJpa(createServerRowRequest({ filterModel: { type: 'condition', field: 'age', operator: 'lt', value: 1 } }), contract)).toMatchObject({ ok: false, error: { code: 'UNSUPPORTED_NODE' } });
    expect(toJpa(createServerRowRequest({ startRow: 5, endRow: 60 }), contract)).toMatchObject({ ok: false, error: { code: 'INVALID_PAGE' } });
    expect(generateClient(contract)).toContain('export type Field = "id" | "name" | "age";');
  });
});
