import { expect, it } from 'vitest';
import { createGrid } from './create-grid.js';
import { aggregateGroup, type GridAggregator } from './aggregation.js';

const aggregate = (values: unknown[], op: GridAggregator) =>
  aggregateGroup(values, op, (value) => value);

it('computes built-ins with explicit missing-value and numeric string policies', () => {
  const values = [6, 1, null, undefined, '15', Infinity];
  expect(aggregate(values, 'sum')).toBe(7);
  expect(aggregate(values, 'avg')).toBe(3.5);
  expect(aggregate(values, 'min')).toBe(1);
  expect(aggregate(values, 'max')).toBe(6);
  expect(aggregate(values, 'count')).toBe(6);
  for (const op of ['sum', 'avg', 'min', 'max'] as const)
    expect(aggregate([null], op)).toBeUndefined();
  expect(aggregate([], 'count')).toBe(0);
});

it('compensates floating-point loss and avoids intermediate overflow', () => {
  expect(aggregate([1e16, 1, -1e16], 'sum')).toBe(1);
  expect(aggregate([Number.MAX_VALUE, Number.MAX_VALUE], 'avg')).toBe(
    Number.MAX_VALUE,
  );
  expect(
    aggregate([Number.MAX_VALUE, Number.MAX_VALUE, -Number.MAX_VALUE], 'sum'),
  ).toBe(Number.MAX_VALUE);
});

it('aggregates parent leaves and optionally excludes hidden descendants from reads', () => {
  const api = createGrid({
    rows: [
      { region: 'East', country: 'A', amount: 3 },
      { region: 'East', country: 'A', amount: 6 },
      { region: 'East', country: 'B', amount: 15 },
    ],
    columns: [
      { id: 'region', field: 'region' },
      { id: 'country', field: 'country' },
      { id: 'amount', field: 'amount', aggregate: 'avg' },
    ],
    grouping: {
      groupBy: ['region', 'country'],
      aggregateOnlyVisibleLevels: true,
    },
    getRowId: (row) => String(row.amount),
    batching: 'sync',
  });
  expect(api.getGroupAggregate(['East'], 'amount')).toBe(8);
  expect(api.getGroupAggregate(['East', 'B'], 'amount')).toBeUndefined();
  api.expandGroup(['East']);
  expect(api.getGroupAggregate(['East', 'B'], 'amount')).toBe(15);
  expect(api.getGroupAggregate(['East'], 'country')).toBeUndefined();
  expect(api.getGroupAggregate(['West'], 'amount')).toBeUndefined();
});
