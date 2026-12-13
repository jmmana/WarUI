import { describe, expect, it } from 'vitest';
import {
  gridGetAggregates,
  type GridColumnAggregate,
} from './group-multiple-summaries.js';

const aggs: GridColumnAggregate[] = [
  { id: 's', fn: 'sum', label: 'Total' },
  { id: 'a', fn: 'avg', label: 'Avg', format: (n: number) => n.toFixed(1) },
];
describe('multiple summaries', () => {
  it('keyed by id with label and format', () => {
    const r = gridGetAggregates([{ x: 1 }, { x: 2 }, { x: 6 }], 'x', aggs);
    expect(r.s?.value).toBe(9);
    expect(r.a?.text).toBe('Avg: 3.0');
  });
  it('updates with filtering', () => {
    expect(gridGetAggregates([{ x: 2 }], 'x', aggs).s?.value).toBe(2);
  });
});
