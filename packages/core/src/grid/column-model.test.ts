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

import { columnAutoScrollDelta } from './column-model.js';

const four = [
  { id: 'a' },
  { id: 'b' },
  { id: 'c' },
  { id: 'd', movable: false },
];

it('moves a column through the API and reports from/to indices', () => {
  const moved = vi.fn();
  const model = createColumnModel({ columns: four, onColumnMoved: moved });
  model.moveColumn('c', 0);
  expect(model.getColumnOrder()).toEqual(['c', 'a', 'b', 'd']);
  expect(moved).toHaveBeenCalledWith({
    columnId: 'c',
    fromIndex: 2,
    toIndex: 0,
    source: 'api',
  });
  model.moveColumn('c', 0);
  expect(moved).toHaveBeenCalledTimes(1);
  model.moveColumn('a', 99);
  expect(model.getColumnOrder()).toEqual(['c', 'b', 'd', 'a']);
});

it('rejects API moves of non-movable columns and when suppressed', () => {
  const model = createColumnModel({ columns: four });
  expect(() => model.moveColumn('d', 0)).toThrow(GridConfigError);
  expect(() => model.moveColumn('a', 1.5)).toThrow(GridConfigError);
  model.setSuppressColumnMove(true);
  expect(model.isColumnMoveSuppressed()).toBe(true);
  expect(() => model.moveColumn('a', 1)).toThrow(/cannot be moved/);
  expect(model.startMove('a')).toBeNull();
  model.setSuppressColumnMove(false);
  model.setColumnMovable('d', true);
  expect(model.isColumnMovable('d')).toBe(true);
});

it('drag move lands where the drop slot indicates', () => {
  const moved = vi.fn();
  const model = createColumnModel({ columns: four, onColumnMoved: moved });
  const session = model.startMove('a')!;
  expect(session.setDropSlot(3)).toBe(3);
  session.end();
  expect(model.getColumnOrder()).toEqual(['b', 'c', 'a', 'd']);
  expect(moved).toHaveBeenCalledWith({
    columnId: 'a',
    fromIndex: 0,
    toIndex: 2,
    source: 'pointer',
  });
  const back = model.startMove('a')!;
  back.setDropSlot(0);
  back.end();
  expect(model.getColumnOrder()).toEqual(['a', 'b', 'c', 'd']);
});

it('drops onto the original position without an event and clamps slots', () => {
  const moved = vi.fn();
  const model = createColumnModel({ columns: four, onColumnMoved: moved });
  const session = model.startMove('b')!;
  session.setDropSlot(1);
  session.setDropSlot(2);
  expect(session.setDropSlot(-5)).toBe(0);
  expect(session.setDropSlot(Number.NaN)).toBe(0);
  expect(session.setDropSlot(100)).toBe(4);
  session.setDropSlot(1);
  session.end();
  expect(moved).not.toHaveBeenCalled();
});

it('cancel leaves the order and emits nothing', () => {
  const moved = vi.fn();
  const model = createColumnModel({ columns: four, onColumnMoved: moved });
  const session = model.startMove('a')!;
  session.setDropSlot(3);
  session.cancel();
  session.end();
  expect(model.getColumnOrder()).toEqual(['a', 'b', 'c', 'd']);
  expect(moved).not.toHaveBeenCalled();
  expect(model.startMove('d')).toBeNull();
});

it('uses defaultColumnDef.movable and exposes the animation hint', () => {
  const model = createColumnModel({
    columns: four,
    defaultColumnDef: { movable: false },
    animateColumnMove: false,
  });
  expect(model.isColumnMovable('a')).toBe(false);
  expect(model.isColumnMovable('d')).toBe(false);
  expect(model.isColumnMoveAnimated()).toBe(false);
  model.setAnimateColumnMove(true);
  expect(model.isColumnMoveAnimated()).toBe(true);
});

it('computes auto-scroll steps within 40px of the viewport edges', () => {
  expect(columnAutoScrollDelta(500, 0, 1000)).toBe(0);
  expect(columnAutoScrollDelta(40, 0, 1000)).toBe(0);
  expect(columnAutoScrollDelta(39, 0, 1000)).toBeLessThan(0);
  expect(columnAutoScrollDelta(0, 0, 1000)).toBe(-20);
  expect(columnAutoScrollDelta(961, 0, 1000)).toBeGreaterThan(0);
  expect(columnAutoScrollDelta(1000, 0, 1000)).toBe(20);
  expect(columnAutoScrollDelta(-100, 0, 1000)).toBe(-20);
});

it('pins through the definition and the API with the same result', () => {
  const pinnedEvents = vi.fn();
  const viaDef = createColumnModel({
    columns: [
      { id: 'a' },
      { id: 'b', pinned: 'left' },
      { id: 'c' },
      { id: 'd', pinned: 'right' },
    ],
  });
  const viaApi = createColumnModel({
    columns: [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }],
    onColumnPinned: pinnedEvents,
  });
  viaApi.setColumnPinned('b', 'left');
  viaApi.setColumnPinned('d', 'right');
  expect(viaApi.getColumnRegions()).toEqual(viaDef.getColumnRegions());
  expect(viaDef.getColumnRegions()).toEqual({
    left: ['b'],
    center: ['a', 'c'],
    right: ['d'],
  });
  expect(pinnedEvents).toHaveBeenCalledWith({
    columnId: 'b',
    side: 'left',
    previousSide: null,
    source: 'api',
  });
});

it('orders aria-colindex left, centre, right and skips no-op pins', () => {
  const pinnedEvents = vi.fn();
  const model = createColumnModel({
    columns: [{ id: 'a' }, { id: 'b' }, { id: 'c' }],
    onColumnPinned: pinnedEvents,
  });
  model.setColumnPinned('c', 'left');
  model.setColumnPinned('a', 'right');
  model.setColumnPinned('a', 'right');
  expect(model.getDisplayOrder()).toEqual(['c', 'b', 'a']);
  expect(model.getAriaColIndex('c')).toBe(1);
  expect(model.getAriaColIndex('a')).toBe(3);
  expect(pinnedEvents).toHaveBeenCalledTimes(2);
  model.setColumnPinned('a', null);
  expect(model.getColumnPinned('a')).toBeNull();
  expect(model.getColumnOrder()).toEqual(['a', 'b', 'c']);
});

it('supports every column pinned and validates the side', () => {
  const model = createColumnModel({
    columns: [
      { id: 'a', pinned: 'left' },
      { id: 'b', pinned: 'right' },
    ],
  });
  expect(model.getColumnRegions().center).toEqual([]);
  expect(() => model.setColumnPinned('a', 'top' as never)).toThrow(
    GridConfigError,
  );
  expect(() =>
    createColumnModel({ columns: [{ id: 'a', pinned: 'x' as never }] }),
  ).toThrow(GridConfigError);
});

const six = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id }));

it('hides and shows columns while keeping width, index and pin side', () => {
  const model = createColumnModel({
    columns: [
      { id: 'a', width: 90 },
      { id: 'b', width: 200, pinned: 'left' },
      { id: 'c', hidden: true },
    ],
  });
  expect(model.isColumnVisible('c')).toBe(false);
  expect(model.getDisplayOrder()).toEqual(['b', 'a']);
  model.setColumnsVisible(['b'], false);
  model.setColumnsVisible(['b', 'c'], true);
  expect(model.getColumnWidth('b')).toBe(200);
  expect(model.getColumnPinned('b')).toBe('left');
  expect(model.getColumnOrder()).toEqual(['a', 'b', 'c']);
  expect(model.getDisplayOrder()).toEqual(['b', 'a', 'c']);
});

it('emits one event per batch listing only the ids that changed', () => {
  const events = vi.fn();
  const model = createColumnModel({
    columns: [...six.slice(0, 5), { id: 'f', hidden: true }],
    onColumnVisibilityChanged: events,
  });
  model.setColumnsVisible(['c', 'a', 'f'], false);
  expect(events).toHaveBeenCalledTimes(1);
  expect(events).toHaveBeenCalledWith({
    columnIds: ['a', 'c'],
    visible: false,
    source: 'api',
  });
  model.setColumnsVisible(['a', 'c', 'f'], false);
  expect(events).toHaveBeenCalledTimes(1);
  expect(() => model.setColumnsVisible(['zzz'], true)).toThrow(
    /unknown column/,
  );
});

it('excludes hidden columns from the count and aria-colindex', () => {
  const model = createColumnModel({ columns: six });
  model.setColumnsVisible(['b', 'c'], false);
  expect(model.getVisibleColumnCount()).toBe(4);
  expect(model.getAriaColIndex('d')).toBe(2);
  expect(model.getAriaColIndex('b')).toBe(0);
});

it('allows hiding the last visible column', () => {
  const model = createColumnModel({ columns: six.slice(0, 2) });
  model.setColumnsVisible(['a', 'b'], false);
  expect(model.getVisibleColumnCount()).toBe(0);
  expect(model.getDisplayOrder()).toEqual([]);
  expect(model.getFocusFallback('a')).toBeNull();
});

it('picks the nearest visible column when the focused one is hidden', () => {
  const model = createColumnModel({ columns: six });
  model.setColumnsVisible(['c'], false);
  expect(model.getFocusFallback('c')).toBe('d');
  model.setColumnsVisible(['d', 'e', 'f'], false);
  expect(model.getFocusFallback('c')).toBe('b');
  expect(model.getFocusFallback('b')).toBe('b');
});
