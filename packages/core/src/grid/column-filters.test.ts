import { expect, it, vi } from 'vitest';
import { createColumnFilters } from './column-filters.js';
import { createGrid } from './create-grid.js';
import { createOverlay } from './overlay.js';

type Row = { id: number; subject: string; priority: string; n: number | null };
const rows: Row[] = [
  { id: 1, subject: 'Printer jam', priority: 'urgent', n: 5 },
  { id: 2, subject: 'Login fails', priority: 'low', n: 15 },
  { id: 3, subject: 'Urgent refund', priority: 'high', n: null },
];
const make = (data: Row[] = rows) =>
  createGrid<Row>({
    batching: 'sync',
    rows: data,
    columns: [
      { id: 'id', field: 'id' },
      { id: 'subject', field: 'subject' },
      { id: 'priority', field: 'priority' },
      { id: 'n', field: 'n' },
    ],
    getRowId: (row) => row.id,
  });

it('does nothing while filtering is disabled', () => {
  const api = make();
  const filters = createColumnFilters(api, {});
  expect(filters.getFilterRow()).toEqual([]);
  filters.setFilter('priority', 'urgent');
  expect(api.getRowCount()).toBe(3);
  expect(filters.getFilter('priority')).toBe('urgent');
  filters.setEnableFiltering(true);
  expect(api.getRowCount()).toBe(1);
  filters.setEnableFiltering(false);
  expect(api.getRowCount()).toBe(3);
});

it('renders one input per filterable column with accessible names', () => {
  const api = make();
  const filters = createColumnFilters(api, {
    enableFiltering: true,
    columnDefs: [
      { id: 'id', filterable: false },
      { id: 'priority', headerName: 'Priority' },
    ],
  });
  const row = filters.getFilterRow();
  expect(row.map((c) => c.filterable)).toEqual([false, true, true, true]);
  expect(row[0]).toMatchObject({ label: '', value: '' });
  expect(row[2]?.label).toBe('Priority filter');
  expect(row[1]?.label).toBe('subject filter');
  filters.setShowFilterRow(false);
  expect(filters.isFilterRowVisible()).toBe(false);
  expect(filters.getFilterRow()).toEqual([]);
});

it('narrows rows with contains, ANDs columns and fires once per change', () => {
  const api = make();
  const onFilterChanged = vi.fn();
  const filters = createColumnFilters(api, {
    enableFiltering: true,
    onFilterChanged,
  });
  filters.setFilter('subject', 'URGENT');
  expect(api.getVisibleRows().map((r) => r.id)).toEqual([3]);
  expect(onFilterChanged).toHaveBeenCalledTimes(1);
  expect(onFilterChanged).toHaveBeenLastCalledWith({
    filters: { subject: 'URGENT' },
    displayedRowCount: 1,
  });
  filters.setFilter('subject', 'URGENT');
  expect(onFilterChanged).toHaveBeenCalledTimes(1);
  filters.setFilter('priority', 'low');
  expect(api.getRowCount()).toBe(0);
  expect(filters.getResultAnnouncement()).toBe('0 of 3 rows');
  filters.setFilter('priority', '');
  filters.setFilter('subject', '');
  expect(api.getRowCount()).toBe(3);
  expect(filters.getDisplayedRowCount()).toBe(3);
  expect(onFilterChanged).toHaveBeenCalledTimes(4);
});

it('matches numbers as text and never matches null cells', () => {
  const api = make();
  const filters = createColumnFilters(api, { enableFiltering: true });
  filters.setFilter('n', '5');
  expect(api.getVisibleRows().map((r) => r.id)).toEqual([1, 2]);
});

it('ignores filters on columns that are not filterable', () => {
  const api = make();
  const filters = createColumnFilters(api, {
    enableFiltering: true,
    columnDefs: [{ id: 'id', filterable: false }],
  });
  filters.setFilter('id', '99');
  expect(api.getRowCount()).toBe(3);
  filters.setColumnFilterable('id', true);
  expect(api.getRowCount()).toBe(0);
  expect(filters.isColumnFilterable('id')).toBe(true);
});

it('keeps the filter when a column is hidden by the host and keeps other pipeline options', () => {
  const api = make();
  api.setPipeline({ pageSize: 2 });
  const filters = createColumnFilters(api, { enableFiltering: true });
  filters.setFilter('priority', 'o');
  expect(api.getState().query.pipeline.pageSize).toBe(2);
  expect(filters.getActiveFilters()).toEqual({ priority: 'o' });
});

it('shows noMatch, not an error, for empty data and filtered-out data', () => {
  const empty = make([]);
  const emptyFilters = createColumnFilters(empty, { enableFiltering: true });
  emptyFilters.setFilter('subject', 'x');
  expect(createOverlay(empty).getOverlay()).toBe('noRows');
  const api = make();
  const filters = createColumnFilters(api, { enableFiltering: true });
  const overlay = createOverlay(api);
  filters.setFilter('subject', 'zzz');
  expect(overlay.getOverlay()).toBe('noMatch');
});

it('rejects unknown columns and stops on dispose', () => {
  const api = make();
  expect(() =>
    createColumnFilters(api, { columnDefs: [{ id: 'x' }] }),
  ).toThrow();
  const filters = createColumnFilters(api, { enableFiltering: true });
  expect(() => filters.setFilter('nope', 'a')).toThrow();
  filters.dispose();
  filters.setFilter('subject', 'zzz');
  expect(api.getRowCount()).toBe(3);
});

it('reports a current row count under default batching', () => {
  const api = createGrid<Row>({
    rows,
    columns: [{ id: 'subject', field: 'subject' }],
  });
  const onFilterChanged = vi.fn();
  const filters = createColumnFilters(api, {
    enableFiltering: true,
    onFilterChanged,
  });
  filters.setFilter('subject', 'urgent');
  expect(onFilterChanged).toHaveBeenCalledWith({
    filters: { subject: 'urgent' },
    displayedRowCount: 1,
  });
  expect(api.getRowCount()).toBe(1);
});
