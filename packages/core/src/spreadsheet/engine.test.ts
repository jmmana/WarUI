import { describe, expect, it } from 'vitest';
import { cellKey, parseAddress } from './address.js';
import { createCalculationEngine } from './engine.js';
import type { WarCellValue, WarSheetCell } from './model.js';
import { createSpreadsheetRegistry } from './functions.js';
import { adjustReferences, shiftReferences } from './references.js';
import { readWorkbook } from './workbook.js';

type Cells = Record<string, WarCellValue | WarSheetCell>;

function load(cells: Cells, other: Cells = {}) {
  const book = readWorkbook({
    sheets: [
      { name: 'Data', cells },
      { name: 'My other', cells: other },
    ],
  });
  const engine = createCalculationEngine(
    () => book,
    () => new Date(Date.UTC(2026, 0, 15)),
  );
  engine.rebuild();
  const sheet = book.sheets[0]!;
  const key = (address: string) => {
    const at = parseAddress(address)!;
    return cellKey(at.row, at.column);
  };
  const get = (address: string) => {
    const value = engine.value(sheet, key(address));
    return value instanceof Error ? (value as { code: string }).code : value;
  };
  const set = (address: string, input: WarSheetCell) => {
    sheet.cells.set(key(address), input);
    return engine.update([{ sheet, key: key(address) }]);
  };
  return { book, engine, get, set };
}

const one = (formula: string, cells: Cells = {}) =>
  load({ ...cells, Z9: formula }).get('Z9');

describe('spreadsheet formulas', () => {
  const data: Cells = { A1: 2, A2: 3, A3: 'pear', B1: 10, B2: 20, B3: 30 };

  it.each([
    ['=1+2*3^2', 19],
    ['=-2^2', 4],
    ['=50%*10', 5],
    ['="a"&"b"&A1', 'ab2'],
    ['=A1>=2', true],
    ['=SUM($A$1:A2,B$1)', 15],
    ['=SUMPRODUCT(A1:A2,B1:B2)', 80],
    ['=SUMIFS(B1:B3,A1:A3,">2")', 20],
    ['=COUNTIFS(B1:B3,">10",B1:B3,"<30")', 1],
    ['=AVERAGEIF(A1:A3,">0",B1:B3)', 15],
    ['=MEDIAN(B1:B3)', 20],
    ['=LARGE(B1:B3,2)', 20],
    ['=ROUNDUP(2.341,2)', 2.35],
    ['=ROUNDDOWN(-2.349,2)', -2.34],
    ['=CEILING(7,5)', 10],
    ['=IF(A1>1,"yes",1/0)', 'yes'],
    ['=IFERROR(1/0,"x")', 'x'],
    ['=IFNA(VLOOKUP("kiwi",A1:B3,2,FALSE),0)', 0],
    ['=XLOOKUP("PEAR",A1:A3,B1:B3)', 30],
    ['=INDEX(B1:B3,MATCH(3,A1:A2,0))', 20],
    ['=SUBSTITUTE("a-b","-","+")', 'a+b'],
    ['=TEXTJOIN(",",TRUE,A1:A3)', '2,3,pear'],
    ['=PROPER("hello world")', 'Hello World'],
    ['=SEARCH("EA",A3)', 2],
    ['=YEAR(TODAY())', 2026],
    ["=SUM(Data!A1:A2)+'My other'!C3", 12],
  ])('%s', (formula, expected) => {
    const book = load({ ...data, Z9: formula }, { C3: 7 });
    expect(book.get('Z9')).toBe(expected);
  });

  it.each([
    ['=1/0', '#DIV/0!'],
    ['=NOPE(1)', '#NAME?'],
    ['=alert', '#NAME?'],
    ['=_r0', '#NAME?'],
    ['=A1+"x"', '#VALUE!'],
    ['=SUM(1/0,2)', '#DIV/0!'],
    ['=Missing!A1', '#REF!'],
    ['=MATCH("kiwi",A1:A3,0)', '#N/A'],
    ['=Z9+1', '#CIRC!'],
    ['=constructor.constructor("return 1")()', '#NAME?'],
  ])('%s is %s', (formula, expected) => {
    expect(one(formula, data)).toBe(expected);
  });

  it('has at least 75 functions', () => {
    expect(
      createSpreadsheetRegistry().listFunctions().length,
    ).toBeGreaterThanOrEqual(75);
  });

  it('recalculates only what depends on a change, and leaves cycles', () => {
    const book = load({ A1: 1, A2: '=A1*2', A3: '=A2+1', B1: '=5' });
    expect(book.set('A1', { v: 10 })).toBe(2);
    expect(book.get('A3')).toBe(21);
    book.set('A2', { f: '=A3' });
    expect(book.get('A2')).toBe('#CIRC!');
    book.set('A2', { f: '=A1' });
    expect(book.get('A3')).toBe(11);
  });

  it('recalculates 10,000 dependent cells', () => {
    const cells: Cells = { A1: 1 };
    for (let i = 2; i <= 10_001; i++) cells[`A${i}`] = `=A${i - 1}+1`;
    cells['B1'] = '=SUM(A1:A10001)';
    const book = load(cells);
    const start = performance.now();
    expect(book.set('A1', { v: 2 })).toBe(10_001);
    const time = performance.now() - start;
    console.log(`recalculated 10,000 dependents in ${time.toFixed(0)} ms`);
    expect(book.get('A10001')).toBe(10_002);
    expect(time).toBeLessThan(5000);
  });
});

describe('whole columns, whole rows and open ranges', () => {
  const load = () =>
    readWorkbook({
      sheets: [
        {
          name: 'S',
          rows: 100_000,
          cells: {
            A1: 1,
            A2: 2,
            A3: 3,
            B1: '=SUM(A:A)',
            B2: '=SUM(A2:A)',
            B3: '=COUNT(1:1)',
            B4: '=SUM($A:$A)+SUM(S!3:3)',
          },
        },
      ],
    });

  it('reads them up to the used range and follows new cells', () => {
    const book = load();
    const engine = createCalculationEngine(() => book);
    engine.rebuild();
    const [sheet] = book.sheets;
    const at = (row: number, column: number) =>
      engine.value(sheet!, cellKey(row, column));
    expect([at(0, 1), at(1, 1)]).toEqual([6, 5]);
    sheet!.cells.set(cellKey(5000, 0), { v: 10 });
    engine.update([{ sheet: sheet!, key: cellKey(5000, 0) }]);
    expect([at(0, 1), at(1, 1)]).toEqual([16, 15]);
  });

  it('moves them with fill and structure changes', () => {
    expect(shiftReferences('=SUM(A:A)+SUM(1:2)', 1, 1)).toBe(
      '=SUM(B:B)+SUM(2:3)',
    );
    expect(shiftReferences('=SUM($A:$A)+SUM(A2:A)', 2, 1)).toBe(
      '=SUM($A:$A)+SUM(B4:B)',
    );
    const change = { axis: 'row', kind: 'insert', at: 0, count: 2 } as const;
    expect(
      adjustReferences('=SUM(A:A)+SUM(2:3)+SUM(A2:A)', change, () => true),
    ).toBe('=SUM(A:A)+SUM(4:5)+SUM(A4:A)');
  });
});
