import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import {
  DuplicateRowIdError,
  InvalidRowIdError,
  type DuplicateRowIdInfo,
} from './identity.js';

type Row = { sku: string | number; name: string };
const columns = [{ id: 'name', field: 'name' }] as const;
const rows: Row[] = [
  { sku: 'a', name: 'A' },
  { sku: 'b', name: 'B' },
  { sku: 'c', name: 'C' },
];

it('sets rowNode.id to String(getRowId) and coerces numbers', () => {
  const api = createGrid<Row>({
    batching: 'sync',
    rows: [{ sku: 7, name: 'x' }],
    columns,
    getRowId: (row) => row.sku,
  });
  expect(api.getRowNode('7')?.id).toBe('7');
  expect(api.getRowNode('8')).toBeUndefined();
});

it('looks nodes up by id and keeps identity across replacement and reorder', () => {
  const api = createGrid<Row>({
    batching: 'sync',
    rows,
    columns,
    getRowId: (row) => String(row.sku),
  });
  api.setSelection(['b']);
  const refetched = rows.map((row) => ({ ...row })).reverse();
  api.setRows(refetched);
  expect(api.getRowNode('b')?.data).toBe(refetched[1]);
  expect(api.getRowNode('b')?.index).toBe(1);
  expect(api.getState().selection.rowIds).toEqual(['b']);
});

it('reports duplicates and lets the first occurrence win', () => {
  const seen: DuplicateRowIdInfo[] = [];
  const warn = vi.fn();
  const first = { sku: 'a', name: 'first' };
  const api = createGrid<Row>({
    batching: 'sync',
    rows: [first, { sku: 'a', name: 'second' }],
    columns,
    getRowId: (row) => String(row.sku),
    onDuplicateRowId: (info) => seen.push(info),
    development: true,
    onWarning: warn,
  });
  expect(seen).toEqual([{ id: 'a', index: 1, firstIndex: 0 }]);
  expect(api.getRowNode('a')?.data).toBe(first);
  expect(warn).toHaveBeenCalledOnce();
});

it('still rejects duplicates when no handler is given', () => {
  expect(() =>
    createGrid<Row>({
      rows: [rows[0]!, rows[0]!],
      columns,
      getRowId: (row) => String(row.sku),
    }),
  ).toThrow(DuplicateRowIdError);
});

it('rejects an undefined id in development mode', () => {
  expect(() =>
    createGrid<Row>({
      rows,
      columns,
      development: true,
      getRowId: () => undefined as unknown as string,
    }),
  ).toThrow(InvalidRowIdError);
});

it('generates sequential ids without getRowId', () => {
  const api = createGrid<Row>({ batching: 'sync', rows, columns });
  expect(api.getRowNode('0')?.data).toBe(rows[0]);
  expect(api.getRowNode('2')?.data).toBe(rows[2]);
});
