import { describe, expect, it } from 'vitest';
import * as t from './range-tools.js';

const r = (a: number, b: number, c: number, d: number) => ({
  startRow: a,
  endRow: b,
  startColumn: c,
  endColumn: d,
});
const cells = (rs: readonly ReturnType<typeof r>[]) =>
  rs.reduce((n, x) => n + t.rangeCellCount(x), 0);

describe('range tools', () => {
  it('subtracts a block and keeps the rest', () => {
    const out = t.subtractRange([r(0, 4, 0, 4)], r(1, 2, 1, 2));
    expect(cells(out)).toBe(25 - 4);
    expect(t.subtractRange([r(0, 1, 0, 1)], r(5, 6, 5, 6))).toEqual([
      r(0, 1, 0, 1),
    ]);
    expect(t.subtractRange([r(0, 1, 0, 1)], r(0, 1, 0, 1))).toEqual([]);
  });
  it('restricts axes', () => {
    const a = { rowIndex: 2, columnIndex: 3 };
    const c = { rowIndex: 7, columnIndex: 9 };
    expect(t.restrictToAxis(a, c, 'row')).toEqual({
      rowIndex: 2,
      columnIndex: 9,
    });
    expect(t.restrictToAxis(a, c, 'column')).toEqual({
      rowIndex: 7,
      columnIndex: 3,
    });
    expect(t.restrictToAxis(a, c, 'both')).toEqual(c);
  });
  it('highlights headers and builds header ranges', () => {
    expect(t.highlightedHeaders([r(1, 2, 0, 0), r(4, 4, 2, 3)])).toEqual({
      rows: [1, 2, 4],
      columns: [0, 2, 3],
    });
    expect(t.headerRange('column', 2, 10, 5)).toEqual(r(0, 9, 2, 2));
    expect(t.headerRange('row', 3, 10, 5)).toEqual(r(3, 3, 0, 4));
    expect(t.headerRange('all', 0, 10, 5)).toEqual(r(0, 9, 0, 4));
  });
  it('counts huge ranges and maps to ids', () => {
    expect(t.rangeCellCount(r(0, 999_999, 0, 99))).toBe(100_000_000);
    expect(t.rangeToRowIds(r(1, 2, 0, 0), ['a', 'b', 'c', 'd'])).toEqual([
      'b',
      'c',
    ]);
  });
  it('splits writable columns', () => {
    expect(t.splitWritableColumns(r(0, 0, 0, 3), (c) => c % 2 === 0)).toEqual({
      writable: [0, 2],
      refused: [1, 3],
    });
  });
  it('tiles and expands pastes', () => {
    expect(
      t.expandPaste([['a', 'b']], { rows: 2, columns: 4 }, 'tile'),
    ).toEqual([
      ['a', 'b', 'a', 'b'],
      ['a', 'b', 'a', 'b'],
    ]);
    expect(t.expandPaste([['a']], { rows: 2, columns: 2 }, 'expand')).toEqual([
      ['a', ''],
      ['', ''],
    ]);
    expect(t.expandPaste([], { rows: 1, columns: 1 }, 'tile')).toEqual([]);
  });
  it('upserts by key', () => {
    const out = t.upsertRows(
      [{ id: 1, n: 'a' }],
      [
        { id: 1, n: 'b' },
        { id: 2, n: 'c' },
      ],
      'id',
    );
    expect(out).toMatchObject({ updated: 1, added: 1 });
    expect(out.rows).toEqual([
      { id: 1, n: 'b' },
      { id: 2, n: 'c' },
    ]);
  });
  it('scales auto-scroll with edge distance', () => {
    expect(t.autoScrollStep(100)).toBe(0);
    expect(t.autoScrollStep(0)).toBe(24);
    expect(t.autoScrollStep(20, { maxSpeed: 10 })).toBe(5);
  });
});
