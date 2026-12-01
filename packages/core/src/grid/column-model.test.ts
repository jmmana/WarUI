import { expect, it, vi } from 'vitest';
import { createColumnModel } from './column-model.js';
import { GridConfigError, GridDisposedError } from './create-grid.js';

const columns = [
  { id: 'a' },
  { id: 'b', width: 200 },
  { id: 'c', resizable: false },
];

it('applies defaultColumnDef and per-column overrides', () => {
  const model = createColumnModel({
    columns,
    defaultColumnDef: { width: 120, resizable: true },
  });
  expect(model.getColumnWidth('a')).toBe(120);
  expect(model.getColumnWidth('b')).toBe(200);
  expect(model.isColumnResizable('a')).toBe(true);
  expect(model.isColumnResizable('c')).toBe(false);
});

it('changes width by the drag delta and fires the lifecycle events', () => {
  const log: string[] = [];
  const resized = vi.fn();
  const model = createColumnModel({
    columns,
    defaultColumnDef: { resizable: true },
    onColumnResizeStart: (e) => log.push(`start:${e.columnId}:${e.width}`),
    onColumnResizing: (e) => log.push(`resizing:${e.newWidth}:${e.finished}`),
    onColumnResized: resized,
  });
  const session = model.startResize('a')!;
  expect(session.update(30)).toBe(150);
  expect(model.getColumnWidth('a')).toBe(150);
  session.update(40);
  session.end();
  expect(log).toEqual([
    'start:a:120',
    'resizing:150:false',
    'resizing:160:false',
  ]);
  expect(resized).toHaveBeenCalledTimes(1);
  expect(resized).toHaveBeenCalledWith({
    columnId: 'a',
    oldWidth: 120,
    newWidth: 160,
    source: 'pointer',
    finished: true,
  });
});

it('ignores drags on a non-resizable column', () => {
  const model = createColumnModel({
    columns,
    defaultColumnDef: { resizable: true },
  });
  expect(model.startResize('c')).toBeNull();
  expect(model.getColumnWidth('c')).toBe(120);
  model.setColumnResizable('a', false);
  expect(model.startResize('a')).toBeNull();
});

it('stops at the minimum width when dragged past the left edge', () => {
  const model = createColumnModel({
    columns,
    defaultColumnDef: { resizable: true },
  });
  const session = model.startResize('a')!;
  expect(session.update(-500)).toBe(20);
  session.end();
  expect(model.getColumnWidth('a')).toBe(20);
});

it('cancel restores the width and fires no resized event', () => {
  const resized = vi.fn();
  const model = createColumnModel({
    columns,
    defaultColumnDef: { resizable: true },
    onColumnResized: resized,
  });
  const session = model.startResize('a')!;
  session.update(50);
  session.cancel();
  session.end();
  expect(model.getColumnWidth('a')).toBe(120);
  expect(resized).not.toHaveBeenCalled();
});

it('fires no resized event when the width did not change', () => {
  const resized = vi.fn();
  const model = createColumnModel({
    columns,
    defaultColumnDef: { resizable: true },
    onColumnResized: resized,
  });
  const session = model.startResize('a')!;
  session.update(0);
  session.end();
  expect(resized).not.toHaveBeenCalled();
});

it('ignores updates after the session ends and non-finite deltas', () => {
  const model = createColumnModel({
    columns,
    defaultColumnDef: { resizable: true },
  });
  const session = model.startResize('a')!;
  expect(session.update(Number.NaN)).toBe(120);
  session.update(10);
  session.end();
  session.update(99);
  expect(model.getColumnWidth('a')).toBe(130);
});

it('supports unsubscribing and survives a throwing listener', () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {});
  const model = createColumnModel({
    columns,
    defaultColumnDef: { resizable: true },
  });
  const seen = vi.fn();
  model.onColumnResizing(() => {
    throw new Error('boom');
  });
  const off = model.onColumnResizing(seen);
  const session = model.startResize('a')!;
  session.update(5);
  off();
  session.update(6);
  expect(seen).toHaveBeenCalledTimes(1);
  expect(error).toHaveBeenCalled();
  error.mockRestore();
});

it('validates options and ids', () => {
  expect(() => createColumnModel({ columns: [{ id: '' }] })).toThrow(
    GridConfigError,
  );
  expect(() =>
    createColumnModel({ columns: [{ id: 'a' }, { id: 'a' }] }),
  ).toThrow(/duplicate/);
  expect(() => createColumnModel({ columns: [{ id: 'a', width: 0 }] })).toThrow(
    GridConfigError,
  );
  expect(() => createColumnModel({ columns: [], minWidth: -1 })).toThrow(
    GridConfigError,
  );
  const model = createColumnModel({ columns });
  expect(() => model.getColumnWidth('zzz')).toThrow(/unknown column/);
});

it('throws after dispose', () => {
  const model = createColumnModel({ columns });
  model.dispose();
  expect(() => model.getColumnWidth('a')).toThrow(GridDisposedError);
});
