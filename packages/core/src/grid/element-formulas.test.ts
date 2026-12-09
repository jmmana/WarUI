// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';

interface Row extends Record<string, unknown> {
  id: number;
  qty: number;
  price: number;
  total: string | number;
}

const mount = () => {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Row>;
  grid.gridOptions = { getRowId: (row) => row.id };
  grid.columns = [
    { id: 'qty', field: 'qty', editable: true, editor: 'number' },
    { id: 'price', field: 'price' },
    {
      id: 'total',
      field: 'total',
      editable: true,
      format: { type: 'number' },
    },
  ];
  grid.rowData = [
    { id: 1, qty: 2, price: 10, total: '=A1*B1' },
    { id: 2, qty: 1, price: 5, total: '=A2*B2' },
    { id: 3, qty: 0, price: 0, total: '=SUM(C1:C2)' },
  ];
  grid.formulas = true;
  document.body.append(grid);
  return grid;
};
const totals = (grid: WarGridElement<Row>) =>
  grid
    .api!.getVisibleRows()
    .map((row) => grid.api!.getCellValue(row, 'total'));
const edit = (grid: WarGridElement<Row>, column: string, text: string) => {
  expect(grid.startEditing('1', column)).toBe(true);
  const input = grid.querySelector<HTMLInputElement>('.wg-editor')!;
  const opened = input.value;
  input.value = text;
  input.dispatchEvent(new Event('input'));
  grid.stopEditing();
  return opened;
};

afterEach(() => document.body.replaceChildren());

it('calculates, recalculates dependents and sorts by the result', async () => {
  const grid = mount();
  await vi.waitFor(() => expect(totals(grid)).toEqual([20, 5, 25]));
  edit(grid, 'qty', '3');
  expect(totals(grid)).toEqual([30, 5, 35]);
  expect(grid.textContent).toContain('35');
  grid.api!.setSort([{ columnId: 'total', direction: 'asc' }]);
  expect(totals(grid)).toEqual([5, 30, 35]);
});

it('edits the formula text, and takes formulas in number cells', async () => {
  const grid = mount();
  await vi.waitFor(() => expect(totals(grid)[0]).toBe(20));
  expect(edit(grid, 'total', '=B1+1')).toBe('=A1*B1');
  expect(totals(grid)[0]).toBe(11);
  edit(grid, 'qty', '=B2');
  expect(grid.api!.getCellValue(grid.api!.getRowNode('1')!.data, 'qty')).toBe(
    5,
  );
  edit(grid, 'total', '=C1');
  expect(totals(grid)[0]).toBe('#CYCLE!');
  expect(grid.textContent).toContain('#CYCLE!');
});

it('never runs cell text and leaves unlisted columns as text', async () => {
  const grid = mount();
  grid.formulas = { columns: ['total'] };
  await vi.waitFor(() => expect(totals(grid)[0]).toBe(20));
  edit(grid, 'total', '=alert(1)');
  expect(totals(grid)[0]).toBe('#NAME?');
  grid.formulas = false;
  expect(totals(grid)[0]).toBe('=A1*B1');
});
