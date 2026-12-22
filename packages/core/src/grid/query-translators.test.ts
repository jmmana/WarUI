import { describe, expect, it } from 'vitest';
import { createServerRowRequest, type FilterAstNode } from './filter-ast-guard.js';
import {
  authorizeQuery, injectionPayloads, odataLiteral, runInjectionShowcase, sqlDialects, toGraphQL, toLinq, toOData, toSql, TranslationError,
  type ColumnMap,
} from './query-translators.exports.js';

const columnMap: ColumnMap = {
  name: 'full_name',
  age: { column: 'age', type: 'number' },
  born: { column: 'born_on', type: 'date' },
  tenant: 'tenant_id',
};
const filter: FilterAstNode = {
  type: 'group', op: 'and',
  children: [
    { type: 'condition', field: 'age', operator: 'gte', value: 18 },
    { type: 'condition', field: 'name', operator: 'contains', value: "O'Neil_%" },
    { type: 'condition', field: 'tenant', operator: 'in', value: ['a', 'b'] },
  ],
};
const req = (f: FilterAstNode | null = filter) =>
  createServerRowRequest({ filterModel: f, sortModel: [{ field: 'age', direction: 'desc' }], startRow: 50, endRow: 75 });

describe('toSql (A05-F17)', () => {
  it.each(sqlDialects)('escapes LIKE wildcards without a backslash in %s', (sqlDialect) => {
    const name: FilterAstNode = { type: 'condition', field: 'name', operator: 'startsWith', value: '[a]!%\\' };
    const r = toSql({ request: req(name) }, { sqlDialect, columnMap, tableSource: 't' });
    // A backslash literal is left open by MySQL, and SQL Server reads `[` as a wildcard.
    expect(r.text).toContain("ESCAPE '!'");
    expect(r.params[0]).toBe(sqlDialect === 'mssql' ? '![a]!!!%\\%' : '[a]!!!%\\%');
  });

  it('uses only placeholders and orders parameters', () => {
    const r = toSql({ request: req() }, { sqlDialect: 'postgres', columnMap, tableSource: 'public.people' });
    expect(r.text).toBe(
      'SELECT "full_name" AS "name", "age" AS "age", "born_on" AS "born", "tenant_id" AS "tenant" FROM "public"."people" WHERE ("age" >= $1 AND LOWER("full_name") LIKE LOWER($2) ESCAPE \'!\' AND "tenant_id" IN ($3, $4)) ORDER BY "age" DESC NULLS FIRST LIMIT $5 OFFSET $6',
    );
    expect(r.params).toEqual([18, "%O'Neil!_!%%", 'a', 'b', 25, 50]);
    expect(r.text).not.toContain('Neil');
  });
  it('changes quoting and paging syntax per dialect', () => {
    const t = (d: (typeof sqlDialects)[number]) => toSql({ request: req() }, { sqlDialect: d, columnMap, tableSource: 'people' }).text;
    expect(t('mssql')).toContain('[age] >= @p1');
    expect(t('mssql')).toContain('OFFSET @p5 ROWS FETCH NEXT @p6 ROWS ONLY');
    expect(t('mssql')).toContain('CASE WHEN [age] IS NULL');
    expect(t('mysql')).toContain('`age` >= ?');
    expect(t('mysql')).toContain('LIMIT ? OFFSET ?');
    expect(t('sqlite')).toContain('NULLS FIRST');
  });
  it('refuses unvalidated input, unsafe mapping and unsupported buckets', () => {
    const bad = { ...req(), startRow: -1 };
    expect(() => toSql({ request: bad }, { sqlDialect: 'postgres', columnMap, tableSource: 't' })).toThrow(TranslationError);
    expect(() => toSql({ request: req() }, { sqlDialect: 'postgres', columnMap: { a: 'x; DROP' }, tableSource: 't' })).toThrow(/safe identifier/);
    expect(() => toSql({ request: req(), groupBy: [{ field: 'born', dateBucket: 'week' }] }, { sqlDialect: 'mysql', columnMap, tableSource: 't', includeGroup: true })).toThrow(/not available/);
  });
  it('translates group and aggregates after the filter', () => {
    const r = toSql(
      { request: req(), groupBy: [{ field: 'born', dateBucket: 'month' }], aggregates: [{ aggFn: 'avg', field: 'age', aggAlias: 'avg_age' }] },
      { sqlDialect: 'postgres', columnMap, tableSource: 't', includeGroup: true, includePaging: false },
    );
    expect(r.text).toContain("date_trunc('month', \"born_on\") AS \"born\", AVG(\"age\") AS \"avg_age\"");
    expect(r.text.indexOf('WHERE')).toBeLessThan(r.text.indexOf('GROUP BY'));
  });
});

describe('injection showcase (A05-F18)', () => {
  it('every payload passes for values and fields', () => {
    const results = runInjectionShowcase(columnMap, 'people', 'name');
    expect(results).toHaveLength(injectionPayloads.length * 2);
    expect(results.filter((r) => !r.pass)).toEqual([]);
  });
});

describe('toOData (A05-F20)', () => {
  it('quotes, types and encodes each option separately', () => {
    const r = toOData({ request: req() }, { columnMap });
    expect(r.options.$filter).toBe("(age ge 18 and contains(tolower(full_name),tolower('O''Neil_%')) and tenant_id in ('a','b'))");
    expect(r.options.$orderby).toBe('age desc');
    expect(r.options.$top).toBe('25');
    expect(r.options.$skip).toBe('50');
    expect(r.query).toContain('%24filter=');
    expect(r.params.$filter).toBe(encodeURIComponent(r.options.$filter as string));
  });
  it('typed literals and capability flags', () => {
    expect(odataLiteral('2026-01-31', 'date')).toBe('2026-01-31');
    expect(odataLiteral(1.5, 'decimal')).toBe('1.5M');
    expect(() => odataLiteral('nope', 'guid')).toThrow(TranslationError);
    const r = toOData({ request: req({ type: 'condition', field: 'tenant', operator: 'in', value: ['a', 'b'] }) }, { columnMap, supportsIn: false });
    expect(r.options.$filter).toBe("(tenant_id eq 'a' or tenant_id eq 'b')");
  });
  it('grouping needs $apply and has a typed error otherwise', () => {
    const input = { request: req(), groupBy: [{ field: 'name' }], aggregates: [{ aggFn: 'sum' as const, field: 'age', aggAlias: 's' }] };
    expect(() => toOData(input, { columnMap })).toThrow(/\$apply/);
    expect(toOData(input, { columnMap, applySupport: true }).options.$apply).toMatch(/^filter\(.*\)\/groupby\(\(full_name\),aggregate\(age with sum as s\)\)$/);
  });
});

describe('toGraphQL (A05-F21)', () => {
  it('keeps the document constant and values in variables', () => {
    const a = toGraphQL({ request: req() }, { columnMap, rootField: 'people' });
    const b = toGraphQL({ request: req({ type: 'condition', field: 'name', operator: 'eq', value: 'zed' }) }, { columnMap, rootField: 'people' });
    expect(a.document).toBe(b.document);
    expect(a.documentHash).toBe(b.documentHash);
    expect(a.document).not.toContain('Neil');
    expect(JSON.stringify(a.variables)).toContain('Neil');
    expect(a.variables).toMatchObject({ first: 25, offset: 50 });
  });
  it('maps relay paging and validates custom mappings', () => {
    const r = toGraphQL({ request: req() }, { columnMap, rootField: 'people', convention: 'relay', relayConnection: { last: 10, before: 'c9' } });
    expect(r.variables).toMatchObject({ last: 10, before: 'c9', first: null, after: null });
    expect(r.document).toContain('pageInfo');
    expect(() => toGraphQL({ request: req() }, { columnMap, rootField: 'people', convention: 'custom', graphqlInputMapping: () => ({ evil: 1 }) })).toThrow(/unknown variable/);
    expect(() => toGraphQL({ request: req() }, { columnMap, rootField: 'people; x', convention: 'generic' })).toThrow(TranslationError);
    const ok = toGraphQL({ request: req() }, { columnMap, rootField: 'people', convention: 'custom', graphqlInputMapping: (q) => ({ first: q.limit, offset: q.offset }) });
    expect(ok.variables).toEqual({ first: 25, offset: 50 });
  });
});

describe('toLinq (A05-F19)', () => {
  it('emits a lambda with named constants and ordering chain', () => {
    const r = toLinq({ request: req() }, { columnMap: { name: 'Name', age: 'Age', tenant: 'Tenant' } });
    expect(r.lambda).toBe('x => (x.Age >= p0 && x.Name.ToLower().Contains(p1.ToLower()) && (x.Tenant == p2 || x.Tenant == p3))');
    expect(r.constants).toEqual({ p0: 18, p1: "O'Neil_%", p2: 'a', p3: 'b' });
    expect(r.orderBy).toEqual(['OrderByDescending(x => x.Age)']);
    expect([r.skip, r.take]).toEqual([50, 25]);
  });
});

describe('authorizeQuery (A05-F22)', () => {
  const policy = {
    fieldPermissions: (p: { tenant: string; admin: boolean }) => (p.admin ? ['name', 'age', 'tenant'] : ['name', 'age']),
    policyPredicates: (p: { tenant: string }) => [{ type: 'condition' as const, field: 'tenant', operator: 'eq' as const, value: p.tenant }],
  };
  const userA = { tenant: 'A', admin: false };
  it('injects the tenant predicate as a top-level AND the client cannot remove', () => {
    const tampered = req({ type: 'group', op: 'or', children: [{ type: 'condition', field: 'age', operator: 'gt', value: 1 }, { type: 'condition', field: 'name', operator: 'eq', value: 'x' }] });
    const r = authorizeQuery(tampered, policy, userA);
    expect(r.ok && r.request.filterModel).toMatchObject({ type: 'group', op: 'and' });
    if (r.ok && r.request.filterModel?.type === 'group') {
      expect(r.request.filterModel.children[0]).toEqual({ type: 'condition', field: 'tenant', operator: 'eq', value: 'A' });
      expect(r.request.filterModel.children).toHaveLength(2);
    }
    const sql = r.ok ? toSql({ request: r.request }, { sqlDialect: 'postgres', columnMap, tableSource: 't' }).params : [];
    expect(sql).toContain('A');
  });
  it('rejects forbidden fields in filter, sort, group and aggregate without revealing existence', () => {
    const filt = authorizeQuery(req({ type: 'condition', field: 'tenant', operator: 'eq', value: 'B' }), policy, userA);
    const missing = authorizeQuery(req({ type: 'condition', field: 'nonexistent', operator: 'eq', value: 'B' }), policy, userA);
    expect(filt).toEqual(missing);
    expect(filt).toMatchObject({ ok: false, code: 'FORBIDDEN_FIELD' });
    const sort = authorizeQuery(createServerRowRequest({ sortModel: [{ field: 'tenant', direction: 'asc' }] }), policy, userA);
    expect(sort).toMatchObject({ ok: false, code: 'FORBIDDEN_FIELD' });
    expect(authorizeQuery(req(null), policy, userA, { groupBy: [{ field: 'tenant' }] })).toMatchObject({ code: 'FORBIDDEN_FIELD' });
    expect(authorizeQuery(req(null), policy, userA, { aggregates: [{ aggFn: 'count', field: 'tenant', aggAlias: 'n' }] })).toMatchObject({ code: 'FORBIDDEN_FIELD' });
    expect(authorizeQuery(req(null), policy, { tenant: 'B', admin: true }).ok).toBe(true);
  });
});
