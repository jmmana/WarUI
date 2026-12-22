import { describe, expect, it } from 'vitest';
import { csvRows, sheetToCsv } from './csv.js';
import { createCalculationEngine } from './engine.js';
import type { WarWorkbook } from './model.js';
import { readWorkbook, writeSheet } from './workbook.js';
import { workbookToXlsx } from './xlsx-export.js';
import { xlsxToWorkbook } from './xlsx-import.js';

const source: WarWorkbook = {
  sheets: [
    {
      name: 'One',
      cells: {
        A1: 'name',
        B1: 5,
        C1: '=B1*2',
        A2: '=not a formula',
        B2: { v: 46000, s: { format: 'date' } },
      },
      merges: ['A3:B3'],
      frozenRows: 1,
    },
    { name: 'Two', cells: { A1: '=One!C1+1' } },
  ],
};

const loaded = () => {
  const book = readWorkbook(source);
  const engine = createCalculationEngine(() => book);
  engine.rebuild();
  return { book, engine };
};

describe('spreadsheet files', () => {
  it('writes an XLSX file that reads back with formulas and merges', () => {
    const { book, engine } = loaded();
    const bytes = workbookToXlsx(book, engine.value);
    const back = readWorkbook(
      xlsxToWorkbook(bytes, { maxBytes: 1e6, maxCells: 1000 }),
    );
    const one = writeSheet(back.sheets[0]!);
    expect(back.sheets.map((s) => s.name)).toEqual(['One', 'Two']);
    expect(one.cells).toMatchObject({
      B1: { v: 5 },
      C1: { f: '=B1*2' },
      B2: { v: 46000, s: { format: 'date' } },
    });
    expect(one.merges).toEqual(['A3:B3']);
  });

  it('refuses a file beyond its limits', () => {
    const { book, engine } = loaded();
    const bytes = workbookToXlsx(book, engine.value);
    expect(() =>
      xlsxToWorkbook(bytes, { maxBytes: 10, maxCells: 1e6 }),
    ).toThrow();
    expect(() => xlsxToWorkbook(bytes, { maxBytes: 1e6, maxCells: 2 })).toThrow(
      /too many cells/,
    );
  });

  it('neutralises text that starts a formula in CSV', () => {
    const book = readWorkbook({
      sheets: [
        { name: 'S', cells: { A1: { v: '=cmd|x' }, B1: -5, C1: 'a,b' } },
      ],
    });
    const sheet = book.sheets[0]!;
    const csv = sheetToCsv(sheet, (r, c) => sheet.cells.get(c)?.v);
    expect(csv).toBe(`'=cmd|x,-5,"a,b"`);
    expect(csvRows(csv)).toEqual([["'=cmd|x", '-5', 'a,b']]);
  });
});
