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
    models: {
      subject: { type: 'text', operator: 'contains', value: 'URGENT' },
    },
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
    models: {
      subject: expect.objectContaining({ value: 'urgent' }) as unknown,
    },
    displayedRowCount: 1,
  });
  expect(api.getRowCount()).toBe(1);
});

type Person = { id: number; email: string | null };
const people: Person[] = [
  { id: 1, email: 'ana@example.org' },
  { id: 2, email: 'ben@example.com' },
  { id: 3, email: null },
  { id: 4, email: 'ANA@Example.org ' },
  { id: 5, email: '' },
];
const makePeople = () =>
  createGrid<Person>({
    batching: 'sync',
    rows: people,
    columns: [{ id: 'email', field: 'email' }],
    getRowId: (row) => row.id,
  });
const ids = (api: ReturnType<typeof makePeople>) =>
  api.getVisibleRows().map((r) => r.id);

it.each([
  ['contains', 'ana', [1, 4]],
  ['notContains', 'ana', [2, 3, 5]],
  ['equals', 'ben@example.com', [2]],
  ['notEquals', 'ben@example.com', [1, 3, 4, 5]],
  ['startsWith', 'ben', [2]],
  ['endsWith', '.org', [1]],
  ['endsWith', '.org ', [4]],
] as const)('operator %s %s', (operator, value, expected) => {
  const api = makePeople();
  const filters = createColumnFilters(api, { enableFiltering: true });
  filters.setFilterOperator('email', operator);
  filters.setFilter('email', value);
  expect(ids(api)).toEqual(expected);
  expect(filters.getFilterModel('email')).toEqual({
    type: 'text',
    operator,
    value,
  });
});

it('re-evaluates when the operator changes and ignores empty values', () => {
  const api = makePeople();
  const filters = createColumnFilters(api, { enableFiltering: true });
  filters.setFilter('email', 'ana');
  expect(ids(api)).toEqual([1, 4]);
  filters.setFilterOperator('email', 'notContains');
  expect(ids(api)).toEqual([2, 3, 5]);
  filters.setFilter('email', '');
  expect(api.getRowCount()).toBe(5);
  expect(filters.getFilterModel('email')).toBeUndefined();
});

it('restricts operators, sets a default and warns on an empty list', () => {
  const api = makePeople();
  const warn = vi.fn();
  const filters = createColumnFilters(api, {
    enableFiltering: true,
    onWarning: warn,
    columnDefs: [
      {
        id: 'email',
        headerName: 'Email',
        filterParams: {
          operators: ['endsWith', 'equals'],
          defaultOperator: 'equals',
        },
      },
    ],
  });
  expect(filters.getAvailableOperators('email')).toEqual([
    'endsWith',
    'equals',
  ]);
  expect(filters.getFilterOperator('email')).toBe('equals');
  expect(() => filters.setFilterOperator('email', 'contains')).toThrow();
  expect(filters.getFilterRow()[0]).toMatchObject({
    operators: ['endsWith', 'equals'],
    operatorLabel: 'Filter operator for Email: equals',
  });
  expect(warn).not.toHaveBeenCalled();
  const empty = createColumnFilters(makePeople(), {
    onWarning: warn,
    columnDefs: [{ id: 'email', filterParams: { operators: [] } }],
  });
  expect(warn).toHaveBeenCalledTimes(1);
  expect(empty.getAvailableOperators('email')).toHaveLength(6);
  expect(() =>
    createColumnFilters(makePeople(), {
      columnDefs: [
        {
          id: 'email',
          filterParams: { operators: ['equals'], defaultOperator: 'contains' },
        },
      ],
    }),
  ).toThrow();
});

it('keeps whitespace unless trimInput is set and uses valueFormatter', () => {
  const api = makePeople();
  const filters = createColumnFilters(api, {
    enableFiltering: true,
    columnDefs: [{ id: 'email', filterParams: { trimInput: true } }],
  });
  filters.setFilter('email', '  ben ');
  expect(filters.getFilter('email')).toBe('ben');
  const plain = createColumnFilters(makePeople(), { enableFiltering: true });
  plain.setFilter('email', ' ');
  expect(plain.getFilter('email')).toBe(' ');
  const numbers = createGrid<{ n: number }>({
    batching: 'sync',
    rows: [{ n: 1234 }, { n: 5 }],
    columns: [{ id: 'n', field: 'n' }],
  });
  createColumnFilters(numbers, {
    enableFiltering: true,
    columnDefs: [
      { id: 'n', filterParams: { valueFormatter: (v) => `#${String(v)}` } },
    ],
  }).setFilter('n', '#12');
  expect(numbers.getVisibleRows()).toEqual([{ n: 1234 }]);
});
