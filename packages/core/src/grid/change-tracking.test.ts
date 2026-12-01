import { expect, it, vi } from 'vitest';
import { createChangeTracking } from './change-tracking.js';
import { createGrid, GridConfigError } from './create-grid.js';

type Row = { id: number; name: string; when: Date; tags: string[] };
const rows = (): Row[] =>
  [1, 2, 3, 4].map((id) => ({
    id,
    name: `n${id}`,
    when: new Date(0),
    tags: ['a'],
  }));
const make = (extra = {}) => {
  const api = createGrid<Row>({
    batching: 'sync',
    rows: rows(),
    columns: [{ id: 'name', field: 'name' }],
    getRowId: (r) => r.id,
  });
  const onChange = vi.fn();
  const t = createChangeTracking(api, {
    getRowId: (r) => r.id,
    onChange,
    ...extra,
  });
  return { api, t, onChange };
};
const ids = (api: ReturnType<typeof make>['api']) =>
  api.getVisibleRows().map((r) => r.id);

it('records original and current values per field and row states', () => {
  const { t } = make();
  t.updateRow('1', { name: 'x' });
  t.addRow({ id: 9, name: 'new', when: new Date(0), tags: [] });
  t.deleteRow('3');
  const p = t.getPendingChanges();
  expect(p.count).toBe(3);
  expect(p.updated[0]?.fields).toEqual([
    { field: 'name', original: 'n1', current: 'x' },
  ]);
  expect(t.getRowChangeState('1')).toBe('updated');
  expect(t.getRowChangeState('9')).toBe('added');
  expect(t.getRowChangeState('3')).toBe('deleted');
  expect(t.getRowChangeState('2')).toBe('unchanged');
  expect(t.hasChanges).toBe(true);
  expect(t.getCellAria('1', 'name')).toEqual({
    dirty: true,
    description: 'modified',
  });
});

it('clears the dirty flag when a value returns to the original, with deep equality', () => {
  const { t } = make();
  t.updateRow('1', { name: 'x' });
  t.updateRow('1', { name: 'n1' });
  expect(t.getRowChangeState('1')).toBe('unchanged');
  t.updateRow('2', { when: new Date(0), tags: ['a'] });
  expect(t.hasChanges).toBe(false);
  t.updateRow('2', { tags: ['b'] });
  expect(t.isCellDirty('2', 'tags')).toBe(true);
});

it('removes an added row deleted before commit from the change set', () => {
  const { t } = make();
  t.addRow({ id: 9, name: 'n', when: new Date(), tags: [] });
  t.deleteRow('9');
  expect(t.getPendingChanges().count).toBe(0);
});

it('rolls back order and deleted rows, also under a sort', () => {
  const { api, t } = make();
  api.setSort([{ columnId: 'name', direction: 'desc' }]);
  t.updateRow('2', { name: 'zz' });
  t.addRow({ id: 9, name: 'a', when: new Date(), tags: [] }, 0);
  t.deleteRow('4');
  expect(ids(api)).toEqual([2, 4, 3, 1, 9]);
  t.rollbackTransaction();
  expect(t.hasChanges).toBe(false);
  api.setSort([]);
  expect(ids(api)).toEqual([1, 2, 3, 4]);
  expect(api.getRowById('2')?.data.name).toBe('n2');
});

it('hides deleted rows on request and commits a new baseline', () => {
  const { api, t } = make({ deletedRows: 'hidden' });
  t.deleteRow('1');
  expect(ids(api)).toEqual([2, 3, 4]);
  t.setDeletedRowDisplay('strikethrough');
  expect(ids(api)).toEqual([1, 2, 3, 4]);
  const done = t.commitTransaction();
  expect(done.deleted).toHaveLength(1);
  expect(ids(api)).toEqual([2, 3, 4]);
  expect(t.hasChanges).toBe(false);
  t.rollbackTransaction();
  expect(ids(api)).toEqual([2, 3, 4]);
});

it('requires an active transaction and validates input', () => {
  const { t, onChange } = make({ autoBegin: false });
  expect(() => t.updateRow('1', { name: 'x' })).toThrow(GridConfigError);
  t.beginTransaction();
  t.updateRow('1', { name: 'x' });
  expect(onChange).toHaveBeenLastCalledWith({ count: 1, hasChanges: true });
  expect(() => t.beginTransaction()).toThrow(GridConfigError);
  expect(() => t.updateRow('99', {})).toThrow(GridConfigError);
  expect(() =>
    t.addRow({ id: 1, name: '', when: new Date(), tags: [] }),
  ).toThrow('duplicate');
  expect(() => t.setDirtyIndicator('x' as never)).toThrow(GridConfigError);
});
