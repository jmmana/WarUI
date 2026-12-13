import { describe, expect, it } from 'vitest';
import { reconcileState } from './schema-evolution.js';

const state = {
  widths: { cust: 120, age: 60 },
  order: ['cust', 'age'],
  sort: [{ columnId: 'age', direction: 'asc' as const }],
  filters: { cust: 'a', age: '>3' },
};
const old = [
  { id: 'cust', type: 'string' },
  { id: 'age', type: 'number' },
];

describe('reconcileState', () => {
  it('keeps state of renamed columns and reports additions', () => {
    const r = reconcileState(
      state,
      old,
      [
        { id: 'customer', type: 'string' },
        { id: 'age', type: 'number' },
        { id: 'priority' },
      ],
      { cust: 'customer' },
    );
    expect(r.state.widths.customer).toBe(120);
    expect(r.state.filters.customer).toBe('a');
    expect(r.report.added).toEqual(['priority']);
    expect(r.report.renamed).toEqual({ cust: 'customer' });
  });
  it('drops removed columns including a sorted one without throwing', () => {
    const r = reconcileState(state, old, [{ id: 'cust', type: 'string' }]);
    expect(r.report.removed).toEqual(['age']);
    expect(r.state.sort).toEqual([]);
  });
  it('clears filters when the type changes', () => {
    const r = reconcileState(state, old, [
      { id: 'cust', type: 'string' },
      { id: 'age', type: 'string' },
    ]);
    expect(r.report.retyped).toEqual(['age']);
    expect(r.state.filters.age).toBeUndefined();
  });
  it('follows rename chains', () => {
    const r = reconcileState(
      state,
      old,
      [
        { id: 'c', type: 'string' },
        { id: 'age', type: 'number' },
      ],
      { cust: 'cust2', cust2: 'c' },
    );
    expect(r.state.widths.c).toBe(120);
  });
});
