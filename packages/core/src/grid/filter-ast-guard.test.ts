import { describe, expect, it } from 'vitest';
import {
  createServerRowRequest,
  describeFilterAstResponse,
  filterAstJsonSchema,
  filterAstSchemaVersion,
  validateFilterAst,
  type FilterAstNode,
} from './filter-ast-guard.js';

const viewer = { name: ['eq', 'contains', 'in'], age: ['gt', 'lt', 'eq'] };
const manager = { ...viewer, salary: ['gt', 'lt', 'eq'] };
const cond = (field: string, operator: string, value?: unknown) =>
  ({ type: 'condition', field, operator, value }) as unknown as FilterAstNode;
const req = (filterModel: FilterAstNode | null, sortModel = []) =>
  createServerRowRequest({ filterModel, sortModel });
const codes = (r: unknown, list = viewer) =>
  validateFilterAst(r, { fieldAllowlist: list }).issues.map((i) => i.code);

describe('AC1 typed literals, no SQL fragments', () => {
  it('accepts typed literals and rejects objects, functions, NaN, Infinity', () => {
    expect(codes(req(cond('name', 'eq', 'Ana')))).toEqual([]);
    for (const bad of [{ $ne: 1 }, () => 1, NaN, Infinity, undefined])
      expect(codes({ ...req(null), filterModel: cond('age', 'eq', bad) })).toContain(
        'invalid-value',
      );
  });
  it('keeps injection text as a plain value, never as structure', () => {
    const r = req(cond('name', 'eq', "x' OR 1=1; --"));
    expect(codes(r)).toEqual([]);
    expect(JSON.stringify(r)).toContain("x' OR 1=1");
    expect(codes({ ...r, filterModel: { ...cond('name', 'eq', 'a'), sql: '1=1' } })).toContain('unknown-key');
    expect(codes(req(cond('name; DROP TABLE x', 'eq', 'a')))).toContain('unknown-field');
  });
  it('builds a frozen JSON-safe envelope', () => {
    const r = req(cond('name', 'eq', 'a'));
    expect(Object.isFrozen(r)).toBe(true);
    expect(Object.isFrozen(r.filterModel)).toBe(true);
    expect(r.schemaVersion).toBe(filterAstSchemaVersion);
    expect(filterAstJsonSchema.properties.schemaVersion.const).toBe(filterAstSchemaVersion);
  });
});

describe('AC2 rejects unknown nodes, operators, fields; enforces limits', () => {
  it('unknown node type', () => {
    expect(codes(req({ type: 'raw', sql: 'x' } as never))).toContain('unknown-node-type');
  });
  it('unknown and disallowed operators', () => {
    expect(codes(req(cond('name', 'regex', 'a')))).toContain('unknown-operator');
    expect(codes(req(cond('name', 'gt', 'a')))).toContain('operator-not-allowed');
  });
  it('field authorization is per role, prototype names are unknown', () => {
    expect(codes(req(cond('salary', 'gt', 10)))).toContain('unknown-field');
    expect(codes(req(cond('salary', 'gt', 10)), manager)).toEqual([]);
    expect(codes(req(cond('__proto__', 'eq', 1)))).toContain('unknown-field');
    expect(codes(req(cond('constructor', 'eq', 1)))).toContain('unknown-field');
  });
  it('accepts a Map allowlist', () => {
    const r = validateFilterAst(req(cond('a', 'eq', 1)), { fieldAllowlist: new Map([['a', ['eq']]]) });
    expect(r.ok).toBe(true);
  });
  it('node count limit', () => {
    const many = { type: 'group', op: 'and', children: Array.from({ length: 500 }, () => cond('age', 'eq', 1)) };
    expect(codes(req(many as never))).toContain('max-nodes-exceeded');
  });
});

describe('edge cases', () => {
  it('schema version mismatch', () => {
    expect(codes({ ...req(null), schemaVersion: 99 })).toContain('schema-version-mismatch');
  });
  it('deeply nested OR groups do not overflow the stack', () => {
    let node: unknown = cond('age', 'eq', 1);
    for (let i = 0; i < 200_000; i += 1) node = { type: 'group', op: 'or', children: [node] };
    const r = validateFilterAst({ ...req(null), filterModel: node }, { fieldAllowlist: viewer, maxNodes: 1_000_000 });
    expect(r.issues.map((i) => i.code)).toContain('max-depth-exceeded');
  });
  it('huge IN lists are rejected by size', () => {
    const big = Array.from({ length: 100_000 }, (_, i) => i);
    expect(codes(req(cond('name', 'in', big)))).toContain('in-list-too-large');
    expect(codes(req(cond('name', 'in', ['a', 'b'])))).toEqual([]);
  });
  it('sort on a non-authorized field', () => {
    const sortModel = [{ field: 'salary', direction: 'desc' }] as never;
    expect(codes(req(null, sortModel))).toContain('sort-not-allowed');
    expect(codes(req(null, sortModel), manager)).toEqual([]);
    expect(
      validateFilterAst(req(null, [{ field: 'age', direction: 'asc' }] as never), {
        fieldAllowlist: viewer,
        sortableFields: ['name'],
      }).issues[0]?.code,
    ).toBe('sort-not-allowed');
  });
});

describe('AC4 safe responses', () => {
  it('maps 400 and 403 to fixed text and never leaks raw server text by default', () => {
    expect(describeFilterAstResponse(403, '<img src=x onerror=alert(1)>').message).not.toContain('<');
    expect(describeFilterAstResponse(400).kind).toBe('bad-request');
    expect(describeFilterAstResponse(500, 'stack at db.js:1').message).not.toContain('db.js');
  });
  it('bounds and cleans opt-in server text as plain text', () => {
    const m = describeFilterAstResponse(403, `a\u0000${'b'.repeat(500)}`, { includeServerText: true, maxLength: 20 });
    expect(m.message.length).toBeLessThan(120);
    expect(m.message).not.toContain('\u0000');
  });
});
