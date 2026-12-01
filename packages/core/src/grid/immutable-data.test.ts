import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { createImmutableData, type RowDataUpdated } from './immutable-data.js';

type Row = { id: number; v: number };
const rows: Row[] = [1, 2, 3, 4].map((id) => ({ id, v: 0 }));
const make = (data: readonly Row[] = rows) =>
  createGrid<Row>({
    batching: 'sync',
    rows: data,
    columns: [{ id: 'id', field: 'id' }],
    getRowId: (r) => r.id,
  });

it('ignores the same array and an identical copy', () => {
  const api = make();
  const events: RowDataUpdated[] = [];
  const data = createImmutableData(api, {
    getRowId: (r) => r.id,
    onRowDataUpdated: (e) => events.push(e),
  });
  const spy = vi.spyOn(api, 'setRows');
  const same = [...rows];
  data.setRowData(same);
  data.setRowData(same);
  expect(spy).not.toHaveBeenCalled();
  expect(events).toHaveLength(1);
  expect(events[0]).toMatchObject({ updated: 0, unchanged: 4, applied: false });
});

it('counts only changed references and handles insert plus remove', () => {
  const api = make();
  const events: RowDataUpdated[] = [];
  const data = createImmutableData(api, {
    getRowId: (r) => r.id,
    onRowDataUpdated: (e) => events.push(e),
  });
  data.setRowData([{ id: 1, v: 1 }, rows[1]!, rows[2]!, rows[3]!]);
  expect(events[0]).toMatchObject({ updated: 1, unchanged: 3, applied: true });
  data.setRowData([rows[1]!, { id: 9, v: 0 }]);
  expect(events[1]).toMatchObject({ added: 1, removed: 3, unchanged: 1 });
  expect(events[1]?.scrollPreserved).toBe(true);
});

it('accepts frozen arrays and an empty array', () => {
  const api = make();
  const data = createImmutableData(api, { getRowId: (r) => r.id });
  data.setRowData(Object.freeze([...rows]));
  data.setRowData([]);
  expect(api.getRowCount()).toBe(0);
});

it('moves focus to the nearest survivor when the focused row is removed', () => {
  const api = make();
  const events: RowDataUpdated[] = [];
  const data = createImmutableData(api, {
    getRowId: (r) => r.id,
    onRowDataUpdated: (e) => events.push(e),
  });
  api.setFocusedCell({ rowId: '2', columnId: 'id' });
  data.setRowData([rows[0]!, rows[2]!, rows[3]!]);
  expect(api.getFocusedCell()).toEqual({ rowId: '3', columnId: 'id' });
  expect(events[0]?.focusMoved).toEqual({ from: '2', to: '3' });
  api.setFocusedCell({ rowId: '3', columnId: 'id' });
  data.setRowData([rows[0]!]);
  expect(api.getFocusedCell()?.rowId).toBe('1');
});

it('keeps focus on an unchanged row and reports no scroll preservation without ids', () => {
  const api = make();
  const events: RowDataUpdated[] = [];
  const data = createImmutableData(api, {
    onRowDataUpdated: (e) => events.push(e),
  });
  api.setFocusedCell({ rowId: '1', columnId: 'id' });
  data.setRowData([{ id: 1, v: 5 }, ...rows.slice(1)]);
  expect(api.getFocusedCell()?.rowId).toBe('1');
  expect(events[0]?.scrollPreserved).toBe(false);
});
