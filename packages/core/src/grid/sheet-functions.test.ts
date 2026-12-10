import { describe, expect, it } from 'vitest';
import {
  createFunctionRegistry,
  evaluateFormula,
  formatSheetNumber,
  toNumber,
} from './sheet-functions.js';
import { SheetError } from './sheet-errors.js';

const cells = [
  [1, 2, 'x'],
  [4, null, true],
];
const env = { cell: (c: number, r: number) => cells[r]?.[c] ?? null };

function reg() {
  const r = createFunctionRegistry();
  r.register({
    name: 'double',
    minArgs: 1,
    maxArgs: 1,
    summary: 'Twice the number',
    impl: ([a]) => (toNumber(a as number) as number) * 2,
  });
  r.register({
    name: 'first',
    minArgs: 1,
    impl: ([a]) =>
      typeof a === 'object' && a !== null && 'values' in a
        ? (a.values[0] ?? null)
        : (a ?? null),
  });
  return r;
}

describe('custom function registration', () => {
  it('registers and calls functions, case-insensitively', () => {
    const r = reg();
    expect(r.listFunctions()).toEqual(['DOUBLE', 'FIRST']);
    expect(evaluateFormula('double(A1)+DOUBLE(2)', r, env)).toBe(6);
    expect(r.getFunctionInfo('double')?.summary).toBe('Twice the number');
  });
  it('returns #NAME? for unknown or disallowed functions', () => {
    const restricted = createFunctionRegistry({ allow: ['DOUBLE'] });
    restricted.register({ name: 'DOUBLE', minArgs: 1, impl: () => 1 });
    restricted.register({ name: 'OTHER', minArgs: 0, impl: () => 2 });
    expect(restricted.listFunctions()).toEqual(['DOUBLE']);
    expect(
      (evaluateFormula('OTHER()', restricted, env) as SheetError).code,
    ).toBe('#NAME?');
    expect((evaluateFormula('NOPE(1)', reg(), env) as SheetError).code).toBe(
      '#NAME?',
    );
  });
  it('checks argument counts and rejects bad names', () => {
    expect((evaluateFormula('DOUBLE()', reg(), env) as SheetError).code).toBe(
      '#VALUE!',
    );
    expect(() =>
      reg().register({ name: '1bad', minArgs: 0, impl: () => 0 }),
    ).toThrow();
  });
  it('evaluates operators, references and error values', () => {
    const r = reg();
    expect(evaluateFormula('A1+B1*2', r, env)).toBe(5);
    expect(evaluateFormula('(A1+B1)^2', r, env)).toBe(9);
    expect(evaluateFormula('"a"&"b"&A1', r, env)).toBe('ab1');
    expect(evaluateFormula('A1<B1', r, env)).toBe(true);
    expect((evaluateFormula('A1/0', r, env) as SheetError).code).toBe(
      '#DIV/0!',
    );
    expect((evaluateFormula('C1+1', r, env) as SheetError).code).toBe(
      '#VALUE!',
    );
    expect(evaluateFormula('FIRST(A1:B2)', r, env)).toBe(1);
    expect(evaluateFormula('50%', r, env)).toBe(0.5);
  });
  it('rounds for display', () => {
    expect(formatSheetNumber(0.1 + 0.2)).toBe('0.3');
  });
});
