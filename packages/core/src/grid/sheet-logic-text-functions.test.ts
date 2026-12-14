import { describe, expect, it } from 'vitest';
import { createFunctionRegistry, evaluateFormula } from './sheet-functions.js';
import { registerLogicTextFunctions } from './sheet-logic-text-functions.js';
import { SheetError } from './sheet-errors.js';

const registry = createFunctionRegistry();
registerLogicTextFunctions(registry);
const cells: Record<string, unknown> = {
  '0,0': 5,
  '0,1': '  Hello   World ',
  '0,2': null,
};
const run = (f: string) =>
  evaluateFormula(f, registry, {
    cell: (c, r) => (cells[`${c},${r}`] ?? null) as never,
  });

describe('logic and text functions', () => {
  it('evaluates logic', () => {
    expect(run('IF(A1>3,"big","small")')).toBe('big');
    expect(run('IF(A1>9,"big")')).toBe(false);
    expect(run('AND(TRUE,A1>3)')).toBe(true);
    expect(run('OR(FALSE,A1>9)')).toBe(false);
    expect(run('NOT(A1>9)')).toBe(true);
    expect(run('ISBLANK(A3)')).toBe(true);
    expect((run('AND("maybe")') as SheetError).code).toBe('#VALUE!');
  });
  it('recovers from errors', () => {
    expect(run('IFERROR(1/0,"n/a")')).toBe('n/a');
    expect(run('IFERROR(A1,"n/a")')).toBe(5);
  });
  it('handles text', () => {
    expect(run('TRIM(A2)')).toBe('Hello World');
    expect(run('LEN(TRIM(A2))')).toBe(11);
    expect(run('UPPER(LEFT(TRIM(A2),3))')).toBe('HEL');
    expect(run('RIGHT("abcdef",2)')).toBe('ef');
    expect(run('MID("abcdef",2,3)')).toBe('bcd');
    expect((run('MID("abc",0,1)') as SheetError).code).toBe('#VALUE!');
    expect(run('CONCAT("a",A1,TRUE)')).toBe('a5TRUE');
    expect(run('LOWER("ÁB")')).toBe('áb');
    expect(run('LEN("😀a")')).toBe(2);
  });
});
