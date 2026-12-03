import { expect, it } from 'vitest';
import {
  columnLettersToIndex,
  createReferenceResolver,
  indexToColumnLetters,
  type ReferenceOptions,
} from './cell-references.js';
import { createGrid, GridConfigError } from './create-grid.js';

type Row = { id: number; a: number; b: number; c: number };
const rows: Row[] = [1, 2, 3, 4, 5].map((id) => ({ id, a: id, b: id, c: id }));
const make = (options: ReferenceOptions = {}, hideB = false) => {
  const api = createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [
      { id: 'a', field: 'a' },
      { id: 'b', field: 'b', hidden: hideB },
      { id: 'c', field: 'c' },
    ],
    getRowId: (r) => r.id,
  });
  return createReferenceResolver(api, options);
};
const cells = (r: ReturnType<ReturnType<typeof make>['resolveReference']>) =>
  r.ok
    ? r.ranges.reduce((n, x) => n + x.columnIds.length * x.rowIndices.length, 0)
    : -1;

it('converts column letters beyond Z', () => {
  expect(columnLettersToIndex('A')).toBe(0);
  expect(columnLettersToIndex('Z')).toBe(25);
  expect(columnLettersToIndex('aa')).toBe(26);
  expect(columnLettersToIndex('XFD')).toBe(16383);
  expect(columnLettersToIndex('A1')).toBe(-1);
  for (const i of [0, 25, 26, 51, 701, 702, 16383])
    expect(columnLettersToIndex(indexToColumnLetters(i))).toBe(i);
  expect(indexToColumnLetters(26)).toBe('AA');
  expect(indexToColumnLetters(27)).toBe('AB');
});

it('resolves relative, absolute and mixed references', () => {
  const r = make();
  for (const ref of ['B2', '$B$2', 'B$2', '$B2', 'b2']) {
    const res = r.resolveReference(ref);
    expect(cells(res)).toBe(1);
  }
  const res = r.resolveReference('b$2');
  expect(res.ok && res.normalized).toBe('B$2');
  const one = r.resolveReference('B2');
  expect(one.ok && one.ranges[0]).toMatchObject({
    columnIds: ['b'],
    rowIndices: [1],
  });
});

it('resolves ranges, whole columns, whole rows and unions', () => {
  const r = make();
  expect(cells(r.resolveReference('A1:C5'))).toBe(15);
  expect(cells(r.resolveReference('A:A'))).toBe(5);
  expect(cells(r.resolveReference('2:2'))).toBe(3);
  expect(cells(r.resolveReference('A1,C3'))).toBe(2);
  expect(cells(r.resolveReference('$A$1:B2'))).toBe(4);
});

it('normalizes reversed ranges', () => {
  const r = make();
  const res = r.resolveReference('C5:A1');
  expect(res.ok && res.normalized).toBe('A1:C5');
  const col = r.resolveReference('C:A');
  expect(col.ok && col.normalized).toBe('A:C');
});

it('returns #REF! out of bounds and #ERROR! for bad text', () => {
  const r = make();
  expect(r.resolveReference('A6')).toEqual({ ok: false, error: '#REF!' });
  expect(r.resolveReference('D1')).toEqual({ ok: false, error: '#REF!' });
  expect(r.resolveReference('A1:A99')).toEqual({ ok: false, error: '#REF!' });
  expect(r.resolveReference('A0')).toEqual({ ok: false, error: '#REF!' });
  expect(r.resolveReference('LOG10')).toEqual({ ok: false, error: '#REF!' });
  expect(r.resolveReference('A1:B')).toEqual({ ok: false, error: '#ERROR!' });
  expect(r.resolveReference('A')).toEqual({ ok: false, error: '#ERROR!' });
  expect(r.resolveReference('')).toEqual({ ok: false, error: '#ERROR!' });
  expect(r.resolveReference('A1:B2:C3')).toEqual({
    ok: false,
    error: '#ERROR!',
  });
});

it('differs between visual and columnId mode when a column is hidden', () => {
  const visual = make({}, true);
  const stable = make({ formulas: { referenceMode: 'columnId' } }, true);
  const v = visual.resolveReference('B1');
  const s = stable.resolveReference('B1');
  expect(v.ok && v.ranges[0]?.columnIds).toEqual(['c']);
  expect(s.ok && s.ranges[0]?.columnIds).toEqual(['b']);
  expect(visual.resolveReference('C1').ok).toBe(false);
  expect(visual.getColumnLetters('c')).toBe('B');
  expect(stable.getColumnLetters('c')).toBe('C');
});

it('supports an explicit column letter map', () => {
  const r = make({ formulas: { columnLetterMap: { A: 'c', D: 'a' } } });
  const res = r.resolveReference('A1:D1');
  expect(res.ok && res.ranges[0]?.columnIds).toEqual(['c', 'a']);
  expect(r.resolveReference('B1').ok).toBe(false);
  expect(() => make({ formulas: { columnLetterMap: { A: 'x' } } })).toThrow(
    GridConfigError,
  );
});

it('keeps index addressing under sorting and addresses cells', () => {
  const api = createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [{ id: 'a', field: 'a' }],
    getRowId: (r) => r.id,
  });
  const r = createReferenceResolver(api);
  api.setSort([{ columnId: 'a', direction: 'desc' }]);
  const res = r.resolveReference('A1');
  expect(res.ok && res.ranges[0]?.rowIndices).toEqual([0]);
  expect(r.getCellAddress('3', 'a')).toBe('A3');
  expect(r.getCellAddress('9', 'a')).toBeUndefined();
  expect(r.getCellAddress('3', 'zz')).toBeUndefined();
  const byId = createReferenceResolver(api, {
    formulas: { rowAddressing: 'rowId' },
  });
  const q = byId.resolveReference('A2:A3');
  expect(q.ok && q.ranges[0]?.rowIndices).toEqual([1, 2]);
  expect(byId.getCellAddress('4', 'a')).toBe('A4');
});

it('validates options', () => {
  expect(() => make({ formulas: { referenceMode: 'x' as 'visual' } })).toThrow(
    GridConfigError,
  );
  expect(() => make({ formulas: { rowAddressing: 'x' as 'index' } })).toThrow(
    GridConfigError,
  );
  expect(() => make({ formulas: { maxColumns: 0 } })).toThrow(GridConfigError);
});
