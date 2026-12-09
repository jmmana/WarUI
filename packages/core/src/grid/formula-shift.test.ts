import { expect, it } from 'vitest';
import { shiftFormula } from './formula-shift.js';

it('moves relative references and keeps absolute ones', () => {
  expect(shiftFormula('=A1*B1', 1, 0)).toBe('=A2*B2');
  expect(shiftFormula('=SUM(A1:A3)+$B$1', 2, 1)).toBe('=SUM(B3:B5)+$B$1');
  expect(shiftFormula('=A$1+$A1', 3, 2)).toBe('=C$1+$A4');
  expect(shiftFormula('=AA9', 0, 1)).toBe('=AB9');
});
it('leaves strings, names and plain text alone', () => {
  expect(shiftFormula('="A1"&A1', 1, 0)).toBe('="A1"&A2');
  expect(shiftFormula('=LOG10(A1)', 1, 0)).toBe('=LOG10(A2)');
  expect(shiftFormula('hello A1', 1, 0)).toBe('hello A1');
});
it('gives #REF! off the sheet', () => {
  expect(shiftFormula('=A1+B2', -1, 0)).toBe('=#REF!+B1');
  expect(shiftFormula('=B1', 0, -2)).toBe('=#REF!');
});
