import { describe, expect, it } from 'vitest';
import {
  SHEET_ERROR_CODES,
  SheetError,
  describeSheetError,
  isSheetError,
  parseSheetError,
  sheetErrorLabel,
} from './sheet-errors.js';

describe('sheet errors', () => {
  it('documents every code', () => {
    for (const code of SHEET_ERROR_CODES) {
      const info = describeSheetError(code);
      expect(info.meaning.length).toBeGreaterThan(10);
      expect(info.fix.length).toBeGreaterThan(10);
    }
  });
  it('is a value that stringifies to its code', () => {
    const e = new SheetError('#DIV/0!', 'B2/B3');
    expect(String(e)).toBe('#DIV/0!');
    expect(e.detail).toBe('B2/B3');
    expect(isSheetError(e)).toBe(true);
    expect(isSheetError('#DIV/0!')).toBe(false);
  });
  it('parses codes and builds an accessible label', () => {
    expect(parseSheetError(' #n/a ')?.code).toBe('#N/A');
    expect(parseSheetError('#FOO')).toBeUndefined();
    expect(sheetErrorLabel(new SheetError('#REF!'))).toContain(
      'no longer exist',
    );
  });
});
