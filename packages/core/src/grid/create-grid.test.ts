// @vitest-environment node
import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import {
  createGrid,
  GridConfigError,
  GridDisposedError,
  type ColumnDef,
} from './create-grid.js';

type Row = { name: string; details: { price: number }; hidden: boolean };
const row: Row = { name: 'Pencil', details: { price: 4 }, hidden: false };

describe('headless grid', () => {
  it('runs in Node and isolates inputs without freezing user rows', () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');
    const rows = [row];
    const grid = createGrid({ rows, columns: [{ id: 'name', field: 'name' }] });
    rows.length = 0;
    expect(grid.getRowCount()).toBe(1);
    expect(grid.getVisibleRows()).toEqual([row]);
    expect(grid.getVisibleRows()[0]).toBe(row);
    expect(Object.isFrozen(row)).toBe(false);
  });

  it('supports columns with zero rows and independent instances', () => {
    const first = createGrid({
      rows: [],
      columns: [{ id: 'name', field: 'name' }],
      strict: true,
    } as const satisfies Parameters<typeof createGrid<Row>>[0]);
    const second = createGrid({ rows: [row], columns: [] });
    expect(first.getRowCount()).toBe(0);
    first.dispose();
    expect(second.getRowCount()).toBe(1);
  });

  it('throws a typed error from every API method after disposal', () => {
    const grid = createGrid({ rows: [row], columns: [] });
    grid.dispose();
    for (const call of [
      () => grid.getVisibleRows(),
      () => grid.getRowCount(),
      () => grid.getColumns(),
      () => grid.getCellValue(row, 'name'),
    ]) {
      expect(call).toThrow(GridDisposedError);
    }
  });
});

describe('grid columns', () => {
  it('constrains top-level fields and infers the getter row type', () => {
    expectTypeOf<'details.price'>().toExtend<
      NonNullable<ColumnDef<Row>['field']>
    >();
    expectTypeOf<'name'>().toExtend<NonNullable<ColumnDef<Row>['field']>>();
    const grid = createGrid({
      rows: [row],
      columns: [
        {
          id: '计算',
          field: 'name',
          valueGetter: (value) => value.details.price,
        },
        { id: 'blank' },
      ],
    });
    expect(grid.getCellValue(row, '计算')).toBe(4);
    expect(grid.getCellValue(row, 'blank')).toBeUndefined();
    expect(grid.getColumns()).toHaveLength(2);
  });

  it('validates options from untyped callers with an actionable path', () => {
    expect(() =>
      createGrid({ rows: [row], columns: [{ id: 'name' }, { id: 'name' }] }),
    ).toThrow('columns[1].id: duplicate column id "name"');
    const malformed = {
      id: 'bad',
      valueGetter: 'details.price',
    } as unknown as ColumnDef<Row>;
    expect(() => createGrid({ rows: [row], columns: [malformed] })).toThrow(
      'columns[0].valueGetter: expected a function',
    );
    const unknown = { id: 'bad', field: 'nmae' } as unknown as ColumnDef<Row>;
    const onWarning = vi.fn();
    expect(() =>
      createGrid({ rows: [row], columns: [unknown], strict: true }),
    ).toThrow(GridConfigError);
    expect(
      createGrid({ rows: [row], columns: [unknown], onWarning }).getCellValue(
        row,
        'bad',
      ),
    ).toBeUndefined();
    expect(onWarning).toHaveBeenCalledWith(
      'columns[0].field: unknown field "nmae"',
    );
  });

  it('propagates a getter error without changing the row model', () => {
    const problem = new Error('Cannot compute');
    const grid = createGrid({
      rows: [row],
      columns: [
        {
          id: 'error',
          valueGetter: () => {
            throw problem;
          },
        },
      ],
    });
    expect(() => grid.getCellValue(row, 'error')).toThrow(problem);
    expect(grid.getRowCount()).toBe(1);
  });
});
