import { describe, expect, it, vi } from 'vitest';
import { createSparseCells } from './sparse-cells.js';

describe('sparse unbound cells', () => {
  it('returns the configured empty value for untouched coordinates', () => {
    const s = createSparseCells({
      rowCount: 100000,
      columnCount: 100000,
      emptyValue: '-',
    });
    expect(s.getCellData(5, 5)).toBe('-');
    expect(s.size).toBe(0);
    expect(
      createSparseCells({ rowCount: 1, columnCount: 1 }).getCellData(0, 0),
    ).toBe('');
  });

  it('writing changes only that coordinate', () => {
    const onChange = vi.fn();
    const s = createSparseCells<string>({
      rowCount: 3,
      columnCount: 3,
      onChange,
    });
    s.setCellData(1, 2, 'x');
    expect(s.getCellData(1, 2)).toBe('x');
    expect(s.getCellData(2, 1)).toBe('');
    expect(s.size).toBe(1);
    expect(onChange).toHaveBeenCalledWith({
      row: 1,
      column: 2,
      value: 'x',
      cleared: false,
    });
  });

  it('clearing releases the entry', () => {
    const onChange = vi.fn();
    const s = createSparseCells<string>({
      rowCount: 3,
      columnCount: 3,
      onChange,
    });
    s.setCellData(0, 0, 'x');
    s.clearCell(0, 0);
    s.clearCell(0, 0);
    expect(s.size).toBe(0);
    expect(s.getCellData(0, 0)).toBe('');
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('validates indices and shrinks populated dimensions', () => {
    const s = createSparseCells<number>({ rowCount: 3, columnCount: 3 });
    expect(() => s.setCellData(3, 0, 1)).toThrow(/outside/);
    expect(() => s.getCellData(0, -1)).toThrow();
    expect(() => s.getCellData(0.5, 0)).toThrow();
    s.setCellData(2, 2, 1);
    s.setCellData(0, 0, 2);
    expect(s.resize(2, 2)).toEqual({ dropped: 1 });
    expect(s.entries()).toEqual([{ row: 0, column: 0, value: 2 }]);
    expect(s.rowCount).toBe(2);
    expect(() => s.resize(-1, 1)).toThrow();
    expect(() =>
      createSparseCells({ rowCount: 1.5, columnCount: 1 }),
    ).toThrow();
    expect(s.unbound).toBe(true);
  });
});
