/** A file in the form Excel writes: shared strings, style table, theme colours. */
import { describe, expect, it } from 'vitest';
import { zipStore } from '../grid/zip-store.js';
import { readXlsx } from './xlsx-import.js';

const limits = { maxBytes: 1_000_000, maxCells: 100_000 };
const ns = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
const r = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const rel = (id: string, type: string, target: string) =>
  `<Relationship Id="${id}" Type="${r}/${type}" Target="${target}"/>`;
const rels = (body: string) =>
  `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${body}</Relationships>`;

const theme = `<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:themeElements><a:clrScheme name="Office"><a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1><a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="44546A"/></a:dk2><a:lt2><a:srgbClr val="E7E6E6"/></a:lt2><a:accent1><a:srgbClr val="4472C4"/></a:accent1></a:clrScheme></a:themeElements></a:theme>`;

const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet ${ns}>
<numFmts count="1"><numFmt numFmtId="164" formatCode="[$€-2]\\ #,##0.00"/></numFmts>
<fonts count="3">
<font><sz val="11"/><color theme="1"/><name val="Calibri"/><family val="2"/><scheme val="minor"/></font>
<font><b/><sz val="11"/><color theme="4"/><name val="Calibri"/></font>
<font><u/><sz val="11"/><color theme="1"/><name val="Calibri"/></font>
</fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor theme="4" tint="0.7999816888943144"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>
<border><left/><right/><top/><bottom style="thin"><color indexed="64"/></bottom><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="5">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center"/></xf>
<xf numFmtId="14" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>
</cellXfs></styleSheet>`;

const sheet = `<worksheet ${ns} xmlns:r="${r}"><sheetPr><tabColor rgb="FFFF0000"/></sheetPr><dimension ref="A1:C4"/>
<sheetViews><sheetView tabSelected="1" workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
<sheetFormatPr defaultRowHeight="15"/><cols><col min="1" max="2" width="20.7109375" customWidth="1"/></cols>
<sheetData><row r="1" spans="1:3" ht="30" customHeight="1"><c r="A1" s="1" t="s"><v>0</v></c><c r="B1" s="1" t="s"><v>1</v></c></row>
<row r="2"><c r="A2" s="2"><v>45000</v></c><c r="B2" s="3"><v>9.5</v></c><c r="C2"><f t="shared" ref="C2:C3" si="0">B2*2</f><v>19</v></c></row>
<row r="3"><c r="A3" t="s"><v>2</v></c><c r="B3" s="4"><v>1</v></c><c r="C3"><f t="shared" si="0"/><v>2</v></c></row>
<row r="4"><c r="C4" t="str"><f>_xlfn.IFNA(C2,0)</f><v>19</v></c></row></sheetData>
<mergeCells count="1"><mergeCell ref="A4:B4"/></mergeCells>
<dataValidations count="1"><dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="A3"><formula1>$A$1:$B$1</formula1></dataValidation></dataValidations>
<pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/></worksheet>`;

const file = (extra: Record<string, string> = {}, body = sheet) =>
  zipStore({
    '_rels/.rels': rels(rel('rId1', 'officeDocument', 'xl/workbook.xml')),
    'xl/workbook.xml': `<workbook ${ns} xmlns:r="${r}"><sheets><sheet name="Data" sheetId="1" r:id="rId1"/></sheets><definedNames><definedName name="Total">Data!$C$4</definedName></definedNames></workbook>`,
    'xl/_rels/workbook.xml.rels': rels(
      rel('rId1', 'worksheet', 'worksheets/sheet1.xml') +
        rel('rId2', 'theme', 'theme/theme1.xml') +
        rel('rId3', 'styles', 'styles.xml') +
        rel('rId4', 'sharedStrings', 'sharedStrings.xml'),
    ),
    'xl/theme/theme1.xml': theme,
    'xl/styles.xml': styles,
    'xl/sharedStrings.xml': `<sst ${ns} count="3" uniqueCount="3"><si><t>Date</t></si><si><r><rPr><b/></rPr><t>Pri</t></r><r><rPr><i/></rPr><t>ce</t></r></si><si><t xml:space="preserve">Date</t></si></sst>`,
    'xl/worksheets/sheet1.xml': body,
    ...extra,
  });

describe('a workbook written by Excel', () => {
  it('reads strings, styles, theme colours, layout and formulas', () => {
    const { workbook } = readXlsx(file(), limits);
    const [data] = workbook.sheets;
    expect(data).toMatchObject({
      frozenRows: 1,
      columnWidths: { A: 145, B: 145 },
      rowHeights: { 1: 40 },
      merges: ['A4:B4'],
      validations: [{ range: 'A3', type: 'list', options: ['Date', 'Price'] }],
    });
    expect(data!.cells).toMatchObject({
      A1: {
        v: 'Date',
        s: {
          bold: true,
          color: '#4472c4',
          background: '#dae3f3',
          align: 'center',
          border: 'b',
        },
      },
      A2: { v: 45000, s: { format: 'date' } },
      B2: { v: 9.5, s: { format: 'currency', currency: 'EUR' } },
      C2: { f: '=B2*2' },
      C3: { f: '=B3*2' },
      C4: { f: '=IFNA(C2,0)' },
    });
  });

  it('lists what it cannot keep', () => {
    const { unsupported } = readXlsx(
      file({ 'xl/vbaProject.bin': 'x', 'xl/charts/chart1.xml': '<c/>' }),
      limits,
    );
    expect(unsupported.map((u) => u.feature).sort()).toEqual([
      'charts',
      'definedNames',
      'fontStyle',
      'macros',
      'richText',
      'sheetColor',
      'validation',
    ]);
  });

  it('keeps its limits', () => {
    const far = sheet.replace('<c r="C4"', '<c r="XFD1048576"');
    expect(() => readXlsx(file({}, far), limits)).toThrow(/too many cells/);
    expect(() => readXlsx(file(), { ...limits, maxBytes: 100 })).toThrow(
      /too large/,
    );
    const many = { ...limits, maxCells: 3 };
    expect(() => readXlsx(file(), many)).toThrow(/too many cells/);
    const dtd = `<!DOCTYPE x [<!ENTITY a "aaaa">]>${sheet}`;
    expect(() => readXlsx(file({}, dtd), limits)).not.toThrow();
  });
});
