import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { createRowAdd } from './row-add.js';
import { createRowDelete, type RowDeleteOptions } from './row-delete.js';

interface Item {
  id: number | string;
  name: string;
}

function setup(options: RowDeleteOptions<Item> = {}, count = 5) {
  const api = createGrid<Item>({
    batching: 'sync',
    rows: Array.from({ length: count }, (_, i) => ({
      id: i + 1,
      name: `Row ${i + 1}`,
    })),
    columns: [
      { id: 'id', field: 'id' },
      { id: 'name', field: 'name' },
    ],
    getRowId: (row) => String(row.id),
  });
  return { api, del: createRowDelete(api, options) };
}
const names = (api: ReturnType<typeof setup>['api']) =>
  api.getState().rows.map((r) => r.name);

afterEach(() => vi.useRealTimers());

describe('createRowDelete', () => {
  it('soft-deletes several rows and reports them as delete changes', async () => {
    const onRowsDeleted = vi.fn();
    const { api, del } = setup({ onRowsDeleted });
    const result = await del.deleteRows(['1', 3]);
    expect(result.deleted).toEqual(['1', '3']);
    expect(api.getRowCount()).toBe(5);
    expect(del.isDeleted('1')).toBe(true);
    expect(del.isRowReadOnly('3')).toBe(true);
    expect(del.getRowClass('1')).toBe('war-row--deleted');
    expect(del.getRowClass('2')).toBe('');
    expect(del.getChanges().map((c) => [c.rowId, c.type])).toEqual([
      ['1', 'delete'],
      ['3', 'delete'],
    ]);
    expect(onRowsDeleted).toHaveBeenCalledOnce();
  });

  it('can be cancelled by onBeforeRowsDelete', async () => {
    const a = setup({ onBeforeRowsDelete: (e) => e.cancel() });
    expect((await a.del.deleteRows(['1'])).cancelled).toBe(true);
    expect(a.del.isDeleted('1')).toBe(false);
    const b = setup({ onBeforeRowsDelete: () => false, softDelete: false });
    expect((await b.del.deleteRows(['1'])).cancelled).toBe(true);
    expect(b.api.getRowCount()).toBe(5);
  });

  it('asks for confirmation and honours a refusal', async () => {
    const confirm = vi
      .fn()
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true);
    const { del } = setup({ confirmDelete: confirm });
    expect((await del.deleteRows(['1'])).cancelled).toBe(true);
    expect(del.isDeleted('1')).toBe(false);
    expect((await del.deleteRows(['1'])).deleted).toEqual(['1']);
    expect(confirm).toHaveBeenCalledTimes(2);
  });

  it('undoes a soft delete', async () => {
    const { del } = setup();
    await del.deleteRows(['2']);
    expect(del.canUndo()).toBe(true);
    expect(del.undoDelete()).toEqual(['2']);
    expect(del.isDeleted('2')).toBe(false);
    expect(del.getChanges()).toEqual([]);
    expect(del.undoDelete()).toEqual([]);
  });

  it('removes rows immediately and undo restores original positions', async () => {
    const { api, del } = setup({ softDelete: false });
    await del.deleteRows(['2', '4']);
    expect(names(api)).toEqual(['Row 1', 'Row 3', 'Row 5']);
    expect(del.getChanges()).toEqual([]);
    del.undoDelete();
    expect(names(api)).toEqual(['Row 1', 'Row 2', 'Row 3', 'Row 4', 'Row 5']);
  });

  it('ends undo for a hard delete after the timeout', async () => {
    vi.useFakeTimers();
    const { api, del } = setup({ softDelete: false, undoTimeoutMs: 1000 });
    await del.deleteRows(['1']);
    expect(del.canUndo()).toBe(true);
    vi.advanceTimersByTime(1001);
    expect(del.canUndo()).toBe(false);
    expect(del.undoDelete()).toEqual([]);
    expect(api.getRowCount()).toBe(4);
  });

  it('makes a hard delete final with a zero timeout', async () => {
    const { del } = setup({ softDelete: false, undoTimeoutMs: 0 });
    await del.deleteRows(['1']);
    expect(del.canUndo()).toBe(false);
  });

  it('drops an unsaved new row without a delete record', async () => {
    const { api } = setup();
    const add = createRowAdd(api, {});
    const del = createRowDelete(api, { rowAdd: add });
    const { rowId } = add.addRow();
    const result = await del.deleteRows([rowId]);
    expect(result.removedNew).toEqual([rowId]);
    expect(result.deleted).toEqual([]);
    expect(del.getChanges()).toEqual([]);
    expect(del.canUndo()).toBe(false);
    expect(api.getRowCount()).toBe(5);
  });

  it('cancels the editor of a deleted row', async () => {
    const stopEditing = vi.fn(() => true);
    const { del } = setup({
      editing: { getEditingCell: () => ({ rowId: '2' }), stopEditing },
    });
    await del.deleteRows(['2']);
    expect(stopEditing).toHaveBeenCalledWith(true);
  });

  it('deletes every row', async () => {
    const { api, del } = setup({ softDelete: false });
    await del.deleteRows(['1', '2', '3', '4', '5']);
    expect(api.getRowCount()).toBe(0);
    del.undoDelete();
    expect(api.getRowCount()).toBe(5);
  });

  it('skips read-only, unknown and already deleted rows', async () => {
    const { del } = setup({ isRowReadOnly: (id) => id === '2' });
    const result = await del.deleteRows(['1', '2', 'zz']);
    expect(result.deleted).toEqual(['1']);
    expect(result.skipped).toEqual([
      { id: '2', reason: 'read-only' },
      { id: 'zz', reason: 'unknown' },
    ]);
    const again = await del.deleteRows(['1']);
    expect(again.skipped).toEqual([{ id: '1', reason: 'already-deleted' }]);
  });

  it('deletes the selection or focused row with the Delete key', async () => {
    const { api, del } = setup();
    api.setSelection(['1', '2']);
    expect(del.handleKeydown({ key: 'Delete', inEditor: true })).toBe(false);
    expect(del.handleKeydown({ key: 'a' })).toBe(false);
    expect(del.handleKeydown({ key: 'Delete' })).toBe(true);
    await Promise.resolve();
    expect(del.isDeleted('1') && del.isDeleted('2')).toBe(true);
    api.setSelection([]);
    api.setFocusedCell({ rowId: '4', columnId: 'name' });
    del.handleKeydown({ key: 'Delete' });
    await Promise.resolve();
    expect(del.isDeleted('4')).toBe(true);
    const off = setup({ deleteKey: false });
    off.api.setSelection(['1']);
    expect(off.del.handleKeydown({ key: 'Delete' })).toBe(false);
  });

  it('announces deletion and undo', async () => {
    const onAnnounce = vi.fn();
    const { del } = setup({ onAnnounce });
    await del.deleteRows(['1', '2']);
    expect(onAnnounce).toHaveBeenLastCalledWith(
      '2 rows deleted. Undo is available.',
    );
    del.undoDelete();
    expect(onAnnounce).toHaveBeenLastCalledWith('2 rows restored');
  });

  it('accepts soft deletes and removes the rows', async () => {
    const { api, del } = setup();
    await del.deleteRows(['1', '2']);
    expect(del.acceptDeletes()).toBe(2);
    expect(api.getRowCount()).toBe(3);
    expect(del.canUndo()).toBe(false);
  });

  it('validates options', () => {
    const { api } = setup();
    expect(() => createRowDelete(api, { undoTimeoutMs: -1 })).toThrow();
    expect(() => createRowDelete(api, { deleteKey: '' })).toThrow();
  });
});
