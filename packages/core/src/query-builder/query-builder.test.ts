import { describe, expect, it } from 'vitest';
import { createFilterStore } from '../grid/filter-kit.js';
import { compileQuery } from './compile.js';
import { describeQuery } from './describe.js';
import { moveQueryNode, stepQueryNode } from './tree.js';
import { toGridFilter, toGridFilterTypes } from './to-grid-filter.js';
import { toPredicate } from './to-predicate.js';
import { toSql } from './to-sql.js';
import type { QueryConfig, QueryGroup, QueryRule } from './types.js';
import { validateQuery } from './validate.js';

const config: QueryConfig = {
  fields: [
    { name: 'name', label: 'Name', type: 'text' },
    { name: 'age', label: 'Age', type: 'number', column: 'u.age' },
    { name: 'born', type: 'date' },
    { name: 'active', type: 'boolean' },
    {
      name: 'city',
      type: 'list',
      options: [{ value: 'bog', label: 'Bogotá' }, 'Cali'],
    },
  ],
  operators: [
    {
      name: 'even',
      label: 'is even',
      types: ['number'],
      arity: 'none',
      test: (cell) => typeof cell === 'number' && cell % 2 === 0,
      sql: ({ column, bind }) => `${column} % ${bind(2)} = 0`,
    },
  ],
};

const rows = [
  { name: 'Ana', age: 20, born: '2000-01-02', active: true, city: 'bog' },
  { name: 'Bruno', age: 35, born: '1990-05-05', active: false, city: 'Cali' },
  { name: 'Cé', age: null, born: null, active: null, city: null },
];

const all = (...items: QueryGroup['items']): QueryGroup => ({
  join: 'and',
  items,
});
const names = (query: QueryGroup) =>
  rows.filter(toPredicate(query, config)).map((row) => row.name);
const rule = (field: string, op: string, value?: never, to?: never) =>
  ({ field, op, value, to }) as QueryRule;
const r = (field: string, op: string, value?: unknown, to?: unknown) =>
  rule(field, op, value as never, to as never);

describe('query builder converters', () => {
  it.each([
    [r('name', 'contains', 'an'), ['Ana']],
    [r('name', 'notContains', 'an'), ['Bruno', 'Cé']],
    [r('name', 'equals', 'ce'), ['Cé']],
    [r('name', 'in', ['ana', 'bruno']), ['Ana', 'Bruno']],
    [r('name', 'notIn', ['ana']), ['Bruno', 'Cé']],
    [r('age', 'greaterThanOrEqual', 35), ['Bruno']],
    [r('age', 'lessThanOrEqual', 20), ['Ana']],
    [r('age', 'inRange', 20, 30), ['Ana']],
    [r('age', 'notInRange', 20, 30), ['Bruno', 'Cé']],
    [r('age', 'notEqual', 20), ['Bruno', 'Cé']],
    [r('age', 'blank'), ['Cé']],
    [r('age', 'even'), ['Ana']],
    [r('born', 'onOrBefore', '1990-05-05'), ['Bruno']],
    [r('born', 'after', '1990-05-05'), ['Ana']],
    [r('active', 'equals', false), ['Bruno']],
    [r('city', 'equals', 'bog'), ['Ana']],
    [r('city', 'notIn', ['bog']), ['Bruno', 'Cé']],
  ])('filters with %j', (one, expected) => {
    expect(names(all(one))).toEqual(expected);
  });

  it('nests AND, OR and NOT and ignores disabled and incomplete rules', () => {
    const query: QueryGroup = {
      join: 'or',
      not: true,
      items: [
        r('age', 'greaterThan', 30),
        all(r('name', 'startsWith', 'a'), r('age', 'equals', '')),
        { ...r('name', 'contains', 'c'), disabled: true },
      ],
    };
    expect(names(query)).toEqual(['Cé']);
    expect(compileQuery(query, config).skipped).toEqual([[1, 1]]);
  });

  it('matches everything when nothing is complete', () => {
    expect(toGridFilter(all(all()), config)).toBeUndefined();
    expect(names(all(r('name', 'contains', '')))).toHaveLength(3);
    expect(toSql(all(), { ...config, dialect: 'postgres' }).text).toBe('');
  });

  it('drives a WarGrid filter store', () => {
    const store = createFilterStore<(typeof rows)[number]>({
      types: toGridFilterTypes(config),
    });
    store.setAdvanced(toGridFilter(all(r('age', 'even')), config));
    expect(store.apply(rows).map((row) => row.name)).toEqual(['Ana']);
  });
});

describe('toSql', () => {
  const sql = (query: QueryGroup, dialect: 'postgres' | 'mssql' = 'postgres') =>
    toSql(query, { ...config, dialect });

  it('never writes user text into the statement', () => {
    const evil = `'; DROP TABLE x;-- %_[!`;
    const result = sql(
      all(r('name', 'equals', evil), r('name', 'contains', evil)),
      'mssql',
    );
    expect(result.text).toBe(
      `(LOWER([name]) = LOWER(@p1) AND LOWER([name]) LIKE LOWER(@p2) ESCAPE '!')`,
    );
    expect(result.values).toEqual([evil, `%'; DROP TABLE x;-- !%!_![!!%`]);
  });

  it('rejects unknown fields, operators and value types', () => {
    for (const bad of [
      r('name"; --', 'equals', 'x'),
      r('__proto__', 'equals', 'x'),
      r('name', 'DROP', 'x'),
      r('age', 'equals', '1 OR 1=1'),
      r('age', 'equals', { raw: 1 }),
    ])
      expect(() => sql(all(bad))).toThrow(/rejected/);
  });

  it('quotes configured columns, numbers placeholders and keeps NULLs under NOT', () => {
    const result = toSql(
      {
        join: 'and',
        not: true,
        items: [r('age', 'inRange', 1, 9), r('city', 'notIn', ['bog'])],
      },
      { ...config, dialect: 'postgres', paramOffset: 2 },
    );
    expect(result.text).toBe(
      '(("u"."age" IS NULL OR NOT ("u"."age" BETWEEN $3 AND $4)) OR "city" IN ($5))',
    );
    expect(result.values).toEqual([1, 9, 'bog']);
  });

  it('writes blank tests and custom operators', () => {
    expect(sql(all(r('name', 'notBlank'))).text).toBe(
      `("name" IS NOT NULL AND TRIM("name") <> '')`,
    );
    const custom = sql({ ...all(r('age', 'even')), not: true });
    expect(custom.text).toBe(
      'CASE WHEN "u"."age" % $1 = 0 THEN 0 ELSE 1 END = 1',
    );
  });
});

describe('validation, text and moves', () => {
  it('reports incomplete rules, empty groups and limits', () => {
    const query = all(r('name', 'equals'), all(), r('age', 'inRange', 5, 1));
    expect(validateQuery(query, config, { maxRules: 1 })).toEqual([
      { path: [0], code: 'missing-value' },
      { path: [1], code: 'empty-group' },
      { path: [2], code: 'range-order' },
      { path: [], code: 'max-rules' },
    ]);
  });

  it('describes a condition on one line', () => {
    const query = all(r('age', 'inRange', 1, 9), {
      join: 'or',
      not: true,
      items: [r('city', 'in', ['bog', 'Cali']), r('active', 'equals', true)],
    });
    expect(describeQuery(query, config)).toBe(
      'Age is between 1 and 9 and not (city is one of Bogotá, Cali or active is Yes)',
    );
  });

  const a = r('name', 'blank');
  const b = r('age', 'blank');

  it('steps into and out of groups', () => {
    const query = all(a, all(b));
    const down = stepQueryNode(query, [0], 1, 3)!;
    expect(down.path).toEqual([0, 0]);
    expect(down.query).toEqual(all(all(a, b)));
    const out = stepQueryNode(down.query, [0, 0], -1, 3)!;
    expect(out.query).toEqual(all(a, all(b)));
    expect(stepQueryNode(query, [0], -1, 3)).toBeUndefined();
  });

  it('refuses a move into itself or past the depth limit', () => {
    const query = all(all(a), all());
    expect(moveQueryNode(query, [0], [0], 0, 3)).toBeUndefined();
    expect(moveQueryNode(query, [1], [0], 0, 2)).toBeUndefined();
    expect(moveQueryNode(query, [0], [], 2, 3)!.path).toEqual([1]);
  });
});
