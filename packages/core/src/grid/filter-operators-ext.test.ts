import { describe, expect, it } from 'vitest';
import {
  compileGridWildcard,
  evaluateGridExtOperator,
  parseGridFilterList,
} from './filter-operators-ext.js';

describe('extended filter operators', () => {
  it('wildcards', () => {
    expect(compileGridWildcard('a*c?').test('ABxxcD')).toBe(true);
    expect(compileGridWildcard('a.c').test('abc')).toBe(false);
  });
  it('lists', () => {
    expect(parseGridFilterList('a, b;c\n')).toEqual(['a', 'b', 'c']);
    expect(evaluateGridExtOperator('inList', 'B', 'a,b')).toBe(true);
    expect(evaluateGridExtOperator('notInList', 'B', 'a,b')).toBe(false);
  });
  it('affixes', () => {
    expect(evaluateGridExtOperator('startsWith', 'Hello', 'he')).toBe(true);
    expect(evaluateGridExtOperator('endsWith', 'Hello', 'LO')).toBe(true);
  });
});
