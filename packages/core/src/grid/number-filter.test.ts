import { expect, it, vi } from 'vitest';
import { createColumnFilters } from './column-filters.js';
import { createGrid } from './create-grid.js';
import {
  createNumberParser,
  matchNumber,
  type NumberFilterParams,
} from './number-filter.js';

type Deal = { id: number; amount: number | string | null };
const deals: Deal[] = [
  { id: 1, amount: 9 },
  { id: 2, amount: 10 },
  { id: 3, amount: 10000 },
  { id: 4, amount: 50000 },
  { id: 5, amount: 100000 },
  { id: 6, amount: null },
  { id: 7, amount: Number.NaN },
  { id: 8, amount: Infinity },
  { id: 9, amount: -0 },
];
const make = (params: NumberFilterParams = {}, rows: Deal[] = deals) => {
  const api = createGrid<Deal>({
    batching: 'sync',
    rows,
    columns: [{ id: 'amount', field: 'amount' }],
    getRowId: (row) => row.id,
  });
  const filters = createColumnFilters(api, {
    enableFiltering: true,
    columnDefs: [
      {
        id: 'amount',
        headerName: 'Amount',
        filterType: 'number',
        filterParams: params,
      },
    ],
  });
  const ids = () => api.getVisibleRows().map((r) => r.id);
  return { api, filters, ids };
};

it('compares numerically, not as strings', () => {
  const { filters, ids } = make();
  filters.setFilterOperator('amount', 'lessThan');
  filters.setFilter('amount', '10');
  expect(ids()).toEqual([1, 9]);
  filters.setFilterOperator('amount', 'greaterThanOrEqual');
  expect(ids()).toEqual([2, 3, 4, 5, 8]);
  filters.setFilterOperator('amount', 'greaterThan');
  filters.setFilter('amount', '9');
  expect(ids()).toEqual([2, 3, 4, 5, 8]);
});

it('supports equals, notEquals, -0, NaN and Infinity', () => {
  const { filters, ids } = make();
  filters.setFilterOperator('amount', 'equals');
  filters.setFilter('amount', '0');
  expect(ids()).toEqual([9]);
  filters.setFilterOperator('amount', 'notEquals');
  expect(ids()).toEqual([1, 2, 3, 4, 5, 6, 8]);
  filters.setFilterOperator('amount', 'greaterThan');
  filters.setFilter('amount', '100000');
  expect(ids()).toEqual([8]);
});

it.each([
  ['both', [2, 3, 4]],
  ['from', [2, 3]],
  ['to', [3, 4]],
  ['neither', [3]],
] as const)('inRange inclusivity %s', (inRangeInclusive, expected) => {
  const { filters, ids } = make({ inRangeInclusive });
  filters.setFilterOperator('amount', 'inRange');
  filters.setFilter('amount', '10');
  expect(ids().length).toBe(9);
  filters.setFilterTo('amount', '50000');
  expect(ids().filter((id) => id <= 5)).toEqual(expected);
});

it('marks unparseable and reversed input invalid and keeps the previous rows', () => {
  const { filters, ids } = make();
  const row = () => filters.getFilterRow()[0];
  filters.setFilterOperator('amount', 'greaterThan');
  filters.setFilter('amount', '9999');
  expect(ids()).toEqual([3, 4, 5, 8]);
  filters.setFilter('amount', 'abc');
  expect(filters.getFilterError('amount')).toBe('unparseable');
  expect(row()?.errorMessage).toBe('Enter a valid number');
  expect(ids()).toEqual([3, 4, 5, 8]);
  filters.setFilter('amount', '99999');
  expect(filters.getFilterError('amount')).toBeUndefined();
  expect(ids()).toEqual([5, 8]);
  filters.setFilterOperator('amount', 'inRange');
  filters.setFilter('amount', '100');
  filters.setFilterTo('amount', '50');
  expect(filters.getFilterError('amount')).toBe('range');
  expect(row()).toMatchObject({
    range: true,
    label: 'Amount filter from',
    labelTo: 'Amount filter to',
  });
  filters.setFilter('amount', '');
  expect(filters.getFilterError('amount')).toBeUndefined();
});

it.each([
  ['en-US', '10,000.5', 10000.5],
  ['de-DE', '10.000,5', 10000.5],
  ['fr-FR', '10 000,5', 10000.5],
  ['fr-FR', '10 000,5', 10000.5],
  ['en-US', '-1e3', -1000],
  ['en-US', '−2', -2],
])('parses %s %s', (locale, text, expected) => {
  expect(createNumberParser(locale)(text)).toBe(expected);
});

it('rejects malformed text and foreign separators', () => {
  const parse = createNumberParser('de-DE');
  expect(parse('')).toBeUndefined();
  expect(parse('1,5,5')).toBeUndefined();
  expect(parse('12abc')).toBeUndefined();
  expect(createNumberParser('en-US', /[0-9.]/)('1,5')).toBeUndefined();
});

it('parses typed text by locale in a column filter', () => {
  const { filters, ids } = make({ locale: 'de-DE' });
  filters.setFilterOperator('amount', 'equals');
  filters.setFilter('amount', '10.000');
  expect(ids()).toEqual([3]);
  expect(filters.getFilterModel('amount')).toEqual({
    type: 'number',
    operator: 'equals',
    value: 10000,
  });
});

it('coerces numeric strings, supports numberParser and epsilon', () => {
  const rows: Deal[] = [
    { id: 1, amount: '12' },
    { id: 2, amount: '' },
    { id: 3, amount: 0.30000000000000004 },
  ];
  const plain = make({}, rows);
  plain.filters.setFilterOperator('amount', 'equals');
  plain.filters.setFilter('amount', '12');
  expect(plain.ids()).toEqual([1]);
  const exact = make({}, rows);
  exact.filters.setFilterOperator('amount', 'equals');
  exact.filters.setFilter('amount', '0.3');
  expect(exact.ids()).toEqual([]);
  const loose = make({ epsilon: 1e-9 }, rows);
  loose.filters.setFilterOperator('amount', 'equals');
  loose.filters.setFilter('amount', '0.3');
  expect(loose.ids()).toEqual([3]);
  const custom = make({ numberParser: (t) => Number(t.replace('$', '')) }, [
    { id: 1, amount: '$5' },
  ]);
  custom.filters.setFilterOperator('amount', 'equals');
  custom.filters.setFilter('amount', '$5');
  expect(custom.ids()).toEqual([1]);
});

it('restricts operators and warns when the list is empty', () => {
  const warn = vi.fn();
  const api = createGrid<Deal>({
    batching: 'sync',
    rows: deals,
    columns: [{ id: 'amount', field: 'amount' }],
  });
  const filters = createColumnFilters(api, {
    onWarning: warn,
    columnDefs: [
      {
        id: 'amount',
        filterType: 'number',
        filterParams: { operators: [] },
      },
    ],
  });
  expect(warn).toHaveBeenCalledTimes(1);
  expect(filters.getAvailableOperators('amount')).toHaveLength(7);
  expect(() => filters.setFilterOperator('amount', 'contains')).toThrow();
});

it('matchNumber never matches NaN', () => {
  expect(
    matchNumber(
      { type: 'number', operator: 'notEquals', value: 1 },
      Number.NaN,
    ),
  ).toBe(false);
});
