import { constants, deflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { createGrid } from './create-grid.js';
import { validateImport } from './import-validation.js';
import {
  XlsxImportError,
  isDateFormat,
  listXlsxSheets,
  parseXlsxImport,
  xlsxSerialToDate,
} from './xlsx-import.js';
import { ZipFormatError, inflateRaw, readZip } from './zip-read.js';
import { crc32 } from './zip-store.js';

const encoder = new TextEncoder();

/** Test-only ZIP writer that really deflates (node:zlib), unlike zipStore. */
function zip(
  files: Readonly<Record<string, string | Uint8Array>>,
  { deflate = true, corruptCrc = false } = {},
): Uint8Array {
  const local: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  for (const [name, content] of Object.entries(files)) {
    const data = typeof content === 'string' ? encoder.encode(content) : content;
    const packed = deflate ? new Uint8Array(deflateRawSync(data)) : data;
    const nameBytes = encoder.encode(name);
    const crc = corruptCrc ? crc32(data) ^ 1 : crc32(data);
    const header = new Uint8Array(30 + nameBytes.length);
    const view = new DataView(header.buffer);
    view.setUint32(0, 0x04034b50, true);
    view.setUint16(4, 20, true);
    view.setUint16(8, deflate ? 8 : 0, true);
    view.setUint32(14, crc, true);
    view.setUint32(18, packed.length, true);
    view.setUint32(22, data.length, true);
    view.setUint16(26, nameBytes.length, true);
    header.set(nameBytes, 30);
    const entry = new Uint8Array(46 + nameBytes.length);
    const entryView = new DataView(entry.buffer);
    entryView.setUint32(0, 0x02014b50, true);
    entryView.setUint16(4, 20, true);
    entryView.setUint16(6, 20, true);
    entryView.setUint16(10, deflate ? 8 : 0, true);
    entryView.setUint32(16, crc, true);
    entryView.setUint32(20, packed.length, true);
    entryView.setUint32(24, data.length, true);
    entryView.setUint16(28, nameBytes.length, true);
    entryView.setUint32(42, offset, true);
    entry.set(nameBytes, 46);
    local.push(header, packed);
    central.push(entry);
    offset += header.length + packed.length;
  }
  const centralSize = central.reduce((size, part) => size + part.length, 0);
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(8, central.length, true);
  endView.setUint16(10, central.length, true);
  endView.setUint32(12, centralSize, true);
  endView.setUint32(16, offset, true);
  const parts = [...local, ...central, end];
  const out = new Uint8Array(parts.reduce((size, part) => size + part.length, 0));
  let position = 0;
  for (const part of parts) {
    out.set(part, position);
    position += part.length;
  }
  return out;
}

const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const relNs = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const pkgNs = 'http://schemas.openxmlformats.org/package/2006/relationships';

interface SheetSpec {
  readonly name: string;
  readonly state?: 'hidden' | 'veryHidden';
  readonly xml: string;
}

function workbook(
  sheets: readonly SheetSpec[],
  { date1904 = false, shared = [] as readonly string[], prefix = '' } = {},
): Uint8Array {
  const p = prefix ? `${prefix}:` : '';
  const files: Record<string, string> = {
    '[Content_Types].xml': '<?xml version="1.0"?><Types/>',
    '_rels/.rels': `<Relationships xmlns="${pkgNs}"><Relationship Id="rId1" Type="${relNs}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `<?xml version="1.0" encoding="UTF-8"?><${p}workbook xmlns${prefix ? `:${prefix}` : ''}="${ns}" xmlns:r="${relNs}"><${p}workbookPr date1904="${date1904 ? 1 : 0}"/><${p}sheets>${sheets
      .map(
        (sheet, index) =>
          `<${p}sheet name="${sheet.name}" sheetId="${index + 1}"${sheet.state ? ` state="${sheet.state}"` : ''} r:id="rId${index + 1}"/>`,
      )
      .join('')}</${p}sheets></${p}workbook>`,
    'xl/_rels/workbook.xml.rels': `<Relationships xmlns="${pkgNs}">${sheets
      .map(
        (_, index) =>
          `<Relationship Id="rId${index + 1}" Type="${relNs}/worksheet" Target="worksheets/sheet${index + 1}.xml"/>`,
      )
      .join(
        '',
      )}<Relationship Id="rS" Type="${relNs}/sharedStrings" Target="sharedStrings.xml"/><Relationship Id="rT" Type="${relNs}/styles" Target="/xl/styles.xml"/></Relationships>`,
    // cellXfs: 0 general, 1 built-in date (14), 2 custom date-time, 3 a number format with "d" only inside quotes.
    'xl/styles.xml': `<styleSheet xmlns="${ns}"><numFmts count="2"><numFmt numFmtId="164" formatCode="dd/mm/yyyy\\ hh:mm"/><numFmt numFmtId="165" formatCode="0.00&quot; days&quot;"/></numFmts><cellStyleXfs count="1"><xf numFmtId="14"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0"/><xf numFmtId="14" applyNumberFormat="1"/><xf numFmtId="164"/><xf numFmtId="165"/></cellXfs></styleSheet>`,
    'xl/sharedStrings.xml': `<sst xmlns="${ns}" count="${shared.length}">${shared
      .map((text) => `<si><t xml:space="preserve">${text}</t></si>`)
      .join('')}</sst>`,
  };
  sheets.forEach((sheet, index) => {
    files[`xl/worksheets/sheet${index + 1}.xml`] =
      `<?xml version="1.0"?><worksheet xmlns="${ns}">${sheet.xml}</worksheet>`;
  });
  return zip(files);
}

const sheetData = (rows: string) => `<sheetData>${rows}</sheetData>`;

describe('inflateRaw', () => {
  const sample = encoder.encode(
    Array.from({ length: 4000 }, (_, i) => `row ${i % 97} ${'x'.repeat(i % 13)} ü€😀`).join('\n'),
  );

  it('decodes stored, fixed and dynamic Huffman blocks produced by zlib', () => {
    for (const options of [
      { level: 0 },
      { level: 1 },
      { level: 9 },
      { strategy: constants.Z_FIXED },
      { strategy: constants.Z_HUFFMAN_ONLY },
      { strategy: constants.Z_RLE },
    ]) {
      const packed = new Uint8Array(deflateRawSync(sample, options));
      expect(inflateRaw(packed, { expectedSize: sample.length })).toEqual(sample);
    }
    expect(inflateRaw(new Uint8Array(deflateRawSync(new Uint8Array(0))))).toEqual(
      new Uint8Array(0),
    );
    const random = Uint8Array.from({ length: 70_000 }, (_, i) => (i * 2_654_435_761) >>> 24);
    expect(inflateRaw(new Uint8Array(deflateRawSync(random)))).toEqual(random);
  });

  it('rejects corrupt streams and enforces the size cap', () => {
    const packed = new Uint8Array(deflateRawSync(sample));
    expect(() => inflateRaw(packed.subarray(0, packed.length >> 1))).toThrow(ZipFormatError);
    expect(() => inflateRaw(Uint8Array.of(0xff, 0xff, 0xff))).toThrow(/Invalid|code/u);
    expect(() => inflateRaw(packed, { maxSize: 100 })).toThrow(
      expect.objectContaining({ code: 'too-large' }),
    );
    expect(() => inflateRaw(packed, { expectedSize: sample.length + 1 })).toThrow(
      /size does not match/u,
    );
  });

  it('reads deflated ZIP entries and verifies their checksum', () => {
    const archive = zip({ 'a.txt': 'hello', 'b/c.txt': sample });
    const entries = readZip(archive);
    expect([...entries.keys()]).toEqual(['a.txt', 'b/c.txt']);
    expect(new TextDecoder().decode(entries.get('a.txt')!.read())).toBe('hello');
    expect(entries.get('b/c.txt')!.read()).toEqual(sample);
    const broken = readZip(zip({ 'a.txt': 'hello' }, { corruptCrc: true }));
    expect(() => broken.get('a.txt')!.read()).toThrow(/Checksum mismatch/u);
  });
});

describe('parseXlsxImport', () => {
  const quarterly = workbook(
    [
      { name: 'Summary', xml: sheetData('<row r="1"><c r="A1" t="inlineStr"><is><t>Only sheet</t></is></c></row>') },
      { name: 'Lookup', state: 'hidden', xml: sheetData('<row r="1"><c r="A1"><v>1</v></c></row>') },
      {
        name: 'Q2',
        xml:
          sheetData(
            [
              '<row r="1"><c r="A1" t="s"><v>0</v></c></row>',
              '<row r="3"><c r="A3" t="s"><v>1</v></c><c r="B3" t="s"><v>2</v></c><c r="C3" t="s"><v>3</v></c><c r="D3" t="s"><v>4</v></c></row>',
              '<row r="4"><c r="A4" t="s"><v>5</v></c><c r="B4" s="1"><v>45383</v></c><c r="C4"><v>1200.5</v></c><c r="D4"><f>C4*2</f><v>999</v></c></row>',
              '<row r="5"><c r="A5" t="s"><v>6</v></c><c r="B5" s="2"><v>45444.5</v></c><c r="C5"><v>80</v></c><c r="D5"><f t="shared" ref="D5:D6" si="0">C5+$C$4</f><v>1280.5</v></c></row>',
              '<row r="6"><c r="A6" t="b"><v>1</v></c><c r="B6"/><c r="C6" s="3"><v>3</v></c><c r="D6"><f t="shared" si="0"/><v>1203.5</v></c></row>',
              '<row r="7"/><row r="8"><c r="A8" s="1"/></row>',
            ].join(''),
          ) + '<mergeCells count="2"><mergeCell ref="A1:D1"/><mergeCell ref="C5:D5"/></mergeCells>',
      },
    ],
    { shared: ['Quarterly report', 'Region', 'Day', 'Amount', 'Double', 'North', 'South'] },
  );

  it('lists every sheet in workbook order and marks hidden sheets', () => {
    expect(listXlsxSheets(quarterly)).toEqual([
      { name: 'Summary', index: 0, hidden: false, state: 'visible' },
      { name: 'Lookup', index: 1, hidden: true, state: 'hidden' },
      { name: 'Q2', index: 2, hidden: false, state: 'visible' },
    ]);
    expect(parseXlsxImport(quarterly).sheet.name).toBe('Summary');
    expect(parseXlsxImport(quarterly, { sheet: 1 }).rows).toEqual([]);
    expect(parseXlsxImport(quarterly, { sheet: 'Lookup', hasHeader: false }).rows).toEqual([[1]]);
    expect(() => parseXlsxImport(quarterly, { sheet: 'Q9' })).toThrow(
      expect.objectContaining({ code: 'sheet-not-found' }),
    );
  });

  it('reads a header row below a title block, native types and cached formula values', () => {
    const table = parseXlsxImport(quarterly, { sheet: 'Q2', headerRow: 3 });
    expect(table.headers).toEqual(['Region', 'Day', 'Amount', 'Double']);
    expect(table.sourceLines).toEqual([4, 5, 6]);
    expect(table.rows).toEqual([
      ['North', new Date(Date.UTC(2024, 3, 1)), 1200.5, 999],
      ['South', new Date(Date.UTC(2024, 5, 1, 12)), 80, 1280.5],
      [true, null, 3, 1203.5],
    ]);
  });

  it('never evaluates formulas: cachedValue returns the saved value, formulaText the formula', () => {
    // The cached 999 is deliberately not C4*2; an evaluator would return 2401.
    const cached = parseXlsxImport(quarterly, { sheet: 'Q2', headerRow: 3 });
    expect(cached.rows[0]?.[3]).toBe(999);
    const text = parseXlsxImport(quarterly, {
      sheet: 'Q2',
      headerRow: 3,
      readFormulas: 'formulaText',
    });
    expect(text.rows.map((row) => row[3])).toEqual(['=C4*2', '=C5+$C$4', '=C6+$C$4']);
  });

  it('gives merged values to the top-left cell unless fillMerged is set', () => {
    const plain = parseXlsxImport(quarterly, { sheet: 'Q2', range: 'A1:D6', hasHeader: false });
    expect(plain.rows[0]).toEqual(['Quarterly report', null, null, null]);
    expect(plain.rows[4]).toEqual(['South', new Date(Date.UTC(2024, 5, 1, 12)), 80, 1280.5]);
    expect(plain.merges).toContainEqual({ firstRow: 0, lastRow: 0, firstColumn: 0, lastColumn: 3 });
    const filled = parseXlsxImport(quarterly, {
      sheet: 'Q2',
      range: 'A1:D6',
      hasHeader: false,
      fillMerged: true,
    });
    expect(filled.rows[0]).toEqual(Array(4).fill('Quarterly report'));
    expect(filled.rows[4]?.[3]).toBe(80);
  });

  it('applies a range, ignores empty trailing rows and names blank headers', () => {
    const table = parseXlsxImport(quarterly, { sheet: 'Q2', range: 'B3:C8' });
    expect(table.headers).toEqual(['Day', 'Amount']);
    expect(table.rows).toHaveLength(3);
    expect(table.origin).toEqual({ row: 4, column: 1 });
    const open = parseXlsxImport(quarterly, { sheet: 'Q2', range: 'C4' });
    expect(open.headers).toEqual(['1200.5', '999']);
    expect(open.rows).toHaveLength(2);
    const synthetic = parseXlsxImport(quarterly, { sheet: 'Q2', headerRow: 0, range: 'A3:B3' });
    expect(synthetic.headers).toEqual(['Column A', 'Column B']);
    expect(() => parseXlsxImport(quarterly, { range: 'nope' })).toThrow(XlsxImportError);
  });

  it('converts date serials with the workbook date system', () => {
    const sheet = sheetData('<row r="1"><c r="A1" t="inlineStr"><is><t>When</t></is></c></row><row r="2"><c r="A2" s="1"><v>0</v></c></row>');
    expect(parseXlsxImport(workbook([{ name: 'S', xml: sheet }], { date1904: true })).rows[0]).toEqual([
      new Date(Date.UTC(1904, 0, 1)),
    ]);
    expect(parseXlsxImport(workbook([{ name: 'S', xml: sheet }])).rows[0]).toEqual([
      new Date(Date.UTC(1899, 11, 31)),
    ]);
    expect(xlsxSerialToDate(59, '1900')).toEqual(new Date(Date.UTC(1900, 1, 28)));
    expect(xlsxSerialToDate(61, '1900')).toEqual(new Date(Date.UTC(1900, 2, 1)));
    expect(xlsxSerialToDate(45383.25, '1900')).toEqual(new Date(Date.UTC(2024, 3, 1, 6)));
    expect(isDateFormat('yyyy-mm-dd')).toBe(true);
    expect(isDateFormat('[h]:mm:ss')).toBe(true);
    expect(isDateFormat('[Red]0.00')).toBe(false);
    expect(isDateFormat('0.00" days"')).toBe(false);
    expect(isDateFormat('General')).toBe(false);
  });

  it('reads rich text without phonetic runs, errors, ISO dates and prefixed XML', () => {
    const xml = sheetData(
      '<row r="1"><c r="A1" t="inlineStr"><is><r><t>Ja</t></r><r><t>pan &amp; co</t></r><rPh sb="0" eb="1"><t>ニ</t></rPh></is></c><c r="B1" t="e"><v>#DIV/0!</v></c><c r="C1" t="d"><v>2024-02-29T00:00:00Z</v></c><c r="D1" t="str"><f>"a"&amp;"b"</f><v>ab</v></c></row>',
    );
    const table = parseXlsxImport(workbook([{ name: 'S', xml }], { prefix: 'x' }), {
      hasHeader: false,
    });
    expect(table.rows[0]).toEqual(['Japan & co', '#DIV/0!', new Date(Date.UTC(2024, 1, 29)), 'ab']);
  });

  it('fails clearly for password-protected, legacy, corrupt and non-workbook files', () => {
    const cfb = new Uint8Array(512);
    cfb.set([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
    const legacy = cfb.slice();
    [...'EncryptionInfo'].forEach((character, index) => {
      cfb[100 + index * 2] = character.charCodeAt(0);
    });
    expect(() => parseXlsxImport(cfb)).toThrow(/password-protected/u);
    expect(() => parseXlsxImport(cfb)).toThrow(expect.objectContaining({ code: 'encrypted' }));
    expect(() => parseXlsxImport(legacy)).toThrow(expect.objectContaining({ code: 'unsupported' }));
    expect(() => parseXlsxImport(encoder.encode('id,name\n1,a'))).toThrow(/not an XLSX workbook/u);
    expect(() => parseXlsxImport(encoder.encode('id,name\n1,a'))).toThrow(
      expect.objectContaining({ code: 'corrupt' }),
    );
    expect(() => parseXlsxImport(quarterly.subarray(0, quarterly.length - 40))).toThrow(XlsxImportError);
    const flipped = quarterly.slice();
    flipped[200] = (flipped[200] ?? 0) ^ 0xff;
    expect(() => parseXlsxImport(flipped, { sheet: 'Q2' })).toThrow(
      expect.objectContaining({ code: 'corrupt' }),
    );
    expect(() => parseXlsxImport(zip({ 'readme.txt': 'hi' }))).toThrow(/no workbook part/u);
    expect(() => parseXlsxImport('text')).toThrow(expect.objectContaining({ code: 'invalid-option' }));
    expect(() => parseXlsxImport(quarterly, { maxBytes: 10 })).toThrow(
      expect.objectContaining({ code: 'too-large' }),
    );
  });

  it('round-trips an XLSX export (F08) with native types', () => {
    const rows = [
      { id: 'a', name: 'Ada', amount: 12.5, active: true, when: new Date(Date.UTC(2024, 0, 2, 3, 4, 5)) },
      { id: 'b', name: '=cmd', amount: -3, active: false, when: new Date(Date.UTC(1999, 11, 31)) },
    ];
    for (const dateSystem of ['1900', '1904'] as const) {
      const grid = createGrid({
        rows,
        getRowId: ({ id }) => id,
        columns: [
          { id: 'name', field: 'name', header: 'Name' },
          { id: 'amount', field: 'amount', header: 'Amount' },
          { id: 'active', field: 'active', header: 'Active' },
          { id: 'when', field: 'when', header: 'When' },
        ],
      });
      const file = grid.exportData({ format: 'xlsx', download: false, xlsx: { dateSystem } });
      const table = parseXlsxImport(file.bytes);
      expect(table.dateSystem).toBe(dateSystem);
      expect(table.headers).toEqual(['Name', 'Amount', 'Active', 'When']);
      expect(table.rows).toEqual([
        ['Ada', 12.5, true, rows[0]!.when],
        ['=cmd', -3, false, rows[1]!.when],
      ]);
      grid.dispose();
    }
  });

  it('flows through the parser registry and validation', async () => {
    const result = await validateImport(
      [
        { id: 'region', header: 'Region', required: true },
        { id: 'day', header: 'Day', importType: 'date' },
        { id: 'amount', header: 'Amount', importType: 'number', min: 100 },
      ],
      { file: quarterly, fileName: 'q2.xlsx', sheet: 'Q2', headerRow: 3, onInvalid: 'skip' },
    );
    expect(result.importedRows).toEqual([
      { region: 'North', day: new Date(Date.UTC(2024, 3, 1)), amount: 1200.5 },
    ]);
    expect(result.getImportReport().errors.map(({ line, column }) => [line, column])).toEqual([
      [5, 'amount'],
      [6, 'amount'],
    ]);
  });
});
