import { describe, expect, it } from 'vitest';
import { createFunctionRegistry, evaluateFormula } from './sheet-functions.js';
import { registerLookupFunctions } from './sheet-lookup-functions.js';
import { SheetError } from './sheet-errors.js';

const sheet = [
  ['A', 'apple', 1],
  ['B', 'banana', 2],
  ['D', 'dates', 4],
];
const registry = createFunctionRegistry();
registerLookupFunctions(registry);
const run = (f: string) =>
  evaluateFormula(f, registry, {
    cell: (c, r) => sheet[r]?.[c] ?? null,
  });
const code = (v: unknown) => (v as SheetError).code;

describe('lookup functions', () => {
  it('matches exactly and approximately', () => {
    expect(run('MATCH("b",A1:A3,0)')).toBe(2);
    expect(code(run('MATCH("z",A1:A3,0)'))).toBe('#N/A');
    expect(run('MATCH("C",A1:A3)')).toBe(2);
    expect(code(run('MATCH("0",A1:A3)'))).toBe('#N/A');
  });
  it('indexes and checks bounds', () => {
    expect(run('INDEX(A1:C3,2,2)')).toBe('banana');
    expect(run('INDEX(C1:C3,3)')).toBe(4);
    expect(code(run('INDEX(A1:C3,4,1)'))).toBe('#REF!');
  });
  it('does vertical and horizontal lookups', () => {
    expect(run('VLOOKUP("B",A1:C3,3,FALSE)')).toBe(2);
    expect(run('VLOOKUP("C",A1:C3,2)')).toBe('banana');
    expect(code(run('VLOOKUP("C",A1:C3,2,FALSE)'))).toBe('#N/A');
    expect(code(run('VLOOKUP("A",A1:C3,9,FALSE)'))).toBe('#REF!');
    expect(run('HLOOKUP("apple",A1:C2,2,FALSE)')).toBe('banana');
  });
  it('chooses by index', () => {
    expect(run('CHOOSE(2,"a","b","c")')).toBe('b');
    expect(code(run('CHOOSE(4,"a","b")'))).toBe('#VALUE!');
  });
});
