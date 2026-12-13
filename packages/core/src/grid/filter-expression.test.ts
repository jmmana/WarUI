import { describe, expect, it } from 'vitest';
import {
  parseGridFilterExpression,
  suggestGridExpressionFields,
} from './filter-expression.js';

describe('filter expression', () => {
  it('parses clauses', () => {
    expect(
      parseGridFilterExpression('city="Madrid" AND age>30').clauses,
    ).toEqual([
      { field: 'city', op: 'eq', value: 'Madrid' },
      { field: 'age', op: 'gt', value: '30' },
    ]);
  });
  it('reports errors and suggests fields', () => {
    expect(parseGridFilterExpression('???').errors).toEqual([
      'Cannot parse "???"',
    ]);
    expect(
      suggestGridExpressionFields(['city', 'country', 'age'], 'c'),
    ).toEqual(['city', 'country']);
  });
});
