// @vitest-environment node
import { expect, it } from 'vitest';
import { resolveColumnDefs } from './column-defs.js';
import { createGrid, GridDisposedError } from './create-grid.js';

it('exports columns in grid order and follows the current row sort', () => {
  const { columns } = resolveColumnDefs<{
    id: number;
    name: string;
    notes: string;
  }>([
    { field: 'name', header: 'Customer', exportHeader: 'Buyer' },
    { field: 'notes', exportable: false },
    { field: 'id', header: 'Order' },
  ]);
  const grid = createGrid({
    columns,
    rows: [
      { id: 1, name: 'Ada', notes: 'private' },
      { id: 2, name: 'Lin', notes: 'private' },
    ],
    batching: 'sync',
  });
  expect(grid.hasCapability('export')).toBe(true);
  grid.setSort([{ columnId: 'id', direction: 'desc' }]);
  expect(grid.exportData({ format: 'csv', fileName: 'orders' })).toEqual({
    fileName: 'orders.csv',
    text: 'Buyer,Order\r\nLin,2\r\nAda,1',
  });
  expect(
    grid.exportData({
      format: 'csv',
      fileName: 'orders.csv',
      includeHeader: false,
    }),
  ).toEqual({
    fileName: 'orders.csv',
    text: 'Lin,2\r\nAda,1',
  });
  grid.dispose();
  expect(() => grid.exportData({ format: 'csv' })).toThrow(GridDisposedError);
});

it('quotes headers for an empty grid and defaults the file name', () => {
  const grid = createGrid({
    rows: [],
    columns: [{ id: 'order', header: 'Order, "ref"\n番号' }],
  });
  expect(grid.exportData({ format: 'csv' })).toEqual({
    fileName: 'export.csv',
    text: '"Order, ""ref""\n番号"',
  });
  expect(grid.exportData({ format: 'csv', includeHeader: false }).text).toBe(
    '',
  );
});

it('preserves Unicode and escapes cells', () => {
  const grid = createGrid({
    rows: [{ name: '🌍 東京,"JP"\nJapan', notes: null }],
    columns: [
      { id: 'name', field: 'name' },
      { id: 'notes', field: 'notes' },
    ],
  });
  expect(grid.exportData({ format: 'csv' }).text).toBe(
    'name,notes\r\n"🌍 東京,""JP""\nJapan",',
  );
});
