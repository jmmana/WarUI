import { describe, expect, it } from 'vitest';
import {
  deleteColumns,
  insertColumns,
  shiftColumnReferences,
} from './structure-edit.js';

const cols = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

describe('structure edit', () => {
  it('inserts columns with generated ids and a default type', () => {
    const r = insertColumns(cols, 1, 2, { defaultType: 'number' });
    expect(r.columns.map((c) => c.id)).toEqual([
      'a',
      'column-1',
      'column-2',
      'b',
      'c',
    ]);
    expect(r.columns[1]!.type).toBe('number');
    expect(insertColumns([{ id: 'column-1' }], 0).added).toEqual(['column-2']);
  });
  it('protects columns and honours a veto', () => {
    const r = deleteColumns(cols, ['a', 'b'], { protectedIds: ['a'] });
    expect(r.columns.map((c) => c.id)).toEqual(['a', 'c']);
    expect(r.protected).toEqual(['a']);
    expect(deleteColumns(cols, ['b'], { veto: () => true }).vetoed).toBe(true);
    expect(
      insertColumns(cols, 0, 1, { veto: () => true }).columns,
    ).toHaveLength(3);
  });
  it('shifts references after an insert or delete', () => {
    expect(
      shiftColumnReferences('=SUM(B2:D2)+$C$1', {
        kind: 'insert',
        index: 2,
        count: 1,
      }),
    ).toBe('=SUM(B2:E2)+$D$1');
    expect(
      shiftColumnReferences('=A1+C1+B1', {
        kind: 'delete',
        index: 1,
        count: 1,
      }),
    ).toBe('=A1+B1+#REF!');
    expect(
      shiftColumnReferences('=Z1', { kind: 'insert', index: 0, count: 1 }),
    ).toBe('=AA1');
  });
});
