import { describe, expect, it } from 'vitest';
import { createCellDragDrop, type DataTransferLike } from './cell-drag-drop.js';

const transfer = (
  files: unknown[] = [],
): DataTransferLike & { data: Record<string, string> } => {
  const data: Record<string, string> = {};
  return {
    data,
    types: ['Files'],
    files,
    getData: (t) => data[t] ?? '',
    setData: (t, v) => void (data[t] = v),
  };
};
describe('GRID-A19-F32 cell drag and drop', () => {
  it('reports the hovered cell during dragover', () => {
    const seen: unknown[] = [];
    const d = createCellDragDrop({ onCellDragOver: (e) => seen.push(e) });
    expect(d.over({ rowId: 'r1', columnId: 'a' })).toEqual({
      row: 'r1',
      column: 'a',
    });
    expect(d.hovered()).toEqual({ row: 'r1', column: 'a' });
    d.over(null);
    expect(d.hovered()).toBeNull();
    expect(seen).toHaveLength(1);
  });
  it('delivers the DataTransfer and coordinates on drop, rejecting read-only cells and headers', () => {
    const events: boolean[] = [];
    const d = createCellDragDrop({
      isReadOnly: (c) => c.columnId === 'ro',
      onCellDrop: (e) => events.push(e.accepted),
    });
    const files = [{ name: 'a.csv' }, { name: 'b.csv' }];
    const ok = d.drop({ rowId: 'r2', columnId: 'a' }, transfer(files));
    expect(ok).toMatchObject({ row: 'r2', column: 'a', accepted: true });
    expect(ok.dataTransfer.files).toHaveLength(2);
    expect(d.drop({ rowId: 'r2', columnId: 'ro' }, transfer()).accepted).toBe(
      false,
    );
    expect(d.drop({ header: 'a' }, transfer()).accepted).toBe(false);
    expect(events).toEqual([true, false, false]);
  });
  it('drags cells out as text or custom data', () => {
    const t = transfer();
    expect(createCellDragDrop().start({ rowId: 'r1', columnId: 'a' }, t)).toBe(
      false,
    );
    const d = createCellDragDrop({
      cellDragSource: true,
      getText: () => 'hello',
    });
    expect(d.start({ rowId: 'r1', columnId: 'a' }, t)).toBe(true);
    expect(t.data['text/plain']).toBe('hello');
    const custom = createCellDragDrop({
      cellDragSource: (c) => (c.columnId === 'a' ? 'custom' : null),
    });
    expect(custom.start({ rowId: 'r1', columnId: 'b' }, transfer())).toBe(
      false,
    );
    expect(JSON.parse(t.data['application/x-wargrid-cell']!)).toEqual({
      rowId: 'r1',
      columnId: 'a',
    });
  });
});
