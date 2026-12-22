import { describe, expect, it } from 'vitest';
import { parseRect } from './address.js';
import { fillRange, toggleMerge } from './editing.js';
import { displayText } from './format.js';
import { parseEntry, entryText } from './input.js';
import { toStoredFormula, toLocalFormula } from './locale-formula.js';
import { applyOperations } from './operations.js';
import { adjustReferences, shiftReferences } from './references.js';
import { conditionalStyle, isValidValue } from './rules.js';
import { sortRange } from './sort-filter.js';
import { changeStructure, renameSheet } from './structure.js';
import { readWorkbook, writeSheet } from './workbook.js';

const es = { locale: 'es-CO', currency: 'COP' };
const en = { locale: 'en-US', currency: 'USD' };

describe('spreadsheet editing', () => {
  it('reads entries by locale', () => {
    expect(parseEntry('1.234,5', es)).toEqual({ v: 1234.5 });
    expect(parseEntry('12%', en)).toEqual({
      v: 0.12,
      s: { format: 'percent' },
    });
    expect(parseEntry('05/03/2026', es).s).toEqual({ format: 'date' });
    expect(parseEntry('007', en)).toEqual({ v: '007' });
    expect(parseEntry("'=1", en)).toEqual({ v: '=1' });
    expect(parseEntry('=SUMA(A1;2,5)', es)).toEqual({ f: '=SUMA(A1,2.5)' });
  });

  it('writes what it reads', () => {
    for (const cell of [
      { v: 1234.5 },
      { v: '12' },
      { f: '=A1+1.5' },
      { v: true },
    ])
      expect(parseEntry(entryText(cell, es), es)).toMatchObject(cell);
  });

  it('keeps strings and sheet names when changing separators', () => {
    const local = `=IF(A1>1.5,"a,b",'x,y'!A1)`;
    expect(toLocalFormula(local, 'es-CO')).toBe(`=IF(A1>1,5;"a,b";'x,y'!A1)`);
    expect(toStoredFormula(toLocalFormula(local, 'es-CO'), 'es-CO')).toBe(
      local,
    );
    expect(displayText(0.5, { format: 'percent' }, es)).toContain('50');
  });

  it('shifts and adjusts references', () => {
    expect(shiftReferences('=A1+$B$2+S!C3&"A1"', 1, 1)).toBe(
      '=B2+$B$2+S!D4&"A1"',
    );
    const del = { axis: 'row', kind: 'delete', at: 1, count: 1 } as const;
    expect(adjustReferences('=SUM(A1:A5)+A2+A3', del, () => true)).toBe(
      '=SUM(A1:A4)+#REF!+A2',
    );
  });

  it('inserts rows, renames sheets and undoes both', () => {
    const book = readWorkbook({
      sheets: [
        { name: 'A', cells: { A1: 1, A2: 2, B1: '=SUM(A1:A2)' } },
        { name: 'B', cells: { A1: '=A!A2' } },
      ],
    });
    const [a, b] = book.sheets;
    const before = JSON.stringify(book.sheets.map(writeSheet));
    const undo = applyOperations(
      book,
      changeStructure(book, a!, {
        axis: 'row',
        kind: 'insert',
        at: 1,
        count: 2,
      }),
    );
    expect(writeSheet(a!).cells).toMatchObject({
      A4: { v: 2 },
      B1: { f: '=SUM(A1:A4)' },
    });
    expect(writeSheet(b!).cells).toMatchObject({ A1: { f: '=A!A4' } });
    applyOperations(book, undo);
    expect(JSON.stringify(book.sheets.map(writeSheet))).toBe(before);
    applyOperations(book, renameSheet(book, a!, 'My data'));
    expect(writeSheet(b!).cells).toMatchObject({ A1: { f: "='My data'!A2" } });
  });

  it('fills series and formulas, sorts, merges and applies rules', () => {
    const book = readWorkbook({
      sheets: [{ name: 'S', cells: { A1: 1, A2: 2, B1: '=A1*10' } }],
    });
    const sheet = book.sheets[0]!;
    const run = (ops: Parameters<typeof applyOperations>[1]) =>
      applyOperations(book, ops);
    run(fillRange(sheet, parseRect('A1:A2')!, parseRect('A1:A4')!));
    run(fillRange(sheet, parseRect('B1')!, parseRect('B1:B3')!));
    expect(writeSheet(sheet).cells).toMatchObject({
      A4: { v: 4 },
      B3: { f: '=A3*10' },
    });
    run(
      sortRange(sheet, {
        rect: parseRect('A1:A4')!,
        column: 0,
        descending: true,
        locale: 'en',
        value: (r, c) => sheet.cells.get(r * 16384 + c)?.v ?? null,
      }),
    );
    expect(writeSheet(sheet).cells).toMatchObject({
      A1: { v: 4 },
      A4: { v: 1 },
    });
    run(toggleMerge(sheet, parseRect('C1:D2')!));
    expect(sheet.meta.merges).toEqual(['C1:D2']);
    const meta = {
      ...sheet.meta,
      conditionalFormats: [
        { range: 'A1:A4', when: 'greater', value: 2, style: { bold: true } },
      ] as const,
    };
    expect(conditionalStyle(meta, 0, 0, 3)).toEqual({ bold: true });
    expect(conditionalStyle(meta, 0, 0, 1)).toBeUndefined();
    expect(isValidValue({ range: 'A1', type: 'integer', max: 3 }, 2.5)).toBe(
      false,
    );
  });
});
