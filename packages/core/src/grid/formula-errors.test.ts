import { expect, it, vi } from 'vitest';
import {
  createFormulaErrors,
  formulaErrorTypes,
  isFormulaError,
  type FormulaError,
} from './formula-errors.js';

const typeOf = (formula: string, extra: Record<string, string> = {}) => {
  const e = createFormulaErrors();
  e.setCells({ ...extra, A1: formula });
  const v = e.getCellValue('A1');
  return isFormulaError(v) ? v.type : v;
};

it('has fixed locale-independent codes', () => {
  expect(formulaErrorTypes).toEqual([
    '#DIV/0!',
    '#VALUE!',
    '#REF!',
    '#NAME?',
    '#N/A',
    '#NUM!',
    '#NULL!',
    '#CYCLE!',
    '#ERROR!',
  ]);
  const e = createFormulaErrors({ locale: 'es' });
  e.setCell('A1', '=1/0');
  expect((e.getCellValue('A1') as FormulaError).type).toBe('#DIV/0!');
});

it('reproduces every error type', () => {
  expect(typeOf('=1/0')).toBe('#DIV/0!');
  expect(typeOf('="abc"+1')).toBe('#VALUE!');
  expect(typeOf('=SUM(A1:ZZ9999)')).toBe('#REF!');
  expect(typeOf('=FOO(1)')).toBe('#NAME?');
  expect(typeOf('=NA()')).toBe('#N/A');
  expect(typeOf('=10^400')).toBe('#NUM!');
  expect(typeOf('=INTERSECT(B1:B2,C1:C2)')).toBe('#NULL!');
  expect(typeOf('=1+*2')).toBe('#ERROR!');
  expect(typeOf('=B1', { B1: '=A1' })).toBe('#CYCLE!');
});

it('returns an error object with address and message', () => {
  const e = createFormulaErrors();
  e.setCell('b2', '=1/0');
  const v = e.getCellValue('B2');
  expect(isFormulaError(v)).toBe(true);
  expect(v).toEqual({
    type: '#DIV/0!',
    message: 'Division by zero',
    address: 'B2',
  });
  expect(isFormulaError('#DIV/0!')).toBe(false);
  expect(isFormulaError(null)).toBe(false);
});

it('propagates through arithmetic and ranges, and IFERROR catches', () => {
  const e = createFormulaErrors();
  e.setCells({
    A1: '=NA()',
    A2: 1,
    B1: '=A1+1',
    B2: '=SUM(A1:A2)',
    B3: '=IFERROR(B2,-1)',
    B4: '=ISERROR(B2)',
    B5: '=ISERROR(5)',
    B6: '=A1=B1',
  });
  expect((e.getCellValue('B1') as FormulaError).type).toBe('#N/A');
  expect((e.getCellValue('B2') as FormulaError).type).toBe('#N/A');
  expect(e.getCellValue('B3')).toBe(-1);
  expect(e.getCellValue('B4')).toBe(true);
  expect(e.getCellValue('B5')).toBe(false);
  expect(isFormulaError(e.getCellValue('B6'))).toBe(true);
  expect(e.getExportText('A1')).toBe('#N/A');
  expect(e.getExportText('A2')).toBe('1');
});

it('emits formulaError events', () => {
  const e = createFormulaErrors();
  const seen = vi.fn();
  e.on('formulaError', seen);
  e.setCell('A1', '=1/0');
  e.setCell('B1', 5);
  expect(seen).toHaveBeenCalledTimes(1);
  expect(seen.mock.calls[0]?.[0]).toMatchObject({ type: '#DIV/0!' });
});

it('localizes messages and supports overrides and a custom renderer', () => {
  const e = createFormulaErrors({
    formulas: {
      errorRenderer: (x) => `! ${x.type}`,
      errorMessages: { en: { '#N/A': 'Missing' } },
    },
  });
  expect(e.getErrorInfo('#N/A').message).toBe('Missing');
  expect(e.getErrorInfo('#DIV/0!', 'es').message).toBe('División entre cero');
  e.setCell('A1', '=1/0');
  e.setLocale('es');
  const td = document.createElement('td');
  e.renderCell(td, 'A1');
  expect(td.firstChild?.textContent).toBe('! #DIV/0!');
  expect(td.title).toBe('División entre cero');
  expect(td.getAttribute('aria-describedby')).toBe('war-formula-error-A1');
  expect(() => e.setLocale('')).toThrow();
});
