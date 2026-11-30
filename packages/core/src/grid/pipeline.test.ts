import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { rowModelStages } from './pipeline.js';
import { DuplicateRowIdError } from './identity.js';

const rows = [
  { id: 1, group: 'a' },
  { id: 2, group: 'b' },
  { id: 3, group: 'a' },
];
const columns = [{ id: 'id', field: 'id' }] as const;
const getRowId = (row: (typeof rows)[number]) => row.id;

it('memoizes declared stage inputs and reports only the stages that ran', () => {
  const api = createGrid({ batching: 'sync', rows, columns, getRowId });
  const listener = vi.fn();
  api.on('rowModel:recomputed', listener);
  expect(api.getRowModel().visible).toEqual(rows);
  expect(listener).toHaveBeenLastCalledWith({ stages: rowModelStages });
  api.setPipeline({ pageSize: 2 });
  expect(api.getVisibleRows()).toEqual(rows.slice(0, 2));
  expect(listener).toHaveBeenLastCalledWith({
    stages: ['paginate', 'visible'],
  });
  const model = api.getRowModel();
  api.setColumnWidth('id', 300);
  expect(api.getRowModel()).toBe(model);
  expect(listener).toHaveBeenCalledTimes(2);
  api.setPipeline({ filter: () => false });
  expect(api.getStageRows('visible')).toEqual([]);
  expect(listener).toHaveBeenLastCalledWith({
    stages: rowModelStages.slice(1),
  });
  expect(Object.isFrozen(api.getStageRows('filter'))).toBe(true);
});

it('groups after sorting and paginates the flattened group order', () => {
  const api = createGrid({ batching: 'sync', rows, columns, getRowId });
  api.setSort([{ columnId: 'id', direction: 'desc' }]);
  api.setPipeline({ groupBy: (row) => row.group, pageSize: 2 });
  expect(api.getStageRows('sort').map(getRowId)).toEqual([3, 2, 1]);
  expect(api.getStageRows('group').map(getRowId)).toEqual([3, 1, 2]);
  expect(api.getVisibleRows().map(getRowId)).toEqual([3, 1]);
});

it('keeps selected stable IDs across refresh and rejects duplicates atomically', () => {
  const api = createGrid({ batching: 'sync', rows, columns, getRowId });
  api.setSelection(['2']);
  api.focusCell('2', 'id');
  const refreshed = rows.map((row) => ({ ...row })).reverse();
  api.setRows(refreshed);
  expect(api.getRowById('2')?.data).toBe(refreshed[1]);
  expect(api.getRowIndex('3')).toBe(0);
  expect(api.getState().selection.rowIds).toEqual(['2']);
  expect(api.getState().focusedCell).toEqual({ rowId: '2', columnId: 'id' });
  const state = api.getState();
  expect(() => api.setRows([rows[0]!, rows[0]!])).toThrow(DuplicateRowIdError);
  expect(api.getState()).toBe(state);
  api.setRows([rows[0]!]);
  expect(api.getState().focusedCell).toBeUndefined();
});

it('warns once when an instance uses fallback index keys', () => {
  const onWarning = vi.fn();
  const api = createGrid({
    batching: 'sync',
    rows,
    columns,
    onWarning,
    development: true,
  });
  api.setRows([rows[1]!, rows[0]!]);
  expect(api.getRowById('0')?.data).toBe(rows[1]);
  expect(onWarning).toHaveBeenCalledOnce();
});
