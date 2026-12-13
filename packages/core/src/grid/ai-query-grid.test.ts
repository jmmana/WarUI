import { describe, expect, it } from 'vitest';
import {
  aiQueryGrid,
  columnTypesFromResult,
  isReadOnlySql,
} from './ai-query-grid.js';

describe('ai query grid', () => {
  it('accepts only read-only SQL', () => {
    expect(isReadOnlySql('SELECT * FROM t;')).toBe(true);
    expect(isReadOnlySql('with a as (select 1) select * from a')).toBe(true);
    expect(isReadOnlySql('select 1; drop table t')).toBe(false);
    expect(isReadOnlySql('delete from t')).toBe(false);
  });
  it('prefers metadata types', () => {
    expect(columnTypesFromResult([{ a: 1, b: 'x' }], { b: 'varchar' })).toEqual(
      { a: 'number', b: 'varchar' },
    );
  });
  it('rejects writes without calling the adapter', async () => {
    let called = false;
    const adapter = {
      runQuery: () => {
        called = true;
        return Promise.resolve({ rows: [] });
      },
    };
    expect((await aiQueryGrid('drop table t', adapter)).ok).toBe(false);
    expect(called).toBe(false);
    expect((await aiQueryGrid('select 1', adapter)).ok).toBe(true);
  });
});
