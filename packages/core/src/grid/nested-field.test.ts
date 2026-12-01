import { expect, it } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import { resolveFieldPath } from './field-path.js';

interface Customer {
  id: number;
  address?: { city?: string | null } | null;
  account?: { limits: { credit: number } };
  items?: { name: string }[];
  'address.city'?: string;
}

const make = (rows: Customer[], suppressFieldDotNotation?: boolean) =>
  createGrid<Customer>({
    batching: 'sync',
    rows,
    columns: [
      { id: 'city', field: 'address.city' },
      { id: 'credit', field: 'account.limits.credit' },
      { id: 'first', field: 'items.0.name' },
    ],
    getRowId: (row) => row.id,
    ...(suppressFieldDotNotation !== undefined && { suppressFieldDotNotation }),
  });

it('resolves a.b.c and array indices', () => {
  const row: Customer = {
    id: 1,
    address: { city: 'Madrid' },
    account: { limits: { credit: 50 } },
    items: [{ name: 'x' }],
  };
  const api = make([row]);
  expect(api.getCellValue(row, 'city')).toBe('Madrid');
  expect(api.getCellValue(row, 'credit')).toBe(50);
  expect(api.getCellValue(row, 'first')).toBe('x');
});

it('resolves missing intermediates to undefined without throwing', () => {
  const rows: Customer[] = [
    { id: 1 },
    { id: 2, address: null },
    { id: 3, address: { city: null } },
  ];
  const api = make(rows);
  expect(api.getCellValue(rows[0]!, 'city')).toBeUndefined();
  expect(api.getCellValue(rows[1]!, 'city')).toBeUndefined();
  expect(api.getCellValue(rows[2]!, 'city')).toBeNull();
  expect(api.getCellValue(rows[0]!, 'credit')).toBeUndefined();
});

it('treats the whole string as one key when dot notation is suppressed', () => {
  const row: Customer = {
    id: 1,
    'address.city': 'Literal',
    address: { city: 'Nested' },
  };
  expect(make([row], true).getCellValue(row, 'city')).toBe('Literal');
  expect(make([row]).getCellValue(row, 'city')).toBe('Nested');
});

it('does not mutate the source and reads class getters', () => {
  class Box {
    get inner() {
      return { v: 7 };
    }
  }
  const data = { a: { b: 1 } };
  const before = JSON.stringify(data);
  expect(resolveFieldPath(data, 'a.b.c')).toBeUndefined();
  expect(JSON.stringify(data)).toBe(before);
  expect(resolveFieldPath(new Box(), 'inner.v')).toBe(7);
});

it('rejects prototype-polluting and empty segments', () => {
  for (const field of ['__proto__.x', 'a.constructor', 'prototype', 'a..b'])
    expect(() =>
      createGrid<Customer>({
        rows: [],
        columns: [{ id: 'x', field: field as 'address.city' }],
      }),
    ).toThrow(GridConfigError);
  expect(resolveFieldPath({}, '__proto__.polluted')).toBeUndefined();
  expect(() =>
    createGrid<Customer>({
      rows: [],
      columns: [],
      suppressFieldDotNotation: 'yes' as unknown as boolean,
    }),
  ).toThrow(GridConfigError);
});
