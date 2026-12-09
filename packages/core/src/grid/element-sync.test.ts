// @vitest-environment happy-dom
import { afterEach, expect, it } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';

interface Row extends Record<string, unknown> {
  id: number;
  name: string;
}

const mount = (ids: number[], group = 'orders') => {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Row>;
  grid.gridOptions = { getRowId: (row) => row.id };
  grid.columns = [
    { id: 'name', field: 'name', header: 'Name', editable: true },
  ];
  grid.rowData = ids.map((id) => ({ id, name: `n${id}` }));
  grid.selectionMode = 'multiple';
  grid.syncGroup = group;
  document.body.append(grid);
  return grid;
};
const settle = async (...grids: WarGridElement<Row>[]) => {
  for (let i = 0; i < 3; i++) {
    for (const grid of grids) grid.api!.flush();
    await Promise.resolve();
  }
};

afterEach(() => document.body.replaceChildren());

it('mirrors selection, sort and filters without shrinking the source', async () => {
  const left = mount([1, 2, 3]);
  const right = mount([1, 3]);
  const other = mount([1, 2], 'else');
  left.api!.setSelection(['1', '2']);
  await settle(left, right);
  expect(right.api!.getState().selection.rowIds).toEqual(['1']);
  expect(left.api!.getState().selection.rowIds).toEqual(['1', '2']);
  expect(other.api!.getState().selection.rowIds).toEqual([]);
  left.api!.setSort([{ columnId: 'name', direction: 'desc' }]);
  await settle(left, right);
  expect(right.api!.getState().query.sort).toHaveLength(1);
  left.quickFilter = 'n3';
  expect(right.quickFilter).toBe('n3');
});

it('leaves out what syncOptions switches off', async () => {
  const left = mount([1, 2]);
  const right = mount([1, 2]);
  right.syncOptions = { selection: false };
  left.api!.setSelection(['2']);
  await settle(left, right);
  expect(right.api!.getState().selection.rowIds).toEqual([]);
});

it('keeps the old value when war-before-cell-edit is cancelled', () => {
  const grid = mount([1]);
  grid.addEventListener('war-before-cell-edit', (event) =>
    event.preventDefault(),
  );
  grid.startEditing('1', 'name');
  const input = grid.querySelector<HTMLInputElement>('input.wg-editor')!;
  input.value = 'changed';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  grid.stopEditing();
  expect(grid.api!.getRowNode('1')!.data.name).toBe('n1');
});
