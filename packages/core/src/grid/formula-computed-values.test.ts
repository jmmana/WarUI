import { describe, expect, it } from 'vitest';
import {
  aggregateComputed,
  formulaDisplay,
  sortByComputedValue,
} from './formula-computed-values.js';

const rows = [
  { a: { formula: '=1+9', value: 10 } },
  { a: { formula: '=1+1', value: 2 } },
];
describe('computed values', () => {
  it('toggles formula display', () => {
    expect(formulaDisplay(rows[0]!.a, false)).toBe('10');
    expect(formulaDisplay(rows[0]!.a, true)).toBe('=1+9');
    expect(formulaDisplay({ value: 3 }, true)).toBe('3');
  });
  it('sorts and aggregates by computed values', () => {
    expect(sortByComputedValue(rows, 'a').map((r) => r.a.value)).toEqual([
      2, 10,
    ]);
    expect(aggregateComputed(rows, 'a')).toBe(12);
  });
});
