import { registerExporter, type ExportTable } from './exportdata.js';
import { formatSheet, formatStyles, getSheetName, getXmlText } from './exportxlsx-sheet.js';
import { getOutlineRows } from './exportxlsx-outline.js';

/** Data rows below the header in one sheet. */
const MAX_ROWS = 1_048_575;

export interface WarDataViewXlsxOptions {
  sheetName?: string;
  freezeHeader?: boolean;
  autoWidth?: boolean;
  escapeFormulas?: boolean;
  outlineGroups?: boolean;
}

const encoder = new TextEncoder();
const CRC = (() => {
  const table: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table.push(c >>> 0);
  }
  return table;
})();
const crc32 = (data: Uint8Array): number => {
  let c = 0xffffffff;
  for (const byte of data) c = CRC[(c ^ byte) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

/** Minimal ZIP writer using stored (uncompressed) entries. */
export function zipStored(files: Record<string, string>): Uint8Array {
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  const u16 = (v: number): number[] => [v & 255, (v >>> 8) & 255];
  const u32 = (v: number): number[] => [
    v & 255,
    (v >>> 8) & 255,
    (v >>> 16) & 255,
    (v >>> 24) & 255,
  ];
  const { size, offset: endOffset } = computeSize(files, u32, u16, parts, central, offset);
  offset = endOffset;
  const end = new Uint8Array([
    ...u32(0x06054b50),
    ...u16(0),
    ...u16(0),
    ...u16(central.length),
    ...u16(central.length),
    ...u32(size),
    ...u32(offset),
    ...u16(0),
  ]);
  const all = [...parts, ...central, end];
  const out = new Uint8Array(all.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of all) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

/** Computes size for zipStored. */
function computeSize(files: Record<string, string>, u32: (v: number) => number[], u16: (v: number) => number[], parts: Uint8Array<ArrayBufferLike>[], central: Uint8Array<ArrayBufferLike>[], offset: number) {
  for (const [name, text] of Object.entries(files)) {
    const nameBytes = encoder.encode(name);
    const data = encoder.encode(text);
    const crc = crc32(data);
    const local = new Uint8Array([
      ...u32(0x04034b50),
      ...u16(20),
      ...u16(0),
      ...u16(0),
      ...u16(0),
      ...u16(0x21),
      ...u32(crc),
      ...u32(data.length),
      ...u32(data.length),
      ...u16(nameBytes.length),
      ...u16(0),
      ...nameBytes,
    ]);
    parts.push(local, data);
    central.push(
      new Uint8Array([
        ...u32(0x02014b50),
        ...u16(20),
        ...u16(20),
        ...u16(0),
        ...u16(0),
        ...u16(0),
        ...u16(0x21),
        ...u32(crc),
        ...u32(data.length),
        ...u32(data.length),
        ...u16(nameBytes.length),
        ...u16(0),
        ...u16(0),
        ...u16(0),
        ...u16(0),
        ...u32(0),
        ...u32(offset),
        ...nameBytes,
      ])
    );
    offset += local.length + data.length;
  }
  const size = central.reduce((sum, entry) => sum + entry.length, 0);
  return { size, offset };
}

/** Builds the worksheet and package for a table. */
export function createXlsx(table: ExportTable, warnings: string[] = []): Uint8Array {
  const options = table.options.xlsxOptions ?? {};
  const { formats, sheet } = computeFormats(table, warnings);
  const styles = formatStyles(formats);
  const name = getXmlText(getSheetName(options.sheetName));
  return zipStored({
    '[Content_Types].xml': `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    '_rels/.rels': `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${name}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': styles,
    'xl/worksheets/sheet1.xml': sheet,
  });
}

export const buildXlsx = createXlsx;

registerExporter('xlsx', (table) => {
  const warnings: string[] = [];
  const bytes = createXlsx(table, warnings);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return {
    content: btoa(binary),
    bytes,
    mimeType:
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    extension: 'xlsx',
    warnings,
  };
});

/** Computes formats for createXlsx. */
function computeFormats(table: ExportTable, warnings: string[]) {
  const options = table.options.xlsxOptions ?? {};
  const formats = [
    ...new Set(table.columns.map((c) => c.excelFormat).filter(Boolean)),
  ] as string[];
  const rows = getOutlineRows(table, options.outlineGroups ? table.groupBy : undefined);
  if (rows.length > MAX_ROWS) {
    warnings.push(`a sheet holds ${MAX_ROWS} rows; ${rows.length - MAX_ROWS} rows were left out`);
    rows.length = MAX_ROWS;
  }
  const sheet = formatSheet(table, rows, formats, warnings);
  return { formats, sheet };
}
