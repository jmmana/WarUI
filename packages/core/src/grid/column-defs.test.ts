import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import {
  parseFieldPath,
  resolveColumnDefs,
  type FieldPath,
} from './column-defs.js';

interface Order {
  id: number;
  total: number;
  customer: { name: string; address?: { city: string } | null };
}
const rows: Order[] = [
  { id: 1, total: 5, customer: { name: 'a', address: { city: 'Rome' } } },
  { id: 2, total: 6, customer: { name: 'b', address: null } },
];

describe('typed column definitions', () => {
  it('restricts field to row keys and nested paths up to depth 4', () => {
    expectTypeOf<'customer.address.city'>().toExtend<FieldPath<Order>>();
    expectTypeOf<'totl'>().not.toExtend<FieldPath<Order>>();
    type Deep = { a: { b: { c: { d: { e: number } } } } };
    expectTypeOf<'a.b.c.d'>().toExtend<FieldPath<Deep>>();
    expectTypeOf<'a.b.c.d.e'>().not.toExtend<FieldPath<Deep>>();
    resolveColumnDefs<Order>([
      // @ts-expect-error totl is not a key of Order
      { field: 'totl' },
    ]);
  });

  it('types valueGetter params and reads values', () => {
    const { columns } = resolveColumnDefs<Order>([
      {
        id: 'double',
        valueGetter: ({ row }) => {
          expectTypeOf(row).toEqualTypeOf<Order>();
          return row.total * 2;
        },
      },
    ]);
    const grid = createGrid({ rows, columns, development: false });
    expect(grid.getCellValue(rows[0]!, 'double')).toBe(10);
  });

  it('resolves nested paths null-safely and numeric keys', () => {
    const { columns } = resolveColumnDefs<Order>([
      { field: 'customer.address.city' },
    ]);
    const grid = createGrid({ rows, columns, development: false });
    expect(grid.getCellValue(rows[0]!, 'customer.address.city')).toBe('Rome');
    expect(
      grid.getCellValue(rows[1]!, 'customer.address.city'),
    ).toBeUndefined();
    const numeric = resolveColumnDefs<{ 1: string }>([{ field: '1' }]);
    const g2 = createGrid({
      rows: [{ 1: 'one' }],
      columns: numeric.columns,
      development: false,
    });
    expect(g2.getCellValue({ 1: 'one' }, '1')).toBe('one');
  });

  it('supports escaped literal dots', () => {
    expect(parseFieldPath('a\\.b.c')).toEqual(['a.b', 'c']);
    type Row = { 'a.b': number };
    const { columns } = resolveColumnDefs<Row>([{ field: 'a\\.b' }]);
    const grid = createGrid({
      rows: [{ 'a.b': 3 }],
      columns,
      development: false,
    });
    expect(grid.getCellValue({ 'a.b': 3 }, 'a\\.b')).toBe(3);
  });

  it('warns once per column without field or valueGetter', () => {
    const onWarning = vi.fn();
    const { columns } = resolveColumnDefs<Order>([{ id: 'x' }, { id: 'y' }], {
      development: true,
      onWarning,
    });
    expect(onWarning).toHaveBeenCalledTimes(2);
    const grid = createGrid({ rows, columns, development: false });
    expect(grid.getCellValue(rows[0]!, 'x')).toBeUndefined();
  });

  it('derives ids and suffixes duplicates deterministically', () => {
    const onWarning = vi.fn();
    const { columns } = resolveColumnDefs<Order>(
      [
        { field: 'id' },
        { field: 'id' },
        { id: 'id-2', field: 'total' },
        { field: 'total' },
      ],
      { development: true, onWarning },
    );
    expect(columns.map((c) => c.id)).toEqual(['id', 'id-2', 'id-2-2', 'total']);
    expect(onWarning).toHaveBeenCalledTimes(2);
    const same = resolveColumnDefs<Order>([{ field: 'id' }, { field: 'id' }], {
      development: false,
    });
    expect(same.columns.map((c) => c.id)).toEqual(['id', 'id-2']);
  });

  it('requires ariaLabel for an empty header and validates widths', () => {
    const onWarning = vi.fn();
    const { headers } = resolveColumnDefs<Order>(
      [
        { field: 'id', header: '' },
        { field: 'total', header: '', ariaLabel: 'Total' },
        {
          field: 'customer.name',
          header: 'Name',
          width: 10,
          minWidth: 40,
          maxWidth: 90,
        },
      ],
      { development: true, onWarning },
    );
    expect(onWarning).toHaveBeenCalledTimes(1);
    expect(headers[1]?.label).toBe('Total');
    expect(headers[2]?.width).toBe(40);
    expect(() =>
      resolveColumnDefs<Order>([{ field: 'id', minWidth: 9, maxWidth: 3 }]),
    ).toThrow(GridConfigError);
    expect(() =>
      resolveColumnDefs<Order>([{ field: '__proto__.x' as 'id' }]),
    ).toThrow(GridConfigError);
  });

  it('allows two columns bound to one field', () => {
    const { columns } = resolveColumnDefs<Order>([
      { id: 'a', field: 'total' },
      { id: 'b', field: 'total' },
    ]);
    expect(columns.map((c) => c.id)).toEqual(['a', 'b']);
  });
});
