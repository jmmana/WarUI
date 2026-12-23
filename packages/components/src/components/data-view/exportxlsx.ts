/* eslint-disable @typescript-eslint/no-base-to-string */
import { registerExporter, type ExportTable } from './exportdata.js';

export interface WarDataViewXlsxOptions {
  sheetName?: string;
  freezeHeader?: boolean;
  autoWidth?: boolean;
}

const encoder = new TextEncoder();
const xml = (text: string): string =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');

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

const columnName = (index: number): string => {
  let name = '';
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26))
    name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  return name;
};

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
export function buildXlsx(table: ExportTable): Uint8Array {
  const options = table.options.xlsxOptions ?? {};
  const { formats, sheet } = computeFormats(table, options);
  const styles =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<numFmts count="${formats.length}">${formats.map((code, i) => `<numFmt numFmtId="${164 + i}" formatCode="${xml(code)}"/>`).join('')}</numFmts>` +
    `<fonts count="2"><font><sz val="11"/></font><font><b/><sz val="11"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders>` +
    `<cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="${2 + formats.length}"><xf/><xf fontId="1" applyFont="1"/>${formats.map((_, i) => `<xf numFmtId="${164 + i}" applyNumberFormat="1"/>`).join('')}</cellXfs></styleSheet>`;
  const name = xml((options.sheetName ?? 'Sheet1').slice(0, 31));
  return zipStored({
    '[Content_Types].xml': `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    '_rels/.rels': `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${name}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': styles,
    'xl/worksheets/sheet1.xml': sheet,
  });
}

registerExporter('xlsx', (table) => {
  const bytes = buildXlsx(table);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return {
    content: btoa(binary),
    bytes,
    mimeType:
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    extension: 'xlsx',
  };
});

/** Computes formats for buildXlsx. */
function computeFormats(table: ExportTable, options: { sheetName?: string; freezeHeader?: boolean; autoWidth?: boolean; }) {
  const formats = [
    ...new Set(table.columns.map((c) => c.excelFormat).filter(Boolean)),
  ] as string[];
  const styleOf = (index: number): number => {
    const code = table.columns[index]?.excelFormat;
    return code ? formats.indexOf(code) + 2 : 0;
  };
  const cell = (value: unknown, ref: string, style: number): string => {
    const s = style ? ` s="${style}"` : '';
    if (typeof value === 'number' && Number.isFinite(value))
      return `<c r="${ref}"${s}><v>${value}</v></c>`;
    if (typeof value === 'boolean')
      return `<c r="${ref}" t="b"${s}><v>${value ? 1 : 0}</v></c>`;
    if (value instanceof Date)
      return `<c r="${ref}" t="d"${s}><v>${value.toISOString()}</v></c>`;
    if (value === null || value === undefined) return '';
    const text = typeof value === 'object' ? JSON.stringify(value) : String(value);
    return `<c r="${ref}" t="inlineStr"${s}><is><t xml:space="preserve">${xml(text)}</t></is></c>`;
  };
  const rowXml = (cells: unknown[], r: number, header: boolean): string => `<row r="${r}">${cells
    .map((value, i) => cell(value, `${columnName(i)}${r}`, header ? 1 : styleOf(i))
    )
    .join('')}</row>`;
  const widths = table.headers.map((header, i) => Math.min(
    60,
    Math.max(
      String(header).length,
      ...table.rows.map((row) => String(row[i] ?? '').length)
    ) + 2
  )
  );
  const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    (options.freezeHeader
      ? `<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`
      : '') +
    (options.autoWidth
      ? `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>`
      : '') +
    `<sheetData>${rowXml(table.headers, 1, true)}${table.rows.map((row, i) => rowXml(row, i + 2, false)).join('')}</sheetData></worksheet>`;
  return { formats, sheet };
}
