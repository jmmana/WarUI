import { describe, expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { createRowAdd, type RowAddedEvent } from './row-add.js';

interface Item {
  id: number | string;
  desc: string;
  amount: number;
}

function setup(options: Parameters<typeof createRowAdd<Item>>[1] = {}) {
  const api = createGrid<Item>({
    batching: 'sync',
    rows: [
      { id: 1, desc: 'Team lunch', amount: 10 },
      { id: 2, desc: 'Taxi', amount: 20 },
      { id: 3, desc: 'Hotel', amount: 30 },
    ],
    columns: [
      { id: 'id', field: 'id' },
      { id: 'desc', field: 'desc' },
      { id: 'amount', field: 'amount' },
    ],
    getRowId: (row) => String(row.id),
  });
  return { api, add: createRowAdd(api, options) };
}

describe('createRowAdd', () => {
  it('adds at the top, bottom, after the focused row and after an id', () => {
    const { api, add } = setup({ focusNewRow: false });
    add.addRow({ desc: 'top' }, 'top');
    add.addRow({ desc: 'bottom' }, 'bottom');
    expect(api.getState().rows.map((r) => r.desc)).toEqual([
      'top',
      'Team lunch',
      'Taxi',
      'Hotel',
      'bottom',
    ]);
    api.setFocusedCell({ rowId: '2', columnId: 'desc' });
    add.addRow({ desc: 'after focus' }, 'after-focused');
    add.addRow({ desc: 'after 3' }, { afterRowId: '3' });
    expect(api.getState().rows.map((r) => r.desc)).toEqual([
      'top',
      'Team lunch',
      'Taxi',
      'after focus',
      'Hotel',
      'after 3',
      'bottom',
    ]);
    expect(() => add.addRow({}, { afterRowId: 'zzz' })).toThrow();
    expect(() => add.addRow({}, 'middle' as never)).toThrow();
  });

  it('assigns unique temporary ids and marks rows as new', () => {
    const { add } = setup();
    const ids = Array.from({ length: 50 }, () => add.addRow().rowId);
    expect(new Set(ids).size).toBe(50);
    expect(add.rowState(ids[0] as string)).toBe('new');
    expect(add.rowState('1')).toBe('saved');
    expect(() => add.rowState('nope')).toThrow();
  });

  it('uses a custom getTempId and rejects collisions', () => {
    let n = 0;
    const { add } = setup({ getTempId: () => `tmp-${++n}` });
    expect(add.addRow().rowId).toBe('tmp-1');
    n = 0;
    expect(() => add.addRow()).toThrow(/in use/);
  });

  it('runs defaultRowValues for each new row and lets data win', () => {
    const fn = vi.fn(({ index }: { index: number }) => ({
      desc: `row at ${index}`,
      amount: 5,
    }));
    const { add } = setup({ defaultRowValues: fn });
    const a = add.addRow();
    const b = add.addRow({ amount: 9 });
    expect(fn).toHaveBeenCalledTimes(2);
    expect(a.row.desc).toBe('row at 0');
    expect(b.row.amount).toBe(9);
    add.defaultRowValues(() => ({ desc: 'changed' }));
    expect(add.addRow().row.desc).toBe('changed');
  });

  it('reports onRowAdded and focuses the new row', () => {
    const onRowAdded = vi.fn();
    const { api, add } = setup({ onRowAdded, startEditing: false });
    const { rowId } = add.addRow();
    expect(onRowAdded).toHaveBeenCalledOnce();
    const event = onRowAdded.mock.calls[0]?.[0] as RowAddedEvent<Item>;
    expect(event.rowId).toBe(rowId);
    expect(event.startEditing).toBe(false);
    expect(event.announcement).toContain('top');
    expect(api.getFocusedCell()).toEqual({ rowId, columnId: 'id' });
  });

  it('counts new rows as dirty adds in getChanges', () => {
    const { add } = setup();
    expect(add.isDirty()).toBe(false);
    const { rowId } = add.addRow({ desc: 'x' });
    const changes = add.getChanges();
    expect(changes).toHaveLength(1);
    expect(changes[0]).toMatchObject({ rowId, type: 'add', columnId: null });
    expect(add.isDirty(rowId)).toBe(true);
    expect(add.acceptNewRows()).toBe(1);
    expect(add.getChanges()).toEqual([]);
    expect(add.rowState(rowId)).toBe('saved');
  });

  it('cancels an unedited new row but keeps an edited one', () => {
    const { api, add } = setup();
    const a = add.addRow();
    expect(add.cancelNewRow(a.rowId)).toBe(true);
    expect(api.getRowCount()).toBe(3);
    const b = add.addRow();
    const node = api.getRowNode(b.rowId)!;
    const rows = api.getState().rows.slice();
    rows[node.index] = { ...node.data, desc: 'typed' };
    api.setRows(rows);
    expect(add.cancelNewRow(b.rowId)).toBe(false);
    expect(api.getRowCount()).toBe(4);
    expect(add.discardNewRow(b.rowId)).toBe(true);
    expect(api.getRowCount()).toBe(3);
    expect(add.cancelNewRow('1')).toBe(false);
  });

  it('swaps a temporary id for the server id and keeps selection and focus', () => {
    const { api, add } = setup();
    const { rowId } = add.addRow({ desc: 'x' });
    api.setSelection([rowId, '2']);
    const swapped = add.replaceTempId(rowId, 99);
    expect(swapped.rowId).toBe('99');
    expect(api.getRowNode(rowId)).toBeUndefined();
    expect(api.getState().selection.rowIds).toEqual(['99', '2']);
    expect(api.getFocusedCell()?.rowId).toBe('99');
    expect(add.rowState('99')).toBe('saved');
    expect(add.getChanges()).toEqual([]);
    expect(() => add.replaceTempId('2', 100)).toThrow();
    const other = add.addRow();
    expect(() => add.replaceTempId(other.rowId, 2)).toThrow(/in use/);
  });

  it('keeps new rows visible when a filter would hide them', () => {
    const { api, add } = setup();
    api.setPipeline({ filterText: { columnId: 'desc', text: 'lunch' } });
    const top = add.addRow({ desc: 'New expense' }, 'top');
    const bottom = add.addRow({ desc: 'Bottom expense' }, 'bottom');
    expect(api.getVisibleRows().map((r) => r.desc)).toEqual(['Team lunch']);
    expect(add.getVisibleRows().map((r) => r.id)).toEqual([
      top.rowId,
      1,
      bottom.rowId,
    ]);
  });

  it('lets the model order new rows while sorting', () => {
    const { api, add } = setup();
    api.setSort([{ columnId: 'amount', direction: 'desc' }]);
    add.addRow({ amount: 15 });
    expect(api.getVisibleRows().map((r) => r.amount)).toEqual([30, 20, 15, 10]);
  });

  it('creates a real row from the placeholder and updates it while typing', () => {
    const { api, add } = setup({ newRowPlaceholder: true });
    expect(add.placeholderInput('desc', '')).toBeUndefined();
    const id = add.placeholderInput('desc', 'T');
    expect(id).toBeDefined();
    expect(api.getRowCount()).toBe(4);
    expect(add.placeholderInput('desc', 'Taxi')).toBe(id);
    expect(api.getRowCount()).toBe(4);
    expect(api.getRowNode(id!)?.data.desc).toBe('Taxi');
    expect(add.cancelNewRow(id!)).toBe(false);
    add.resetPlaceholder();
    expect(add.placeholderInput('desc', 'Next')).not.toBe(id);
    expect(api.getRowCount()).toBe(5);
    expect(() => add.placeholderInput('nope', 'x')).toThrow();
  });

  it('rejects placeholder input when disabled', () => {
    const { add } = setup();
    expect(() => add.placeholderInput('desc', 'x')).toThrow();
    add.setNewRowPlaceholder(true);
    expect(add.isPlaceholderEnabled()).toBe(true);
  });

  it('handles many quick additions', () => {
    const { api, add } = setup();
    for (let i = 0; i < 200; i++) add.addRow();
    expect(api.getRowCount()).toBe(203);
    expect(add.getNewRowIds()).toHaveLength(200);
  });

  it('puts a new row into the group of its default value', () => {
    const api = createGrid<Item>({
      batching: 'sync',
      rows: [
        { id: 1, desc: 'a', amount: 1 },
        { id: 2, desc: 'b', amount: 2 },
      ],
      columns: [
        { id: 'id', field: 'id' },
        { id: 'desc', field: 'desc' },
      ],
      getRowId: (row) => String(row.id),
      grouping: { groupBy: ['desc'] },
    });
    const add = createRowAdd(api, {
      defaultRowValues: () => ({ desc: 'b' }),
    });
    add.addRow();
    const group = api.getGroupedRows().find((g) => g.key === 'b');
    expect(group?.childCount).toBe(2);
  });

  it('stops tracking after dispose and validates options', () => {
    const { api, add } = setup();
    add.addRow();
    api.dispose();
    expect(add.getNewRowIds()).toEqual([]);
    expect(() =>
      createRowAdd(setup().api, { position: 'x' as never }),
    ).toThrow();
    expect(() => createRowAdd(setup().api, { idField: '' })).toThrow();
  });
});
