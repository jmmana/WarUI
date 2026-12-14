/**
 * Pure helpers of the export and import features of war-tree-grid (A10): CSV,
 * a dependency-free OOXML writer, JSON shaping and the import parsers.
 */

export interface TreeCsvFormat {
  delimiter?: string;
  quoteChar?: string;
  lineEnding?: 'lf' | 'crlf' | '\n' | '\r\n';
  includeBom?: boolean;
  quoteAll?: boolean;
}

/** Text of any value without the [object Object] trap. */
export const treeText = (v: unknown): string =>
  v === null || v === undefined
    ? ''
    : typeof v === 'object'
      ? JSON.stringify(v)
      : (v as number).toString();

export const treeEol = (f: TreeCsvFormat): string =>
  f.lineEnding === 'crlf' || f.lineEnding === '\r\n' ? '\r\n' : '\n';

/** Returns a message when the CSV format is unusable. */
export function treeCsvFormatError(f: TreeCsvFormat): string | undefined {
  const d = f.delimiter ?? ',';
  const q = f.quoteChar ?? '"';
  if ([...d].length !== 1) return 'delimiter must be exactly one character';
  if ([...q].length !== 1) return 'quoteChar must be exactly one character';
  if (d === q) return 'delimiter and quoteChar must differ';
  if (d === '\n' || d === '\r') return 'delimiter cannot be a line break';
  return undefined;
}

/**
 * Serializes a matrix to CSV. Self-contained on purpose: the export worker
 * is built from this function's source, so it must not use module scope.
 */
export function treeCsvSerialize(
  matrix: readonly (readonly unknown[])[],
  format: TreeCsvFormat,
): string {
  const d = format.delimiter ?? ',';
  const q = format.quoteChar ?? '"';
  const eol =
    format.lineEnding === 'crlf' || format.lineEnding === '\r\n'
      ? '\r\n'
      : '\n';
  const all = !!format.quoteAll;
  const field = (v: unknown): string => {
    if (v === null || v === undefined) return all ? q + q : '';
    const s = typeof v === 'string' ? v : treeText(v);
    const needs =
      all ||
      s.includes(d) ||
      s.includes(q) ||
      s.includes('\n') ||
      s.includes('\r');
    return needs ? q + s.split(q).join(q + q) + q : s;
  };
  const out: string[] = [];
  for (const row of matrix) out.push(row.map(field).join(d));
  return (format.includeBom ? '\uFEFF' : '') + out.join(eol);
}

/** Parses RFC 4180 text into rows of fields. */
export function treeCsvParse(
  text: string,
  delimiter = ',',
  quote = '"',
): string[][] {
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = '';
  let inQ = false;
  let any = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i]!;
    if (inQ) {
      if (c === quote) {
        if (src[i + 1] === quote) {
          cur += quote;
          i++;
        } else inQ = false;
      } else cur += c;
      continue;
    }
    if (c === quote) {
      inQ = true;
      any = true;
    } else if (c === delimiter) {
      row.push(cur);
      cur = '';
      any = true;
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++;
      if (any || cur !== '' || row.length) {
        row.push(cur);
        rows.push(row);
      }
      row = [];
      cur = '';
      any = false;
    } else {
      cur += c;
      any = true;
    }
  }
  if (any || cur !== '' || row.length) {
    row.push(cur);
    rows.push(row);
  }
  return rows;
}

export function treeDetectDelimiter(text: string): string {
  const head = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .slice(0, 5);
  let best = ',';
  let top = -1;
  for (const d of [',', ';', '\t', '|']) {
    const counts = head
      .filter((l) => l)
      .map((l) => treeCsvParse(l, d)[0]?.length ?? 0);
    if (!counts.length || counts[0]! < 2) continue;
    const score = counts[0]! * (counts.every((n) => n === counts[0]) ? 100 : 1);
    if (score > top) {
      top = score;
      best = d;
    }
  }
  return best;
}

const TRIGGERS = ['=', '+', '-', '@', '\t', '\r', '＝', '＋', '－', '＠'];
/** True for strings a spreadsheet could read as a formula. */
export function treeLooksLikeFormula(s: string): boolean {
  const t = s.replace(/^[ \u00A0]+/, '');
  return !!t && TRIGGERS.includes(t[0]!);
}

// ------------------------------------------------------------------- zip

let crcTable: Uint32Array | undefined;
function crc32(data: Uint8Array): number {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++)
    crc = crcTable[(crc ^ data[i]!) & 0xff]! ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/** A stored (uncompressed) zip archive. */
export function treeZip(files: Record<string, string>): Uint8Array {
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  const u16 = (v: number) => [v & 255, (v >>> 8) & 255];
  const u32 = (v: number) => [
    v & 255,
    (v >>> 8) & 255,
    (v >>> 16) & 255,
    (v >>> 24) & 255,
  ];
  for (const [name, text] of Object.entries(files)) {
    const nameBytes = enc.encode(name);
    const data = enc.encode(text);
    const crc = crc32(data);
    const local = Uint8Array.from([
      ...u32(0x04034b50),
      ...u16(20),
      ...u16(0x0800),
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
    chunks.push(local, data);
    central.push(
      Uint8Array.from([
        ...u32(0x02014b50),
        ...u16(20),
        ...u16(20),
        ...u16(0x0800),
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
      ]),
    );
    offset += local.length + data.length;
  }
  const cdSize = central.reduce((n, c) => n + c.length, 0);
  const end = Uint8Array.from([
    ...u32(0x06054b50),
    ...u16(0),
    ...u16(0),
    ...u16(central.length),
    ...u16(central.length),
    ...u32(cdSize),
    ...u32(offset),
    ...u16(0),
  ]);
  const all = [...chunks, ...central, end];
  const out = new Uint8Array(all.reduce((n, c) => n + c.length, 0));
  let p = 0;
  for (const c of all) {
    out.set(c, p);
    p += c.length;
  }
  return out;
}

// ------------------------------------------------------------------ xlsx

export interface TreeXlsxStyle {
  bold?: boolean;
  italic?: boolean;
  fontColor?: string;
  fill?: string;
  numFmt?: string;
  indent?: number;
  align?: 'left' | 'center' | 'right';
  wrap?: boolean;
}
export interface TreeXlsxCell {
  v: unknown;
  /** 'n' number, 's' string, 'b' boolean, 'd' date, 'f' formula. */
  t?: 'n' | 's' | 'b' | 'd' | 'f';
  style?: TreeXlsxStyle;
  /** Cached result for a formula cell. */
  cached?: unknown;
}
export interface TreeXlsxRow {
  cells: TreeXlsxCell[];
  outline?: number;
  hidden?: boolean;
  collapsed?: boolean;
  style?: TreeXlsxStyle;
}
export interface TreeXlsxSheet {
  name: string;
  rows: TreeXlsxRow[];
  widths?: number[];
  freezeHeader?: boolean;
  summaryBelow?: boolean;
  outline?: boolean;
}

export const XLSX_MAX_ROWS = 1048576;
export const XLSX_MAX_CELL = 32767;

const esc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const stripCtl = (s: string) =>
  s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');

export function treeSheetName(name: string): {
  name: string;
  changed: boolean;
} {
  let n = name.replace(/[\\/?*[\]:]/g, '_').replace(/^'+|'+$/g, '');
  if (!n) n = 'Sheet1';
  if (n.length > 31) n = n.slice(0, 31);
  return { name: n, changed: n !== name };
}

export function treeColLetter(i: number): string {
  let s = '';
  for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26))
    s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
}

const FMT_OK = /^[#0?.,%$€£¥\s"'()\\/:\-+_*@\w;]*$/;
export const treeValidNumFmt = (code: string): boolean =>
  code === 'General' ||
  (FMT_OK.test(code.replace(/\[[^\]]*\]/g, '')) && code.length < 255);

export function treeExcelSerial(d: Date): number | undefined {
  const ms = d.getTime();
  if (Number.isNaN(ms)) return undefined;
  const serial = ms / 86400000 + 25569;
  return serial < 61 ? undefined : serial;
}

/** Builds the .xlsx package bytes and reports what it had to adjust. */
export function treeBuildXlsx(sheet: TreeXlsxSheet): {
  bytes: Uint8Array;
  warnings: string[];
  styleCount: number;
} {
  const warnings: string[] = [];
  const fmts = new Map<string, number>();
  const xfs: string[] = [
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>',
  ];
  const xfKey = new Map<string, number>([['{}', 0]]);
  const fonts = ['<font><sz val="11"/><name val="Calibri"/></font>'];
  const fontKey = new Map<string, number>([['{}', 0]]);
  const fills = [
    '<fill><patternFill patternType="none"/></fill>',
    '<fill><patternFill patternType="gray125"/></fill>',
  ];
  const fillKey = new Map<string, number>();
  const styleId = (s?: TreeXlsxStyle): number => {
    if (!s) return 0;
    const clean: TreeXlsxStyle = {};
    for (const k of Object.keys(s).sort() as (keyof TreeXlsxStyle)[])
      if (s[k] !== undefined) (clean as Record<string, unknown>)[k] = s[k];
    const key = JSON.stringify(clean);
    const hit = xfKey.get(key);
    if (hit !== undefined) return hit;
    let numFmtId = 0;
    if (clean.numFmt) {
      if (!treeValidNumFmt(clean.numFmt)) {
        warnings.push(`invalid number format "${clean.numFmt}", using General`);
      } else if (clean.numFmt !== 'General') {
        if (!fmts.has(clean.numFmt)) fmts.set(clean.numFmt, 164 + fmts.size);
        numFmtId = fmts.get(clean.numFmt)!;
      }
    }
    const fk = JSON.stringify([clean.bold, clean.italic, clean.fontColor]);
    let fontId = fontKey.get(fk);
    if (fontId === undefined) {
      fontId = fonts.length;
      fontKey.set(fk, fontId);
      fonts.push(
        `<font>${clean.bold ? '<b/>' : ''}${clean.italic ? '<i/>' : ''}<sz val="11"/>${
          clean.fontColor ? `<color rgb="${esc(clean.fontColor)}"/>` : ''
        }<name val="Calibri"/></font>`,
      );
    }
    let fillId = 0;
    if (clean.fill) {
      let f = fillKey.get(clean.fill);
      if (f === undefined) {
        f = fills.length;
        fillKey.set(clean.fill, f);
        fills.push(
          `<fill><patternFill patternType="solid"><fgColor rgb="${esc(clean.fill)}"/></patternFill></fill>`,
        );
      }
      fillId = f;
    }
    const align =
      clean.indent || clean.align || clean.wrap
        ? `<alignment${clean.align ? ` horizontal="${clean.align}"` : clean.indent ? ' horizontal="left"' : ''}${
            clean.indent ? ` indent="${clean.indent}"` : ''
          }${clean.wrap ? ' wrapText="1"' : ''}/>`
        : '';
    const id = xfs.length;
    xfs.push(
      `<xf numFmtId="${numFmtId}" fontId="${fontId}" fillId="${fillId}" borderId="0"${numFmtId ? ' applyNumberFormat="1"' : ''}${
        fontId ? ' applyFont="1"' : ''
      }${fillId ? ' applyFill="1"' : ''}${align ? ' applyAlignment="1">' + align + '</xf>' : '/>'}`,
    );
    xfKey.set(key, id);
    return id;
  };
  const merge = (a?: TreeXlsxStyle, b?: TreeXlsxStyle) =>
    a && b ? { ...a, ...b } : (b ?? a);

  const rowsXml: string[] = [];
  let maxOutline = 0;
  sheet.rows.forEach((r, ri) => {
    const cells: string[] = [];
    r.cells.forEach((c, ci) => {
      const ref = treeColLetter(ci) + String(ri + 1);
      const s = styleId(merge(r.style, c.style));
      const sAttr = s ? ` s="${s}"` : '';
      const v = c.v;
      if (c.t === 'f') {
        const cached =
          typeof c.cached === 'number' && Number.isFinite(c.cached)
            ? `<v>${c.cached}</v>`
            : '';
        cells.push(
          `<c r="${ref}"${sAttr}><f>${esc(treeText(v))}</f>${cached}</c>`,
        );
        return;
      }
      if (v === null || v === undefined || v === '') {
        if (s) cells.push(`<c r="${ref}"${sAttr}/>`);
        return;
      }
      if (c.t === 'n' || (c.t === undefined && typeof v === 'number')) {
        if (typeof v === 'number' && Number.isFinite(v))
          cells.push(`<c r="${ref}"${sAttr}><v>${v}</v></c>`);
        else if (s) cells.push(`<c r="${ref}"${sAttr}/>`);
        return;
      }
      if (c.t === 'b' || typeof v === 'boolean') {
        cells.push(`<c r="${ref}"${sAttr} t="b"><v>${v ? 1 : 0}</v></c>`);
        return;
      }
      if (c.t === 'd' && v instanceof Date) {
        const serial = treeExcelSerial(v);
        if (serial === undefined) {
          const iso = Number.isNaN(v.getTime()) ? '' : v.toISOString();
          if (iso)
            cells.push(
              `<c r="${ref}"${sAttr} t="inlineStr"><is><t>${esc(iso)}</t></is></c>`,
            );
          else if (s) cells.push(`<c r="${ref}"${sAttr}/>`);
        } else cells.push(`<c r="${ref}"${sAttr}><v>${serial}</v></c>`);
        return;
      }
      let text = stripCtl(treeText(v));
      if (text.length > XLSX_MAX_CELL) {
        warnings.push(`cell ${ref} truncated to ${XLSX_MAX_CELL} characters`);
        text = text.slice(0, XLSX_MAX_CELL);
      }
      cells.push(
        `<c r="${ref}"${sAttr} t="inlineStr"><is><t xml:space="preserve">${esc(text)}</t></is></c>`,
      );
    });
    const ol = sheet.outline ? Math.min(7, r.outline ?? 0) : 0;
    maxOutline = Math.max(maxOutline, ol);
    rowsXml.push(
      `<row r="${ri + 1}"${ol ? ` outlineLevel="${ol}"` : ''}${r.hidden ? ' hidden="1"' : ''}${
        r.collapsed ? ' collapsed="1"' : ''
      }>${cells.join('')}</row>`,
    );
  });
  const cols = sheet.widths?.length
    ? `<cols>${sheet.widths
        .map(
          (w, i) =>
            `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`,
        )
        .join('')}</cols>`
    : '';
  const pane = sheet.freezeHeader
    ? '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
    : '<sheetViews><sheetView workbookViewId="0"/></sheetViews>';
  const props = `<sheetPr><outlinePr summaryBelow="${sheet.summaryBelow === false ? 0 : 1}" summaryRight="1"/></sheetPr>`;
  const fmtDecl = fmts.size
    ? `<numFmts count="${fmts.size}">${[...fmts]
        .map(
          ([code, id]) =>
            `<numFmt numFmtId="${id}" formatCode="${esc(code)}"/>`,
        )
        .join('')}</numFmts>`
    : '';
  const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const sheetXml = `${head}<worksheet xmlns="${ns}">${props}${
    maxOutline
      ? `<sheetFormatPr defaultRowHeight="15" outlineLevelRow="${maxOutline}"/>`
      : ''
  }${pane}${cols}<sheetData>${rowsXml.join('')}</sheetData></worksheet>`;
  const styles = `${head}<styleSheet xmlns="${ns}">${fmtDecl}<fonts count="${fonts.length}">${fonts.join('')}</fonts><fills count="${fills.length}">${fills.join('')}</fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xfs.length}">${xfs.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  const rel =
    'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const files: Record<string, string> = {
    '[Content_Types].xml': `${head}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    '_rels/.rels': `${head}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `${head}<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets><sheet name="${esc(sheet.name)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${head}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${rel}/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': styles,
    'xl/worksheets/sheet1.xml': sheetXml,
  };
  return { bytes: treeZip(files), warnings, styleCount: xfs.length };
}

/** Reads one stored file back out of a package made by treeZip (tests, tools). */
export function treeUnzip(bytes: Uint8Array): Record<string, string> {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const dec = new TextDecoder();
  const out: Record<string, string> = {};
  let p = 0;
  while (p + 30 <= bytes.length && dv.getUint32(p, true) === 0x04034b50) {
    const size = dv.getUint32(p + 18, true);
    const nameLen = dv.getUint16(p + 26, true);
    const extra = dv.getUint16(p + 28, true);
    const name = dec.decode(bytes.subarray(p + 30, p + 30 + nameLen));
    const start = p + 30 + nameLen + extra;
    out[name] = dec.decode(bytes.subarray(start, start + size));
    p = start + size;
  }
  return out;
}

// ------------------------------------------------------------ import tools

export interface TreeImportRow {
  line: number;
  id?: string;
  parentId?: string | null;
  level?: number;
  path?: string[];
  data: Record<string, unknown>;
}

export interface TreeImportIssue {
  line: number;
  field: string;
  value: unknown;
  code: string;
  message: string;
}

/** Parses a number written with a locale's separators. */
export function treeParseLocaleNumber(
  raw: string,
  locale?: string,
): number | undefined {
  const s = raw.trim();
  if (!s) return undefined;
  let group = ',';
  let dec = '.';
  try {
    const parts = new Intl.NumberFormat(locale ?? 'en-US').formatToParts(
      12345.6,
    );
    group = parts.find((x) => x.type === 'group')?.value ?? ',';
    dec = parts.find((x) => x.type === 'decimal')?.value ?? '.';
  } catch {
    /* keep defaults */
  }
  const norm = s
    .split(group.replace(/\u00A0|\u202F/, ' '))
    .join('')
    .split(group)
    .join('')
    .replace(dec, '.');
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(norm.replace(/\s/g, '')))
    return undefined;
  return Number(norm.replace(/\s/g, ''));
}

/** Parses a date against explicit formats (YYYY, MM, DD tokens) or ISO. */
export function treeParseDate(
  raw: string,
  formats: readonly string[] = ['YYYY-MM-DD'],
): Date | undefined {
  const s = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) {
    const d = new Date(s);
    return Number.isNaN(d.getTime()) ? undefined : d;
  }
  for (const f of formats) {
    const tokens: string[] = [];
    const re = new RegExp(
      '^' +
        f
          .replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')
          .replace(/YYYY|MM|DD/g, (t) => {
            tokens.push(t);
            return t === 'YYYY' ? '(\\d{4})' : '(\\d{1,2})';
          }) +
        '$',
    );
    const m = re.exec(s);
    if (!m) continue;
    let y = 0;
    let mo = 0;
    let da = 0;
    tokens.forEach((t, i) => {
      const n = Number(m[i + 1]);
      if (t === 'YYYY') y = n;
      else if (t === 'MM') mo = n;
      else da = n;
    });
    const d = new Date(Date.UTC(y, mo - 1, da));
    if (
      d.getUTCFullYear() === y &&
      d.getUTCMonth() === mo - 1 &&
      d.getUTCDate() === da
    )
      return d;
  }
  return undefined;
}
