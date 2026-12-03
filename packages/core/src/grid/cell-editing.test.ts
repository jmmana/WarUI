import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import { createCellEditing } from './cell-editing.js';

type Row = { id: number; name: string; sku: string; stock: number };
const rows = (): Row[] =>
  [1, 2, 3].map((id) => ({ id, name: `P${id}`, sku: `S${id}`, stock: id }));
const make = () => {
  const api = createGrid<Row>({
    batching: 'sync',
    rows: rows(),
    columns: [
      { id: 'name', field: 'name', header: 'Name' },
      { id: 'sku', field: 'sku' },
      { id: 'stock', field: 'stock' },
    ],
    getRowId: (r) => r.id,
  });
  const onCellValueChanged = vi.fn();
  const ed = createCellEditing(api, {
    columns: [
      { id: 'name', editable: true },
      { id: 'stock', editable: true },
    ],
    onCellValueChanged,
  });
  return { api, ed, onCellValueChanged };
};

it('commits a changed value and fires the event once', () => {
  const { api, ed, onCellValueChanged } = make();
  expect(ed.startEditing('1', 'name')).toBe(true);
  expect(ed.isEditing()).toBe(true);
  expect(ed.getEditingCell()).toMatchObject({ rowId: '1', value: 'P1' });
  ed.setEditorValue('Widget');
  expect(ed.stopEditing()).toBe(true);
  expect(api.getRowNode('1')?.data.name).toBe('Widget');
  expect(onCellValueChanged).toHaveBeenCalledOnce();
  expect(onCellValueChanged).toHaveBeenCalledWith({
    rowId: '1',
    columnId: 'name',
    oldValue: 'P1',
    newValue: 'Widget',
  });
  expect(ed.getState()).toBe('idle');
});

it('cancel restores the value and logs nothing', () => {
  const { api, ed, onCellValueChanged } = make();
  ed.startEditing('2', 'name');
  ed.setEditorValue('zzz');
  ed.stopEditing(true);
  expect(api.getRowNode('2')?.data.name).toBe('P2');
  expect(onCellValueChanged).not.toHaveBeenCalled();
});

it('an unchanged commit does not fire the event', () => {
  const { ed, onCellValueChanged } = make();
  ed.startEditing('1', 'name');
  expect(ed.stopEditing()).toBe(true);
  expect(onCellValueChanged).not.toHaveBeenCalled();
});

it('never edits a non-editable column and ignores stopEditing when idle', () => {
  const { ed } = make();
  expect(ed.startEditing('1', 'sku')).toBe(false);
  expect(ed.isEditing()).toBe(false);
  expect(ed.stopEditing()).toBe(false);
  expect(ed.stopEditing(true)).toBe(false);
  expect(() => ed.startEditing('9', 'name')).toThrow(GridConfigError);
  ed.setColumnEditable('sku', true);
  expect(ed.startEditing('1', 'sku')).toBe(true);
});

it('coerces numbers and keeps editing on invalid input', () => {
  const { api, ed } = make();
  ed.startEditing('1', 'stock');
  ed.setEditorValue('abc');
  expect(ed.stopEditing()).toBe(false);
  expect(ed.isEditing()).toBe(true);
  ed.setEditorValue('42');
  ed.stopEditing();
  expect(api.getRowNode('1')?.data.stock).toBe(42);
});

it('commits a running edit when another starts and survives refreshes', () => {
  const { api, ed } = make();
  ed.startEditing('1', 'name');
  ed.setEditorValue('A');
  ed.startEditing('2', 'name');
  expect(api.getRowNode('1')?.data.name).toBe('A');
  api.setRows(rows());
  expect(ed.isEditing()).toBe(true);
  api.setRows(rows().filter((r) => r.id !== 2));
  expect(ed.isEditing()).toBe(false);
  expect(ed.getEditorLabel('1', 'name')).toBe('Name, row 1');
});
