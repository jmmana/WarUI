import { describe, expect, it } from 'vitest';
import {
  expandStructuredFormula,
  resolveStructuredReference,
} from './formula-structured-refs.js';

const rows = [
  { qty: 2, price: 5 },
  { qty: 3, price: 10 },
];
describe('structured references', () => {
  it('resolves row, column and totals references', () => {
    expect(resolveStructuredReference('[@qty]', rows[0]!, rows)).toBe(2);
    expect(resolveStructuredReference('[qty]', rows[0]!, rows)).toEqual([2, 3]);
    expect(resolveStructuredReference('[#Totals.price]', rows[0]!, rows)).toBe(
      15,
    );
    expect(resolveStructuredReference('[@missing]', rows[0]!, rows)).toBe(
      '#REF!',
    );
  });
  it('expands formulas', () => {
    expect(expandStructuredFormula('=[@qty]*[@price]', rows[1]!, rows)).toBe(
      '=3*10',
    );
  });
});
