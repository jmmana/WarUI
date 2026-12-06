import { describe, expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { createChangeTracking } from './change-tracking.js';

interface Row {
  id: number;
  name: string;
  tags: string[];
}

function setup(options: Parameters<typeof createChangeTracking<Row>>[1] = {}) {
  const grid = createGrid<Row>({
    batching: 'sync',
    getRowId: (r) => r.id,
    rows: [
      { id: 1, name: 'Ada', tags: ['a'] },
      { id: 2, name: 'Bob', tags: [] },
      { id: 3, name: 'Cy', tags: ['c'] },
    ],
    columns: [
      { id: 'name', field: 'name', sortable: true },
      { id: 'tags', field: 'tags' },
    ],
  });
  const tracker = createChangeTracking(grid, {
    getRowId: (r) => r.id,
    ...options,
  });
  const edit = (id: number, patch: Partial<Row>) =>
    grid.setRows(
      grid.getState().rows.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    );
  return { grid, tracker, edit };
}

describe('change tracking', () => {
  it('is dirty only when the value differs from the original', () => {
    const { tracker, edit } = setup();
    expect(tracker.isDirty()).toBe(false);
    edit(1, { name: 'Zed' });
    expect(tracker.isDirty()).toBe(true);
    expect(tracker.isDirty('1')).toBe(true);
    expect(tracker.isDirty('1', 'name')).toBe(true);
    expect(tracker.isDirty('1', 'tags')).toBe(false);
    expect(tracker.isDirty('2')).toBe(false);
    edit(1, { name: 'Ada' });
    expect(tracker.isDirty()).toBe(false);
  });

  it('uses deep equality for arrays', () => {
    const { tracker, edit } = setup();
    edit(1, { tags: ['a'] });
    expect(tracker.isDirty()).toBe(false);
    edit(1, { tags: ['a', 'b'] });
    expect(tracker.isDirty('1', 'tags')).toBe(true);
  });

  it('lists changes with row, field, old and new value', () => {
    const { tracker, edit } = setup();
    edit(2, { name: 'Bea' });
    expect(tracker.getChanges()).toEqual([
      {
        rowId: '2',
        columnId: 'name',
        field: 'name',
        kind: 'modified',
        oldValue: 'Bob',
        newValue: 'Bea',
      },
    ]);
  });

  it('reverts a cell and fires onCellValueChanged', () => {
    const onCellValueChanged = vi.fn();
    const { grid, tracker, edit } = setup({ onCellValueChanged });
    edit(1, { name: 'Zed' });
    expect(tracker.revertCell('1', 'name')).toBe(true);
    expect(grid.getRowNode('1')?.data.name).toBe('Ada');
    expect(tracker.isDirty()).toBe(false);
    expect(onCellValueChanged).toHaveBeenCalledWith({
      rowId: '1',
      columnId: 'name',
      oldValue: 'Zed',
      newValue: 'Ada',
      source: 'revert',
    });
    expect(tracker.revertCell('1', 'name')).toBe(false);
  });

  it('reverts rows and everything', () => {
    const { grid, tracker, edit } = setup();
    edit(1, { name: 'Zed', tags: ['z'] });
    edit(2, { name: 'Bea' });
    expect(tracker.revertRow('1')).toBe(true);
    expect(grid.getRowNode('1')?.data).toEqual({
      id: 1,
      name: 'Ada',
      tags: ['a'],
    });
    expect(tracker.getDirtyCounts()).toEqual({ cells: 1, rows: 1 });
    expect(tracker.revertAll()).toBe(1);
    expect(tracker.isDirty()).toBe(false);
    expect(tracker.revertAll()).toBe(0);
  });

  it('accepts changes and keeps the new values', () => {
    const { grid, tracker, edit } = setup();
    edit(1, { name: 'Zed' });
    expect(tracker.acceptChanges()).toBe(1);
    expect(tracker.isDirty()).toBe(false);
    expect(grid.getRowNode('1')?.data.name).toBe('Zed');
    edit(1, { name: 'Ada' });
    expect(tracker.getChanges()[0]?.oldValue).toBe('Zed');
  });

  it('survives sorting and filtering', () => {
    const { grid, tracker, edit } = setup();
    edit(3, { name: 'Abe' });
    grid.setSort([{ columnId: 'name', direction: 'desc' }]);
    expect(tracker.isDirty('3', 'name')).toBe(true);
    grid.setPipeline({ filterText: { columnId: 'name', text: 'ada' } });
    expect(tracker.isDirty('3', 'name')).toBe(true);
    expect(tracker.getChanges()).toHaveLength(1);
  });

  it('treats added rows as dirty and reverting removes them', () => {
    const { grid, tracker } = setup();
    grid.setRows([...grid.getState().rows, { id: 9, name: 'New', tags: [] }]);
    expect(tracker.isDirty('9')).toBe(true);
    expect(tracker.isDirty('9', 'name')).toBe(true);
    expect(tracker.getChanges()[0]?.kind).toBe('added');
    expect(tracker.getCellState('9', 'name').description).toBe('added');
    grid.setRows(
      grid.getState().rows.map((r) => ({ ...r, name: r.name + '!' })),
    );
    expect(tracker.isDirty('9')).toBe(true);
    expect(tracker.revertRow('9')).toBe(true);
    expect(grid.getRowNode('9')).toBeUndefined();
  });

  it('drops the changes of a dirty row that was removed', () => {
    const { grid, tracker, edit } = setup();
    edit(1, { name: 'Zed' });
    grid.setRows(grid.getState().rows.filter((r) => r.id !== 1));
    expect(tracker.isDirty()).toBe(false);
    expect(tracker.getChanges()).toEqual([]);
  });

  it('follows an original value updated by the data source', () => {
    const { tracker, edit } = setup();
    edit(1, { name: 'Zed' });
    tracker.setOriginalValue('1', 'name', 'Zed');
    expect(tracker.isDirty()).toBe(false);
    tracker.setOriginalValue('1', 'name', 'Other');
    expect(tracker.isDirty('1', 'name')).toBe(true);
  });

  it('notifies once per change of the dirty state', () => {
    const onDirtyStateChanged = vi.fn();
    const { tracker, edit } = setup({ onDirtyStateChanged });
    edit(1, { name: 'Zed' });
    expect(onDirtyStateChanged).toHaveBeenCalledTimes(1);
    expect(onDirtyStateChanged.mock.calls[0]?.[0]).toMatchObject({
      dirtyCells: 1,
      dirtyRows: 1,
    });
    edit(1, { name: 'Ada' });
    expect(onDirtyStateChanged).toHaveBeenCalledTimes(2);
    tracker.acceptChanges();
    expect(onDirtyStateChanged).toHaveBeenCalledTimes(2);
  });

  it('exposes a non-visual description and indicator classes', () => {
    const { tracker, edit } = setup();
    edit(1, { name: 'Zed' });
    const state = tracker.getCellState('1', 'name');
    expect(state.description).toBe('modified');
    expect(state.className).toContain('war-cell--dirty-corner');
    tracker.setDirtyIndicator('background');
    expect(tracker.getCellState('1', 'name').className).toContain(
      'war-cell--dirty-background',
    );
    expect(tracker.getCellState('2', 'name').description).toBeUndefined();
    expect(() => tracker.setDirtyIndicator('x' as never)).toThrow();
  });

  it('tracks nothing when trackChanges is off', () => {
    const { tracker, edit } = setup({ trackChanges: false });
    edit(1, { name: 'Zed' });
    expect(tracker.isDirty()).toBe(false);
    tracker.setTrackChanges(true);
    expect(tracker.isDirty()).toBe(false);
    edit(1, { name: 'Ada' });
    expect(tracker.isDirty()).toBe(true);
  });
});
