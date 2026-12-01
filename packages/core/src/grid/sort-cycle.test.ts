import { expect, it, vi } from 'vitest';
import {
  createGrid,
  type ColumnDef,
  type SortCycleStep,
} from './create-grid.js';

type Row = { id: number; rep: string; revenue: number };
const rows: Row[] = [
  { id: 1, rep: 'b', revenue: 30 },
  { id: 2, rep: 'a', revenue: 10 },
  { id: 3, rep: 'c', revenue: 20 },
];
const make = (
  sortingOrder?: readonly SortCycleStep[],
  revenue: Partial<ColumnDef<Row>> = {},
  onWarning: (message: string) => void = () => undefined,
) =>
  createGrid<Row>({
    batching: 'sync',
    rows,
    onWarning,
    defaultColDef: { sortable: true },
    ...(sortingOrder && { sortingOrder }),
    columns: [
      { id: 'rep', field: 'rep' },
      { id: 'revenue', field: 'revenue', ...revenue },
    ],
    getRowId: (row) => row.id,
  });
const clicks = (api: ReturnType<typeof make>, id: string, n: number) =>
  Array.from({ length: n }, () => {
    api.toggleSort(id);
    return api.getSortModel()[0]?.direction ?? null;
  });
const ids = (api: ReturnType<typeof make>) =>
  api.getVisibleRows().map((r) => r.id);

it('cycles asc, desc, none, asc by default and restores the original order', () => {
  const api = make();
  expect(api.getNextSort('rep')).toBe('asc');
  expect(clicks(api, 'rep', 4)).toEqual(['asc', 'desc', null, 'asc']);
  api.toggleSort('rep');
  api.toggleSort('rep');
  expect(api.getSortModel()).toEqual([]);
  expect(ids(api)).toEqual([1, 2, 3]);
  expect(api.getAriaSort('rep')).toBe('none');
});

it('supports every preset cycle', () => {
  expect(clicks(make(['desc', 'asc', null]), 'rep', 4)).toEqual([
    'desc',
    'asc',
    null,
    'desc',
  ]);
  expect(clicks(make(['asc', 'desc']), 'rep', 3)).toEqual([
    'asc',
    'desc',
    'asc',
  ]);
  expect(clicks(make(['desc', 'asc']), 'rep', 3)).toEqual([
    'desc',
    'asc',
    'desc',
  ]);
});

it('lets a column cycle override the global cycle', () => {
  const api = make(['asc', 'desc', null], { sortingOrder: ['desc', 'asc'] });
  expect(clicks(api, 'revenue', 3)).toEqual(['desc', 'asc', 'desc']);
  expect(clicks(api, 'rep', 1)).toEqual(['asc']);
});

it('never produces the unsorted state when the cycle has no null', () => {
  const api = make(['asc', 'desc']);
  expect(clicks(api, 'rep', 8).includes(null)).toBe(false);
});

it('stays on one direction for a single-step cycle', () => {
  expect(clicks(make(['asc']), 'rep', 3)).toEqual(['asc', 'asc', 'asc']);
});

it('handles duplicate entries by position', () => {
  expect(clicks(make(['asc', 'asc', 'desc']), 'rep', 4)).toEqual([
    'asc',
    'asc',
    'desc',
    'asc',
  ]);
});

it('starts at the first step after sorting another column', () => {
  const api = make(['desc', 'asc']);
  api.toggleSort('rep');
  api.toggleSort('revenue');
  expect(api.getSortModel()).toEqual([
    { columnId: 'revenue', direction: 'desc' },
  ]);
  expect(api.getNextSort('rep')).toBe('desc');
});

it('warns and falls back to the default cycle for an invalid order', () => {
  for (const bad of [
    [],
    ['up'],
    'asc',
  ] as unknown as readonly SortCycleStep[][]) {
    const warn = vi.fn();
    const api = make(bad, {}, warn);
    expect(warn).toHaveBeenCalledOnce();
    expect(clicks(api, 'rep', 3)).toEqual(['asc', 'desc', null]);
  }
  const warn = vi.fn();
  const api = make(undefined, { sortingOrder: [] }, warn);
  expect(warn).toHaveBeenCalledOnce();
  expect(clicks(api, 'revenue', 3)).toEqual(['asc', 'desc', null]);
});

it('does not change a non-sortable column', () => {
  const api = make(undefined, { sortable: false });
  expect(api.toggleSort('revenue')).toBe(false);
  expect(api.getSortModel()).toEqual([]);
});
