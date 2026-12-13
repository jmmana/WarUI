import { describe, expect, it } from 'vitest';
import {
  gridCalculatedValue,
  gridEvalExpression,
} from './pivot-calculated-fields.js';

describe('calculated fields', () => {
  it('parses with precedence and parentheses', () => {
    expect(gridEvalExpression('1 + 2 * 3', {})).toBe(7);
    expect(
      gridEvalExpression('(sales - cost) / sales', { sales: 10, cost: 4 }),
    ).toBeCloseTo(0.6);
    expect(gridEvalExpression('-a + 5', { a: 2 })).toBe(3);
  });
  it('rejects code and unknown fields (no eval)', () => {
    expect(() => gridEvalExpression('alert(1)', {})).toThrow();
    expect(() => gridEvalExpression('constructor', {})).toThrow(
      /Unknown field/,
    );
    expect(() => gridEvalExpression('1; 2', {})).toThrow();
  });
  it('row vs aggregate modes differ', () => {
    const rows = [
      { qty: 2, price: 10 },
      { qty: 3, price: 20 },
    ];
    expect(
      gridCalculatedValue(
        { name: 'rev', expression: 'qty * price', mode: 'row' },
        rows,
      ),
    ).toBe(80);
    expect(
      gridCalculatedValue(
        { name: 'rev', expression: 'qty * price', mode: 'aggregate' },
        rows,
      ),
    ).toBe(150);
  });
});
