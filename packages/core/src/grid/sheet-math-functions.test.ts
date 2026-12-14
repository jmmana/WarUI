import { describe, expect, it } from 'vitest';
import { createFunctionRegistry, evaluateFormula } from './sheet-functions.js';
import { registerMathFunctions } from './sheet-math-functions.js';
import { SheetError } from './sheet-errors.js';

const data = [10, 20, 'x', null, true, 'apple', 'avocado', 5];
const registry = createFunctionRegistry();
registerMathFunctions(registry);
const run = (f: string) =>
  evaluateFormula(f, registry, {
    cell: (c, r) =>
      c === 0 ? (data[r] ?? null) : c === 1 ? (r < 2 ? r + 1 : null) : null,
  });
const code = (v: unknown) => (v as SheetError).code;

describe('math functions', () => {
  it('sums, averages and counts with documented coercion', () => {
    expect(run('SUM(A1:A8)')).toBe(35);
    expect(run('SUM(A1,"5",TRUE)')).toBe(10 + 5 + 1);
    expect(code(run('SUM(A1,"x")'))).toBe('#VALUE!');
    expect(run('AVERAGE(A1:A2)')).toBe(15);
    expect(code(run('AVERAGE(A3:A4)'))).toBe('#DIV/0!');
    expect(run('COUNT(A1:A8)')).toBe(3);
    expect(run('COUNTA(A1:A8)')).toBe(7);
    expect(run('MIN(A1:A2)')).toBe(10);
    expect(run('MAX(A1:A2,100)')).toBe(100);
    expect(run('SUM(A3:A4)')).toBe(0);
  });
  it('rounds, mods and powers', () => {
    expect(run('ROUND(2.675,2)')).toBe(2.68);
    expect(run('ROUND(1234,-2)')).toBe(1200);
    expect(run('ROUND(-2.5,0)')).toBe(-3);
    expect(run('ABS(-4)')).toBe(4);
    expect(run('MOD(-3,2)')).toBe(1);
    expect(code(run('MOD(3,0)'))).toBe('#DIV/0!');
    expect(run('POWER(2,10)')).toBe(1024);
    expect(code(run('SQRT(-1)'))).toBe('#NUM!');
    expect(run('SQRT(9)')).toBe(3);
  });
  it('applies criteria with operators and wildcards', () => {
    expect(run('COUNTIF(A1:A8,">5")')).toBe(2);
    expect(run('COUNTIF(A1:A8,"a*")')).toBe(2);
    expect(run('COUNTIF(A1:A8,"<>apple")')).toBe(7 - 0);
    expect(run('SUMIF(A1:A8,">=10")')).toBe(30);
    expect(run('SUMIF(A1:A2,">0",B1:B2)')).toBe(3);
    expect(run('COUNTIF(A1:A8,"?vocado")')).toBe(1);
  });
});
