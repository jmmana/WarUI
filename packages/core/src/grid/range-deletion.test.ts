import { describe, expect, it } from 'vitest';
import { invertDeletion, planRangeDeletion } from './range-deletion.js';

const data: Record<string, Record<string, unknown>> = {
  r1: { a: 1, b: 'x', c: null },
  r2: { a: 2, b: '', c: 'z' },
};
const get = (r: string, c: string) => data[r]![c];

describe('range deletion', () => {
  it('plans changes and skips what cannot change', () => {
    const plan = planRangeDeletion(
      { rowIds: ['r1', 'r2'], columnIds: ['a', 'b', 'c'] },
      get,
      { readOnlyColumns: ['c'], requiredColumns: new Set(['a']) },
    );
    expect(plan.changes).toEqual([
      { rowId: 'r1', columnId: 'b', oldValue: 'x', newValue: null },
    ]);
    expect(plan.skipped.map((s) => s.reason)).toEqual([
      'required',
      'read-only-column',
      'required',
      'already-empty',
      'read-only-column',
    ]);
  });
  it('skips read-only rows and honours empty values', () => {
    const plan = planRangeDeletion(
      { rowIds: ['r1', 'r2'], columnIds: ['a'] },
      get,
      { readOnlyRows: ['r2'], emptyValue: () => 0 },
    );
    expect(plan.changes).toEqual([
      { rowId: 'r1', columnId: 'a', oldValue: 1, newValue: 0 },
    ]);
    expect(plan.skipped[0]).toEqual({
      rowId: 'r2',
      columnId: 'a',
      reason: 'read-only-row',
    });
  });
  it('inverts a plan', () => {
    const plan = planRangeDeletion(
      { rowIds: ['r1'], columnIds: ['a', 'b'] },
      get,
    );
    expect(invertDeletion(plan)).toEqual([
      { rowId: 'r1', columnId: 'a', oldValue: null, newValue: 1 },
      { rowId: 'r1', columnId: 'b', oldValue: null, newValue: 'x' },
    ]);
  });
});
