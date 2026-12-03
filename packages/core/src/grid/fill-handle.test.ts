import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import { createFillHandle, type FillHandleOptions } from './fill-handle.js';
import type { CellRange } from './range-selection.js';

const make = (
  ranges: CellRange[],
  extra: Partial<FillHandleOptions> = {},
  axis: 'x' | 'y' | 'xy' = 'xy',
) => {
  const data = Array.from({ length: 10 }, (_, r) =>
    Array.from({ length: 3 }, (_, c) => `v${r}-${c}`),
  );
  const api = createGrid<{ id: number }>({
    batching: 'sync',
    rows: data.map((_, id) => ({ id })),
    columns: [{ id: 'a' }, { id: 'b' }, { id: 'c' }],
    getRowId: (r) => r.id,
  });
  const fill = createFillHandle(api, {
    fillHandle: { enabled: true, axis },
    getRanges: () => ranges,
    getValue: (r, c) => data[r]?.[c],
    setValue: (r, c, v) => {
      (data[r] as unknown[])[c] = v;
    },
    ...extra,
  });
  return { fill, data };
};
const one: CellRange = { startRow: 1, endRow: 1, startColumn: 0, endColumn: 0 };

it('copies a value down and reports one event', () => {
  const onFillEnd = vi.fn();
  const { fill, data } = make([one], { onFillEnd });
  expect(fill.getHandleCell()).toEqual({ rowIndex: 1, columnIndex: 0 });
  expect(fill.start()).toBe(true);
  fill.move({ rowIndex: 4, columnIndex: 0 });
  const end = fill.end();
  expect(end?.changes).toHaveLength(3);
  expect(data.slice(1, 5).map((r) => r[0])).toEqual(Array(4).fill('v1-0'));
  expect(onFillEnd).toHaveBeenCalledOnce();
});

it('uses the dominant direction and respects the axis', () => {
  const { fill } = make([one]);
  fill.start();
  expect(fill.move({ rowIndex: 3, columnIndex: 1 })).toMatchObject({
    startRow: 1,
    endRow: 3,
    endColumn: 0,
  });
  expect(fill.move({ rowIndex: 2, columnIndex: 2 })).toMatchObject({
    endColumn: 2,
    endRow: 1,
  });
  const x = make([one], {}, 'x');
  x.fill.start();
  expect(x.fill.move({ rowIndex: 5, columnIndex: 0 })).toBeUndefined();
});

it('skips read-only cells, clamps at the last row and ignores the source range', () => {
  const { fill, data } = make([one], { isCellEditable: (r) => r !== 2 });
  fill.start();
  expect(fill.move({ rowIndex: 1, columnIndex: 0 })).toBeUndefined();
  fill.move({ rowIndex: 99, columnIndex: 0 });
  const end = fill.end();
  expect(end?.skipped).toEqual([
    { rowIndex: 2, columnIndex: 0, reason: 'read-only' },
  ]);
  expect(data[2]?.[0]).toBe('v2-0');
  expect(data[9]?.[0]).toBe('v1-0');
});

it('repeats a multi-cell source pattern', () => {
  const range = { startRow: 0, endRow: 1, startColumn: 0, endColumn: 0 };
  const { fill, data } = make([range]);
  fill.start();
  fill.move({ rowIndex: 4, columnIndex: 0 });
  fill.end();
  expect(data.slice(0, 5).map((r) => r[0])).toEqual([
    'v0-0',
    'v1-0',
    'v0-0',
    'v1-0',
    'v0-0',
  ]);
});

it('undoes a fill as one transaction', () => {
  const { fill, data } = make([one]);
  const versions = fill as unknown;
  expect(versions).toBeDefined();
  fill.start();
  fill.move({ rowIndex: 3, columnIndex: 0 });
  fill.end();
  expect(fill.undo()).toBe(true);
  expect(data[3]?.[0]).toBe('v3-0');
  expect(fill.undo()).toBe(false);
});

it('hides the handle for several ranges or when disabled and validates axis', () => {
  const two = make([one, { ...one, startRow: 5, endRow: 5 }]);
  expect(two.fill.isHandleVisible()).toBe(false);
  expect(two.fill.start()).toBe(false);
  const { fill } = make([one]);
  fill.setEnabled(false);
  expect(fill.isHandleVisible()).toBe(false);
  expect(() => fill.setAxis('z' as never)).toThrow(GridConfigError);
  fill.setEnabled(true);
  fill.start();
  fill.move({ rowIndex: 3, columnIndex: 0 });
  fill.cancel();
  expect(fill.end()).toBeUndefined();
});
