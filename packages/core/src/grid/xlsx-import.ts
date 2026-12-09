/**
 * GRID-A20-F21: XLSX import without dependencies. Reads the workbook with the
 * own ZIP reader and DEFLATE decoder (`zip-read.ts`) and a minimal XML
 * scanner (no DTDs, no entity expansion). Formulas are never evaluated: the
 * cached value or the formula text is returned.
 */
import type { ImportCell, ImportTable } from './import-table.js';
import { readZip, ZipFormatError, type ZipEntry } from './zip-read.js';

export type XlsxImportErrorCode =
  | 'encrypted'
  | 'corrupt'
  | 'unsupported'
  | 'too-large'
  | 'sheet-not-found'
  | 'invalid-option';

export class XlsxImportError extends Error {
  override readonly name = 'XlsxImportError';
  constructor(
    message: string,
    readonly code: XlsxImportErrorCode,
    options?: { cause?: unknown },
  ) {
    super(message, options);
  }
}

export interface XlsxSheetInfo {
  readonly name: string;
  /** Zero-based position in workbook order. */
  readonly index: number;
  readonly hidden: boolean;
  readonly state: 'visible' | 'hidden' | 'veryHidden';
}

export interface XlsxImportOptions {
  /** Sheet name or zero-based index. Default: the first visible sheet. */
  readonly sheet?: string | number;
  /** 1-based sheet row holding the headers; 0 means no header row. Default: the first row of `range`, else 1. */
  readonly headerRow?: number;
  /** `hasHeader: false` is the same as `headerRow: 0`: headers become `Column A`, `Column B`... */
  readonly hasHeader?: boolean;
  /** A1 range such as `A3:F40`, or a start cell such as `B3` (to the end of the data). */
  readonly range?: string;
  /** `cachedValue` (default) returns the value saved with the file; `formulaText` returns `=FORMULA`. */
  readonly readFormulas?: 'cachedValue' | 'formulaText';
  /** Copies a merged range's value into every cell of the range. Default false: top-left only. */
  readonly fillMerged?: boolean;
  /** Cap on the decompressed size of the parts read. Default 512 MiB. */
  readonly maxBytes?: number;
}

export interface XlsxMerge {
  readonly firstRow: number;
  readonly lastRow: number;
  readonly firstColumn: number;
  readonly lastColumn: number;
}

export interface XlsxImportTable extends ImportTable {
  readonly sheet: XlsxSheetInfo;
  readonly sheets: readonly XlsxSheetInfo[];
  readonly dateSystem: '1900' | '1904';
  /** Zero-based merged ranges of the sheet, in sheet coordinates. */
  readonly merges: readonly XlsxMerge[];
  /** 1-based sheet row and zero-based sheet column of the first imported cell. */
  readonly origin: { readonly row: number; readonly column: number };
}

// ---------------------------------------------------------------- XML

interface XmlOpen {
  readonly kind: 'open';
  readonly name: string;
  readonly attributes: Readonly<Record<string, string>>;
  readonly selfClosing: boolean;
}
type XmlToken =
  | XmlOpen
  | { readonly kind: 'close'; readonly name: string }
  | { readonly kind: 'text'; readonly text: string };

const entities: Readonly<Record<string, string>> = {
  lt: '<',
  gt: '>',
  amp: '&',
  quot: '"',
  apos: "'",
};

function decodeText(text: string): string {
  if (!text.includes('&')) return text;
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/giu, (match, body: string) => {
    if (body.startsWith('#')) {
      const code =
        body[1] === 'x' || body[1] === 'X'
          ? Number.parseInt(body.slice(2), 16)
          : Number.parseInt(body.slice(1), 10);
      return code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }
    return entities[body] ?? match;
  });
}

const localName = (name: string) => name.slice(name.indexOf(':') + 1);
const attributePattern = /([^\s=/]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/gu;

/** Tokenizes XML. Declarations, comments and DOCTYPEs are skipped, never expanded. */
function* scanXml(xml: string): Generator<XmlToken> {
  let position = 0;
  while (position < xml.length) {
    const open = xml.indexOf('<', position);
    if (open < 0) {
      yield { kind: 'text', text: decodeText(xml.slice(position)) };
      return;
    }
    if (open > position)
      yield { kind: 'text', text: decodeText(xml.slice(position, open)) };
    if (xml.startsWith('<!--', open)) {
      const close = xml.indexOf('-->', open + 4);
      if (close < 0) throw new XlsxImportError('Unterminated XML comment.', 'corrupt');
      position = close + 3;
      continue;
    }
    if (xml.startsWith('<![CDATA[', open)) {
      const close = xml.indexOf(']]>', open + 9);
      if (close < 0) throw new XlsxImportError('Unterminated CDATA section.', 'corrupt');
      yield { kind: 'text', text: xml.slice(open + 9, close) };
      position = close + 3;
      continue;
    }
    if (xml.startsWith('<?', open) || xml.startsWith('<!', open)) {
      const close = xml.indexOf('>', open);
      if (close < 0) throw new XlsxImportError('Unterminated XML declaration.', 'corrupt');
      position = close + 1;
      continue;
    }
    let close = open + 1;
    let quote = '';
    for (; close < xml.length; close++) {
      const character = xml[close];
      if (quote) {
        if (character === quote) quote = '';
      } else if (character === '"' || character === "'") quote = character;
      else if (character === '>') break;
    }
    if (close >= xml.length) throw new XlsxImportError('Unterminated XML tag.', 'corrupt');
    const body = xml.slice(open + 1, close);
    position = close + 1;
    if (body.startsWith('/')) {
      yield { kind: 'close', name: localName(body.slice(1).trim()) };
      continue;
    }
    const selfClosing = body.endsWith('/');
    const inner = selfClosing ? body.slice(0, -1) : body;
    const space = inner.search(/\s/u);
    const name = localName(space < 0 ? inner : inner.slice(0, space));
    const attributes: Record<string, string> = Object.create(null) as Record<string, string>;
    if (space >= 0) {
      for (const match of inner.slice(space).matchAll(attributePattern)) {
        const key = match[1] ?? '';
        const value = decodeText(match[2] ?? match[3] ?? '');
        attributes[key] = value;
        const local = localName(key);
        if (!(local in attributes)) attributes[local] = value;
      }
    }
    yield { kind: 'open', name, attributes, selfClosing };
  }
}

// ---------------------------------------------------------------- helpers

/** Zero-based column index of a column name (`A` is 0). */
function columnIndex(letters: string): number {
  let index = 0;
  for (const character of letters.toUpperCase())
    index = index * 26 + (character.charCodeAt(0) - 64);
  return index - 1;
}

export function xlsxColumnName(index: number): string {
  let name = '';
  for (let column = index + 1; column > 0; column = Math.floor((column - 1) / 26))
    name = String.fromCharCode(65 + ((column - 1) % 26)) + name;
  return name;
}

const cellPattern = /^\$?([A-Z]{1,3})\$?(\d{1,7})$/iu;

function parseCell(reference: string): { row: number; column: number } | undefined {
  const match = cellPattern.exec(reference.trim());
  if (!match) return undefined;
  return { column: columnIndex(match[1]!), row: Number(match[2]) };
}

function parseRange(reference: string): XlsxMerge | undefined {
  const [from, to] = reference.split(':');
  const first = parseCell(from ?? '');
  const last = to === undefined ? first : parseCell(to);
  if (!first || !last) return undefined;
  return {
    firstRow: Math.min(first.row, last.row),
    lastRow: Math.max(first.row, last.row),
    firstColumn: Math.min(first.column, last.column),
    lastColumn: Math.max(first.column, last.column),
  };
}

// Built-in number formats that display dates or times (ECMA-376 18.8.30 and
// the East Asian built-ins 27-36 and 50-58).
const builtInDateFormats = new Set([
  14, 15, 16, 17, 18, 19, 20, 21, 22, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36,
  45, 46, 47, 50, 51, 52, 53, 54, 55, 56, 57, 58,
]);

/** True when a format code shows a date or time. */
export function isDateFormat(code: string): boolean {
  const section = code.split(';')[0] ?? '';
  const stripped = section
    .replace(/"[^"]*"/gu, '')
    .replace(/\\./gu, '')
    .replace(/_./gu, '')
    .replace(/\*./gu, '')
    .replace(/\[(?:h+|m+|s+)\]/giu, 'h')
    .replace(/\[[^\]]*\]/gu, '');
  return /[ymdhs]/iu.test(stripped) && !/^general$/iu.test(stripped.trim());
}

const dayMs = 86_400_000;

/** Converts a date serial to a UTC `Date` (the 1900 system keeps the 1900-02-29 quirk). */
export function xlsxSerialToDate(serial: number, system: '1900' | '1904'): Date {
  if (system === '1904')
    return new Date(Math.round(Date.UTC(1904, 0, 1) + serial * dayMs));
  // Serials below 60 count from 1899-12-31; from 61 on, the fictitious
  // 1900-02-29 (serial 60) shifts the epoch by one day.
  const epoch = serial < 61 ? Date.UTC(1899, 11, 31) : Date.UTC(1899, 11, 30);
  return new Date(Math.round(epoch + serial * dayMs));
}

/** Shifts the relative references of a shared formula by a row/column delta. */
function shiftFormula(formula: string, rows: number, columns: number): string {
  if (!rows && !columns) return formula;
  return formula.replace(
    /("[^"]*")|(\$?)([A-Z]{1,3})(\$?)(\d+)(?![\w(!])/gu,
    (match, text: string | undefined, absColumn: string, letters: string, absRow: string, row: string, offset: number, whole: string) => {
      if (text) return match;
      const previous = whole[offset - 1] ?? '';
      if (/[\w.$]/u.test(previous) && previous !== '$') return match;
      const column = absColumn ? letters : xlsxColumnName(Math.max(0, columnIndex(letters) + columns));
      const rowNumber = absRow ? row : String(Math.max(1, Number(row) + rows));
      return `${absColumn}${column}${absRow}${rowNumber}`;
    },
  );
}

// ---------------------------------------------------------------- workbook

interface Workbook {
  readonly sheets: readonly (XlsxSheetInfo & { readonly path: string })[];
  readonly dateSystem: '1900' | '1904';
  readonly sharedStrings: readonly string[];
  readonly dateStyles: ReadonlySet<number>;
  readonly entries: ReadonlyMap<string, ZipEntry>;
  readonly decoder: TextDecoder;
}

const cfbSignature = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];

function toBytes(input: ArrayBuffer | Uint8Array | string): Uint8Array {
  if (typeof input === 'string')
    throw new XlsxImportError(
      'XLSX import needs the file bytes (ArrayBuffer or Uint8Array), not text.',
      'invalid-option',
    );
  return input instanceof Uint8Array ? input : new Uint8Array(input);
}

function containsUtf16(bytes: Uint8Array, text: string): boolean {
  const needle = new Uint8Array(text.length * 2);
  for (let index = 0; index < text.length; index++)
    needle[index * 2] = text.charCodeAt(index);
  outer: for (let index = 0; index + needle.length <= bytes.length; index++) {
    for (let offset = 0; offset < needle.length; offset++)
      if (bytes[index + offset] !== needle[offset]) continue outer;
    return true;
  }
  return false;
}

function joinPath(base: string, target: string): string {
  if (target.startsWith('/')) return target.slice(1);
  const parts = base.split('/').slice(0, -1);
  for (const part of target.split('/')) {
    if (part === '..') parts.pop();
    else if (part !== '.' && part !== '') parts.push(part);
  }
  return parts.join('/');
}

function openWorkbook(input: ArrayBuffer | Uint8Array | string, maxBytes?: number): Workbook {
  const bytes = toBytes(input);
  if (cfbSignature.every((byte, index) => bytes[index] === byte)) {
    throw containsUtf16(bytes, 'EncryptionInfo')
      ? new XlsxImportError(
          'The workbook is password-protected. Remove the password and import it again.',
          'encrypted',
        )
      : new XlsxImportError(
          'This is a legacy binary workbook (.xls). Save it as .xlsx and import it again.',
          'unsupported',
        );
  }
  let entries: ReadonlyMap<string, ZipEntry>;
  try {
    entries = readZip(bytes, { maxTotalSize: maxBytes });
  } catch (cause) {
    throw wrap(cause);
  }
  const decoder = new TextDecoder();
  const text = (path: string): string | undefined => {
    const entry = entries.get(path);
    if (!entry) return undefined;
    try {
      return decoder.decode(entry.read());
    } catch (cause) {
      throw wrap(cause);
    }
  };
  const relationships = (path: string) => {
    const slash = path.lastIndexOf('/');
    const relsPath = `${path.slice(0, slash + 1)}_rels/${path.slice(slash + 1)}.rels`;
    const map = new Map<string, { type: string; target: string }>();
    const xml = text(relsPath);
    if (!xml) return map;
    for (const token of scanXml(xml)) {
      if (token.kind === 'open' && token.name === 'Relationship') {
        const { Id, Type, Target } = token.attributes;
        if (Id && Target)
          map.set(Id, { type: Type ?? '', target: joinPath(path, Target) });
      }
    }
    return map;
  };

  const root = relationships('');
  const workbookPath =
    [...root.values()].find(({ type }) => type.endsWith('/officeDocument'))?.target ??
    'xl/workbook.xml';
  const workbookXml = text(workbookPath);
  if (!workbookXml)
    throw new XlsxImportError('The file is not an XLSX workbook (no workbook part).', 'corrupt');
  const rels = relationships(workbookPath);
  let dateSystem: '1900' | '1904' = '1900';
  const sheets: (XlsxSheetInfo & { path: string })[] = [];
  for (const token of scanXml(workbookXml)) {
    if (token.kind !== 'open') continue;
    if (token.name === 'workbookPr') {
      const flag = token.attributes.date1904;
      if (flag === '1' || flag === 'true') dateSystem = '1904';
    } else if (token.name === 'sheet') {
      const id = token.attributes['r:id'] ?? token.attributes.id ?? '';
      const target = rels.get(id)?.target;
      const state =
        token.attributes.state === 'hidden' || token.attributes.state === 'veryHidden'
          ? token.attributes.state
          : 'visible';
      sheets.push({
        name: token.attributes.name ?? `Sheet${sheets.length + 1}`,
        index: sheets.length,
        hidden: state !== 'visible',
        state,
        path: target ?? `xl/worksheets/sheet${sheets.length + 1}.xml`,
      });
    }
  }
  if (!sheets.length) throw new XlsxImportError('The workbook has no sheets.', 'corrupt');

  const partOf = (suffix: string, fallback: string) =>
    [...rels.values()].find(({ type }) => type.endsWith(suffix))?.target ?? fallback;
  const sharedStrings: string[] = [];
  const sharedXml = text(partOf('/sharedStrings', 'xl/sharedStrings.xml'));
  if (sharedXml) {
    let current: string[] | undefined;
    let inText = false;
    let phonetic = 0;
    for (const token of scanXml(sharedXml)) {
      if (token.kind === 'open') {
        if (token.name === 'si') {
          current = [];
          if (token.selfClosing) {
            sharedStrings.push('');
            current = undefined;
          }
        } else if (token.name === 'rPh') phonetic += token.selfClosing ? 0 : 1;
        else if (token.name === 't' && !token.selfClosing) inText = true;
      } else if (token.kind === 'close') {
        if (token.name === 'si' && current) {
          sharedStrings.push(current.join(''));
          current = undefined;
        } else if (token.name === 'rPh') phonetic--;
        else if (token.name === 't') inText = false;
      } else if (inText && !phonetic && current) current.push(token.text);
    }
  }

  const dateStyles = new Set<number>();
  const stylesXml = text(partOf('/styles', 'xl/styles.xml'));
  if (stylesXml) {
    const custom = new Map<number, string>();
    let inCellXfs = false;
    let xfIndex = 0;
    for (const token of scanXml(stylesXml)) {
      if (token.kind === 'open') {
        if (token.name === 'numFmt') {
          custom.set(Number(token.attributes.numFmtId), token.attributes.formatCode ?? '');
        } else if (token.name === 'cellXfs' && !token.selfClosing) inCellXfs = true;
        else if (token.name === 'xf' && inCellXfs) {
          const id = Number(token.attributes.numFmtId ?? 0);
          const code = custom.get(id);
          if (code !== undefined ? isDateFormat(code) : builtInDateFormats.has(id))
            dateStyles.add(xfIndex);
          xfIndex++;
        }
      } else if (token.kind === 'close' && token.name === 'cellXfs') inCellXfs = false;
    }
  }
  return { sheets, dateSystem, sharedStrings, dateStyles, entries, decoder };
}

function wrap(cause: unknown): XlsxImportError {
  if (cause instanceof XlsxImportError) return cause;
  if (cause instanceof ZipFormatError) {
    const message =
      cause.code === 'corrupt'
        ? `The file is corrupt or not an XLSX workbook: ${cause.message}`
        : cause.code === 'encrypted'
          ? 'The workbook is password-protected. Remove the password and import it again.'
          : cause.message;
    return new XlsxImportError(message, cause.code, { cause });
  }
  return new XlsxImportError(
    `The file is corrupt or not an XLSX workbook: ${cause instanceof Error ? cause.message : String(cause)}`,
    'corrupt',
    { cause },
  );
}

/** Lists every sheet in workbook order, hidden ones included and marked. */
export function listXlsxSheets(input: ArrayBuffer | Uint8Array): readonly XlsxSheetInfo[] {
  return openWorkbook(input).sheets.map(({ name, index, hidden, state }) => ({
    name,
    index,
    hidden,
    state,
  }));
}

// ---------------------------------------------------------------- sheet

interface SheetCell {
  value: ImportCell;
  formula?: string;
}

/** Reads one sheet into a typed table. Formulas are never evaluated. */
export function parseXlsxImport(
  input: ArrayBuffer | Uint8Array | string,
  options: XlsxImportOptions = {},
): XlsxImportTable {
  const workbook = openWorkbook(input, options.maxBytes);
  const requested = options.sheet;
  const info =
    requested === undefined
      ? (workbook.sheets.find(({ hidden }) => !hidden) ?? workbook.sheets[0])
      : typeof requested === 'number'
        ? workbook.sheets[requested]
        : workbook.sheets.find(({ name }) => name === requested);
  if (!info)
    throw new XlsxImportError(
      `Sheet ${JSON.stringify(requested)} not found. Sheets: ${workbook.sheets.map(({ name }) => name).join(', ')}.`,
      'sheet-not-found',
    );
  const range = options.range === undefined ? undefined : parseRange(options.range);
  if (options.range !== undefined && !range)
    throw new XlsxImportError(`Invalid range ${JSON.stringify(options.range)}.`, 'invalid-option');
  const openEnded = options.range !== undefined && !options.range.includes(':');
  const headerRow =
    options.hasHeader === false ? 0 : (options.headerRow ?? range?.firstRow ?? 1);
  if (!Number.isInteger(headerRow) || headerRow < 0)
    throw new XlsxImportError('headerRow must be a non-negative integer.', 'invalid-option');
  const readFormulas = options.readFormulas ?? 'cachedValue';

  const entry = workbook.entries.get(info.path);
  if (!entry)
    throw new XlsxImportError(`The sheet part of ${info.name} is missing.`, 'corrupt');
  let xml: string;
  try {
    xml = workbook.decoder.decode(entry.read());
  } catch (cause) {
    throw wrap(cause);
  }

  const cells = new Map<number, Map<number, SheetCell>>();
  const merges: XlsxMerge[] = [];
  const shared = new Map<string, { formula: string; row: number; column: number }>();
  let rowNumber = 0;
  let nextColumn = 0;
  let cell:
    | { row: number; column: number; type: string; style: number; value?: string; formula?: string; shared?: string; inline: string[] }
    | undefined;
  let capture: 'v' | 'f' | 't' | undefined;
  let phonetic = 0;
  let formulaAttributes: Readonly<Record<string, string>> | undefined;

  const finishCell = () => {
    if (!cell) return;
    const { row, column, type, style, inline } = cell;
    let formula = cell.formula;
    if (formulaAttributes?.t === 'shared' && formulaAttributes.si !== undefined) {
      const key = formulaAttributes.si;
      if (formula) shared.set(key, { formula, row, column });
      else {
        const master = shared.get(key);
        if (master)
          formula = shiftFormula(master.formula, row - master.row, column - master.column);
      }
    }
    const raw = cell.value;
    let value: ImportCell = null;
    if (type === 'inlineStr') value = inline.join('');
    else if (raw !== undefined) {
      if (type === 's') value = workbook.sharedStrings[Number(raw)] ?? '';
      else if (type === 'str' || type === 'e') value = raw;
      else if (type === 'b') value = raw === '1' || raw === 'true';
      else if (type === 'd') {
        const date = new Date(raw);
        value = Number.isFinite(date.getTime()) ? date : raw;
      } else {
        const number = Number(raw);
        value = !Number.isFinite(number)
          ? raw
          : workbook.dateStyles.has(style)
            ? xlsxSerialToDate(number, workbook.dateSystem)
            : number;
      }
    }
    if (readFormulas === 'formulaText' && formula) value = `=${formula}`;
    if (value !== null && value !== '') {
      let line = cells.get(row);
      if (!line) cells.set(row, (line = new Map<number, SheetCell>()));
      line.set(column, { value, ...(formula !== undefined && { formula }) });
    }
    cell = undefined;
    formulaAttributes = undefined;
  };

  for (const token of scanXml(xml)) {
    if (token.kind === 'open') {
      const { name, attributes } = token;
      if (name === 'row') {
        rowNumber = attributes.r ? Number(attributes.r) : rowNumber + 1;
        nextColumn = 0;
      } else if (name === 'c') {
        const position = attributes.r ? parseCell(attributes.r) : undefined;
        if (position) rowNumber = position.row;
        const column = position?.column ?? nextColumn;
        nextColumn = column + 1;
        cell = {
          row: rowNumber,
          column,
          type: attributes.t ?? 'n',
          style: Number(attributes.s ?? 0),
          inline: [],
        };
        if (token.selfClosing) finishCell();
      } else if (cell && name === 'v' && !token.selfClosing) {
        capture = 'v';
        cell.value = '';
      } else if (cell && name === 'f') {
        formulaAttributes = attributes;
        if (!token.selfClosing) {
          capture = 'f';
          cell.formula = '';
        }
      } else if (cell && name === 'rPh') {
        if (!token.selfClosing) phonetic++;
      } else if (cell && name === 't' && !token.selfClosing) capture = 't';
      else if (name === 'mergeCell' && attributes.ref) {
        const merge = parseRange(attributes.ref);
        if (merge) merges.push(merge);
      }
    } else if (token.kind === 'close') {
      if (token.name === 'c') finishCell();
      else if (token.name === 'rPh') phonetic--;
      else if (token.name === capture) capture = undefined;
    } else if (cell && capture) {
      if (capture === 'v') cell.value = (cell.value ?? '') + token.text;
      else if (capture === 'f') cell.formula = (cell.formula ?? '') + token.text;
      else if (!phonetic) cell.inline.push(token.text);
    }
  }

  // Merged ranges: the value stays in the top-left cell unless fillMerged.
  const zeroMerges = merges.map((merge) => ({
    firstRow: merge.firstRow - 1,
    lastRow: merge.lastRow - 1,
    firstColumn: merge.firstColumn,
    lastColumn: merge.lastColumn,
  }));
  if (options.fillMerged) {
    for (const merge of merges) {
      const source = cells.get(merge.firstRow)?.get(merge.firstColumn);
      if (!source) continue;
      for (let row = merge.firstRow; row <= merge.lastRow; row++) {
        let line = cells.get(row);
        if (!line) cells.set(row, (line = new Map<number, SheetCell>()));
        for (let column = merge.firstColumn; column <= merge.lastColumn; column++)
          if (row !== merge.firstRow || column !== merge.firstColumn)
            line.set(column, { ...source });
      }
    }
  }

  const usedRows = [...cells.keys()].sort((a, b) => a - b);
  const inRows = (row: number) =>
    (!range || row >= range.firstRow) && (!range || openEnded || row <= range.lastRow);
  let firstColumn = range?.firstColumn;
  let lastColumn = range && !openEnded ? range.lastColumn : undefined;
  if (firstColumn === undefined || lastColumn === undefined) {
    let min = Number.POSITIVE_INFINITY;
    let max = -1;
    for (const row of usedRows) {
      if (!inRows(row) || row < headerRow) continue;
      for (const column of cells.get(row)!.keys()) {
        if (firstColumn !== undefined && column < firstColumn) continue;
        min = Math.min(min, column);
        max = Math.max(max, column);
      }
    }
    firstColumn ??= Number.isFinite(min) ? min : 0;
    lastColumn ??= Math.max(firstColumn, max);
  }
  const width = lastColumn - firstColumn + 1;
  const valueAt = (row: number, column: number): ImportCell =>
    cells.get(row)?.get(column)?.value ?? null;

  const headers =
    headerRow > 0
      ? Array.from({ length: width }, (_, offset) => {
          const value = valueAt(headerRow, firstColumn + offset);
          const text =
            value instanceof Date ? value.toISOString() : value === null ? '' : String(value);
          return text.trim() === '' ? `Column ${xlsxColumnName(firstColumn + offset)}` : text;
        })
      : Array.from(
          { length: width },
          (_, offset) => `Column ${xlsxColumnName(firstColumn + offset)}`,
        );
  const dataStart = headerRow > 0 ? headerRow + 1 : (range?.firstRow ?? 1);
  // Empty trailing rows are ignored: the table ends at the last row with data.
  let dataEnd = dataStart - 1;
  for (const row of usedRows) {
    if (row < dataStart || !inRows(row)) continue;
    const line = cells.get(row)!;
    for (let column = firstColumn; column <= lastColumn; column++)
      if (line.has(column)) {
        dataEnd = Math.max(dataEnd, row);
        break;
      }
  }
  const rows: ImportCell[][] = [];
  const sourceLines: number[] = [];
  for (let row = dataStart; row <= dataEnd; row++) {
    rows.push(Array.from({ length: width }, (_, offset) => valueAt(row, firstColumn + offset)));
    sourceLines.push(row);
  }
  const sheet: XlsxSheetInfo = {
    name: info.name,
    index: info.index,
    hidden: info.hidden,
    state: info.state,
  };
  return {
    headers,
    rows,
    sourceLines,
    sheet,
    sheets: workbook.sheets.map(({ name, index, hidden, state }) => ({ name, index, hidden, state })),
    dateSystem: workbook.dateSystem,
    merges: zeroMerges,
    origin: { row: dataStart, column: firstColumn },
  };
}
