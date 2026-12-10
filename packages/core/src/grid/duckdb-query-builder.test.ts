import { describe, expect, it } from 'vitest';
import { buildGridQueries } from './duckdb-query-builder.js';

const base = {
  asset: 'people',
  columns: ['name', 'age'],
  offset: 20,
  limit: 10,
};

describe('duckdb query builder', () => {
  it('binds values and shares the predicate between page and count', () => {
    const q = buildGridQueries({
      ...base,
      filters: [
        { column: 'age', op: 'gt', value: 30 },
        { column: 'name', op: 'contains', value: 'a_b' },
      ],
      sort: [{ column: 'age', direction: 'desc' }],
    });
    expect(q.page.sql).toBe(
      'SELECT "name", "age" FROM people WHERE "age" > ? AND "name" ILIKE ? ESCAPE \'\\\' ORDER BY "age" DESC LIMIT 10 OFFSET 20',
    );
    expect(q.page.params).toEqual([30, '%a\\_b%']);
    expect(q.count.sql).toBe(
      'SELECT COUNT(*) AS total FROM people WHERE "age" > ? AND "name" ILIKE ? ESCAPE \'\\\'',
    );
    expect(q.count.params).toEqual(q.page.params);
  });
  it('rejects columns and assets outside the allowlist', () => {
    expect(() =>
      buildGridQueries({
        ...base,
        filters: [{ column: 'name; DROP TABLE x', op: 'eq', value: 1 }],
      }),
    ).toThrow('not allowed');
    expect(() => buildGridQueries({ ...base, asset: 'a b' })).toThrow(
      'Invalid asset',
    );
    expect(() =>
      buildGridQueries({
        ...base,
        sort: [{ column: 'nope', direction: 'asc' }],
      }),
    ).toThrow();
  });
  it('keeps injection text out of the SQL and clamps the page', () => {
    const q = buildGridQueries({
      ...base,
      offset: -5,
      limit: 2.9,
      filters: [{ column: 'name', op: 'eq', value: "x' OR 1=1" }],
    });
    expect(q.page.sql).not.toContain('OR 1=1');
    expect(q.page.sql).toContain('LIMIT 2 OFFSET 0');
    expect(q.page.params).toEqual(["x' OR 1=1"]);
  });
});
