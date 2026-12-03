import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import {
  createFillHandle,
  type FillHandleOptions,
  type FillSeries,
} from './fill-handle.js';
import type { CellRange } from './range-selection.js';

type Opts = NonNullable<FillHandleOptions['fillHandle']>;

function run(
  cols: unknown[][],
  range: CellRange,
  to: number,
  fillHandle: Opts = {},
  extra: Partial<FillHandleOptions> = {},
) {
  const data = Array.from({ length: 10 }, (_, r) => cols.map((c) => c[r]));
  const api = createGrid<{ id: number }>({
    batching: 'sync',
    rows: data.map((_, id) => ({ id })),
    columns: cols.map((_, i) => ({ id: `c${i}` })),
    getRowId: (r) => r.id,
  });
  const fill = createFillHandle(api, {
    fillHandle: { enabled: true, ...fillHandle },
    getRanges: () => [range],
    getValue: (r, c) => data[r]?.[c],
    setValue: (r, c, v) => {
      (data[r] as unknown[])[c] = v;
    },
    ...extra,
  });
  fill.start();
  fill.move({ rowIndex: to, columnIndex: range.startColumn });
  const end = fill.end();
  return { data, end, fill };
}
const top = (n: number, cols = 1): CellRange => ({
  startRow: 0,
  endRow: n - 1,
  startColumn: 0,
  endColumn: cols - 1,
});
const col = (data: unknown[][], c: number, a: number, b: number) =>
  data.slice(a, b + 1).map((r) => r[c]);

it('continues a linear number series', () => {
  const { data, end } = run([[5, 10]], top(2), 4);
  expect(col(data, 0, 2, 4)).toEqual([15, 20, 25]);
  expect(end?.series[0]?.type).toBe('number');
});

it('keeps decimal precision', () => {
  const { data } = run([[0.1, 0.2]], top(2), 3);
  expect(col(data, 0, 2, 3)).toEqual([0.3, 0.4]);
});

it('clamps monthly dates from the 31st without drift', () => {
  const { data, end } = run([['2024-01-31', '2024-02-29']], top(2), 5);
  expect(col(data, 0, 2, 5)).toEqual([
    '2024-03-31',
    '2024-04-30',
    '2024-05-31',
    '2024-06-30',
  ]);
  expect(end?.announcement).toBe('Filled 4 cells, monthly date series');
});

it('continues weekday names with locale and casing', () => {
  expect(col(run([['Monday', 'Tuesday']], top(2), 2).data, 0, 2, 2)).toEqual([
    'Wednesday',
  ]);
  expect(
    col(run([['lunes', 'martes']], top(2), 2, { locale: 'es' }).data, 0, 2, 2),
  ).toEqual(['miércoles']);
});

it('increments a text suffix', () => {
  const { data } = run([['Item 8', 'Item 9']], top(2), 3);
  expect(col(data, 0, 2, 3)).toEqual(['Item 10', 'Item 11']);
});

it('copies a single number and mixed types', () => {
  expect(col(run([[5]], top(1), 3).data, 0, 1, 3)).toEqual([5, 5, 5]);
  const { data, end } = run([[1, 'a']], top(2), 3);
  expect(col(data, 0, 2, 3)).toEqual([1, 'a']);
  expect(end?.series).toEqual([]);
});

it('runs the series in reverse when filling upward', () => {
  const range: CellRange = {
    startRow: 5,
    endRow: 6,
    startColumn: 0,
    endColumn: 0,
  };
  const cols = [[0, 0, 0, 0, 0, 10, 20]];
  const { data } = run(cols, range, 3);
  expect(col(data, 0, 3, 4)).toEqual([-10, 0]);
});

it('respects the toggle and detector list and reports events', () => {
  const off = run([[5, 10]], top(2), 3, { seriesDetection: false });
  expect(col(off.data, 0, 2, 3)).toEqual([5, 10]);
  const only = run([[5, 10]], top(2), 3, { detectors: ['text'] });
  expect(col(only.data, 0, 2, 3)).toEqual([5, 10]);
  const seen: FillSeries[] = [];
  const spy = vi.fn((e: FillSeries) => seen.push(e));
  run([[5, 10]], top(2), 3, {}, { onSeriesDetected: spy });
  expect(seen).toEqual([
    { type: 'number', description: 'number series', lane: 0 },
  ]);
  expect(() => run([[1]], top(1), 2, { detectors: ['x' as never] })).toThrow(
    GridConfigError,
  );
});
