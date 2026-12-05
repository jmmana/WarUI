import { describe, expect, it } from 'vitest';
import { createGrid } from './create-grid.js';
import {
  bindMatrix,
  createMatrixSource,
  validateMatrix,
  type MatrixRow,
} from './matrix-binding.js';

const keys = ['a', 'b', 'c'];
const rowMajor = () => [
  [1, 2, 3],
  [4, 5, 6],
];
const colMajor = () => [
  [1, 4],
  [2, 5],
  [3, 6],
];
const ok = (r: ReturnType<typeof createMatrixSource>) => {
  if (!r.ok) throw new Error('expected ok');
  return r.source;
};

describe('matrix binding', () => {
  it('both orientations display the same cell matrix', () => {
    const a = ok(createMatrixSource({ data: rowMajor(), columnKeys: keys }));
    const b = ok(
      createMatrixSource({
        data: colMajor(),
        columnKeys: keys,
        arrayLayout: 'columns',
      }),
    );
    expect(b.toRows()).toEqual(a.toRows());
    expect(b.rowCount).toBe(2);
    expect(b.columnCount).toBe(3);
  });

  it('edits the backing array at the expected index', () => {
    const rows = rowMajor();
    const cols = colMajor();
    ok(createMatrixSource({ data: rows, columnKeys: keys })).setCellValue(
      1,
      2,
      60,
    );
    ok(
      createMatrixSource({
        data: cols,
        columnKeys: keys,
        arrayLayout: 'columns',
      }),
    ).setCellValue(1, 2, 60);
    expect(rows[1]![2]).toBe(60);
    expect(cols[2]![1]).toBe(60);
  });

  it('returns explicit validation errors for ragged shapes', () => {
    const r = createMatrixSource({ data: [[1, 2, 3], [4]], columnKeys: keys });
    expect(r.ok).toBe(false);
    expect(r.errors[0]).toMatchObject({ code: 'ragged', index: 1 });
    expect(validateMatrix(colMajor().slice(1), keys, 'columns')[0]?.code).toBe(
      'column-count',
    );
    expect(
      validateMatrix([[1], [1, 2]], ['a'], 'columns').some(
        (e) => e.code === 'ragged' || e.code === 'column-count',
      ),
    ).toBe(true);
  });

  it('handles empty arrays and duplicate keys', () => {
    const empty = ok(createMatrixSource({ data: [], columnKeys: keys }));
    expect(empty.rowCount).toBe(0);
    expect(empty.toRows()).toEqual([]);
    const dup = createMatrixSource({ data: [], columnKeys: ['a', 'a'] });
    expect(dup.ok).toBe(false);
    expect(dup.errors[0]?.code).toBe('duplicate-column-key');
    expect(
      createMatrixSource({ data: [[1], 2] as never, columnKeys: ['a'] }).ok,
    ).toBe(false);
  });

  it('appends observations and feeds the grid with named headings', () => {
    const cols = colMajor();
    const source = ok(
      createMatrixSource({
        data: cols,
        columnKeys: keys,
        arrayLayout: 'columns',
        headings: { a: 'Alpha' },
      }),
    );
    source.appendRow([7, 8, 9]);
    expect(cols[0]).toEqual([1, 4, 7]);
    expect(() => source.appendRow([1])).toThrow();
    expect(() => source.getCellValue(9, 0)).toThrow();
    const grid = createGrid<MatrixRow>({
      batching: 'sync',
      development: false,
      rows: [],
      columns: source.toColumns(),
      getRowId: (r) => r.__key,
    });
    const binding = bindMatrix(grid, source);
    expect(grid.getState().rows).toHaveLength(3);
    expect(source.toColumns()[0]?.header).toBe('Alpha');
    source.setCellValue(0, 0, 100);
    binding.refresh();
    expect(grid.getState().rows[0]?.a).toBe(100);
    expect(source.getRowKey(2)).toBe('r2');
  });
});
