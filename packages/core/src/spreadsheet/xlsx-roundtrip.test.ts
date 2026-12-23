import { describe, expect, it } from 'vitest';
import type { WarWorkbook } from './model.js';
import { readWorkbook, writeWorkbook } from './workbook.js';
import { workbookToXlsx } from './xlsx-export.js';
import { readXlsx } from './xlsx-import.js';

const limits = { maxBytes: 10_000_000, maxCells: 1_000_000 };

const roundTrip = (value: WarWorkbook) => {
  const book = readWorkbook(value);
  const bytes = workbookToXlsx(
    book,
    (sheet, key) => sheet.cells.get(key)?.v ?? null,
    { activeSheet: value.activeSheet ?? 0 },
  );
  const read = readXlsx(bytes, limits);
  return {
    read: writeWorkbook(readWorkbook(read.workbook), read.workbook.activeSheet),
    written: writeWorkbook(book, value.activeSheet ?? 0),
    unsupported: read.unsupported,
  };
};

const rich: WarWorkbook = {
  activeSheet: 1,
  sheets: [
    {
      name: 'Orders',
      cells: {
        A1: { v: 'Item', s: { bold: true, italic: true, color: '#c00000' } },
        B1: { v: 'Total', s: { background: '#fff2a8', align: 'center' } },
        A2: { v: 'pear <&> "x"', s: { wrap: true, border: 'trbl' } },
        A3: 'apple',
        A4: 'plum',
        B2: { v: 12.5, s: { format: 'currency', currency: 'COP' } },
        B3: { v: 3, s: { format: 'currency', decimals: 0 } },
        B4: { v: 0.25, s: { format: 'percent', decimals: 1 } },
        C2: { v: 45000, s: { format: 'date' } },
        C3: { v: '007', s: { format: 'text' } },
        C4: { v: 1234.5, s: { format: 'number' } },
        D2: { v: 2, s: { decimals: 3 } },
        D3: { f: '=SUM(B2:B3)' },
        D4: true,
        E2: { v: 'open', locked: false },
        E3: { v: 'shut', locked: true },
        E4: { note: 'Check this\nsecond line' },
        F1: { s: { background: '#336699' } },
      },
      columnWidths: { A: 140, C: 63 },
      rowHeights: { '2': 40 },
      hiddenColumns: ['G'],
      hiddenRows: [8],
      frozenRows: 1,
      frozenColumns: 2,
      merges: ['H1:I2'],
      conditionalFormats: [
        { range: 'B2:B4', when: 'greater', value: 5, style: { bold: true } },
        {
          range: 'B2:B4',
          when: 'between',
          value: 1,
          to: 4,
          style: { background: '#f8c4c4', color: '#000000' },
        },
        {
          range: 'A2:A4',
          when: 'contains',
          value: 'pl"um',
          style: { italic: true },
        },
        { range: 'C2:C4', when: 'empty', style: { background: '#eeeeee' } },
        { range: 'C2:C4', when: 'notEmpty', style: { bold: true } },
        { range: 'A2:A4', when: 'equal', value: 'pear', style: { bold: true } },
      ],
      validations: [
        { range: 'E2:E9', type: 'list', options: ['open', 'shut'] },
        { range: 'B2:B4', type: 'number', min: 0, message: 'No <negatives>' },
        { range: 'G2:G4', type: 'integer', min: 1, max: 9 },
        { range: 'C2:C4', type: 'date', max: 50000 },
        { range: 'A2:A4', type: 'textLength' },
      ],
      filter: { range: 'A1:C4', columns: { A: ['apple', 'plum'] } },
      protected: true,
    },
    { name: 'Second sheet', cells: { A1: { f: '=Orders!B2*2' } } },
  ],
};

describe('XLSX round trip', () => {
  it('gives back everything the spreadsheet can show', () => {
    const { read, written, unsupported } = roundTrip(rich);
    expect(read).toEqual(written);
    expect(unsupported).toEqual([]);
  });

  it('hides filtered rows in the file without hiding them for the user', () => {
    const book = readWorkbook(rich);
    const bytes = workbookToXlsx(book, (s, k) => s.cells.get(k)?.v ?? null);
    const [sheet] = readXlsx(bytes, limits).workbook.sheets;
    expect(sheet!.hiddenRows).toEqual([8]);
  });
});
