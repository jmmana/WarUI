/**
 * GRID-A20-F40: Excel round trip. An existing workbook is edited in place: only the values of
 * edited cells change, so styles, number formats, merges, panes, comments, conditional formats
 * and validations stay byte for byte. Parts WarGrid does not model are copied unchanged and
 * listed in the report; macros are never run.
 */
import { readZip } from './zip-read.js';
import { zipStore } from './zip-store.js';

export type XlsxFeature =
  | 'formulas'
  | 'styles'
  | 'numberFormats'
  | 'merges'
  | 'frozenPanes'
  | 'comments'
  | 'conditionalFormatting'
  | 'dataValidation';

const ALL: readonly XlsxFeature[] = [
  'formulas',
  'styles',
  'numberFormats',
  'merges',
  'frozenPanes',
  'comments',
  'conditionalFormatting',
  'dataValidation',
];

export interface RoundTripReport {
  /** Features found in the workbook and kept. */
  readonly kept: readonly XlsxFeature[];
  /** Features found but dropped because they were not in the preserve list. */
  readonly dropped: readonly XlsxFeature[];
  /** Parts kept unchanged without being understood (charts, pivots, drawings, external links). */
  readonly keptUnchanged: readonly string[];
  /** Parts removed on purpose (macros when `macros` is `drop`). */
  readonly removed: readonly string[];
  /** Cells whose formula was replaced by an edit. */
  readonly formulasReplaced: readonly string[];
  readonly warnings: readonly string[];
}

export interface RoundTripOptions {
  readonly preserve?: readonly XlsxFeature[];
  readonly macros?: 'keep' | 'drop';
  readonly sheet?: number;
}

export type CellEdit = string | number | boolean | null;

const text = (bytes: Uint8Array) => new TextDecoder().decode(bytes);
const escapeXml = (value: string) =>
  value.replace(/[<>&"]/gu, (c) => `&#${c.charCodeAt(0)};`);

function load(bytes: Uint8Array): Map<string, string | Uint8Array> {
  const out = new Map<string, string | Uint8Array>();
  for (const [name, entry] of readZip(bytes)) {
    const data = entry.read();
    out.set(name, /\.(xml|rels|vml)$/u.test(name) ? text(data) : data);
  }
  return out;
}

const sheetParts = (parts: Map<string, string | Uint8Array>) =>
  [...parts.keys()]
    .filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/u.test(n))
    .sort(
      (a, b) =>
        Number(/\d+/u.exec(a.slice(13))![0]) -
        Number(/\d+/u.exec(b.slice(13))![0]),
    );

/** Which supported features the workbook uses. */
export function inspectWorkbook(bytes: Uint8Array): XlsxFeature[] {
  const parts = load(bytes);
  const sheets = sheetParts(parts)
    .map((n) => parts.get(n) as string)
    .join('\n');
  const styles = (parts.get('xl/styles.xml') as string | undefined) ?? '';
  const found: XlsxFeature[] = [];
  if (/<f[ >]/u.test(sheets)) found.push('formulas');
  if (
    /<cellXfs count="(\d+)"/u.exec(styles) &&
    Number(/<cellXfs count="(\d+)"/u.exec(styles)![1]) > 1
  )
    found.push('styles');
  if (/<numFmt /u.test(styles)) found.push('numberFormats');
  if (/<mergeCell /u.test(sheets)) found.push('merges');
  if (/<pane [^>]*state="frozen/u.test(sheets)) found.push('frozenPanes');
  if ([...parts.keys()].some((n) => /^xl\/comments\d*\.xml$/u.test(n)))
    found.push('comments');
  if (/<conditionalFormatting/u.test(sheets))
    found.push('conditionalFormatting');
  if (/<dataValidation /u.test(sheets)) found.push('dataValidation');
  return found;
}

function colNumber(ref: string): number {
  let n = 0;
  for (const ch of /^[A-Z]+/u.exec(ref)![0]) n = n * 26 + ch.charCodeAt(0) - 64;
  return n;
}

function cellXml(ref: string, style: string, value: CellEdit): string {
  const s = style ? ` s="${style}"` : '';
  if (value === null) return `<c r="${ref}"${s}/>`;
  if (typeof value === 'number') return `<c r="${ref}"${s}><v>${value}</v></c>`;
  if (typeof value === 'boolean')
    return `<c r="${ref}"${s} t="b"><v>${value ? 1 : 0}</v></c>`;
  return `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`;
}

function patchSheet(
  xml: string,
  edits: Readonly<Record<string, CellEdit>>,
  replaced: string[],
): string {
  let out = xml;
  for (const [ref, value] of Object.entries(edits)) {
    const cell = new RegExp(
      `<c r="${ref}"([^>]*?)(?:/>|>([\\s\\S]*?)</c>)`,
      'u',
    );
    const found = cell.exec(out);
    if (found) {
      const style = /\ss="(\d+)"/u.exec(found[1] ?? '')?.[1] ?? '';
      if (found[2] && /<f[ >]/u.test(found[2])) replaced.push(ref);
      out = out.replace(cell, () => cellXml(ref, style, value));
      continue;
    }
    const rowNumber = /\d+/u.exec(ref)![0];
    const row = new RegExp(
      `<row r="${rowNumber}"([^>]*?)(?:/>|>([\\s\\S]*?)</row>)`,
      'u',
    ).exec(out);
    if (row) {
      const cells = [
        ...(row[2] ?? '').matchAll(/<c r="([A-Z]+)\d+"[\s\S]*?(?:\/>|<\/c>)/gu),
      ];
      const before = cells.filter((c) => colNumber(c[1]!) < colNumber(ref));
      const inner = row[2] ?? '';
      const at = before.length
        ? inner.indexOf(before.at(-1)![0]) + before.at(-1)![0].length
        : 0;
      const next = `${inner.slice(0, at)}${cellXml(ref, '', value)}${inner.slice(at)}`;
      out = out.replace(
        row[0],
        () => `<row r="${rowNumber}"${row[1] ?? ''}>${next}</row>`,
      );
    } else {
      const rowXml = `<row r="${rowNumber}">${cellXml(ref, '', value)}</row>`;
      const rows = [...out.matchAll(/<row r="(\d+)"/gu)].filter(
        (m) => Number(m[1]) < Number(rowNumber),
      );
      if (rows.length) {
        const prev = new RegExp(
          `<row r="${rows.at(-1)![1]}"[^>]*?(?:/>|>[\\s\\S]*?</row>)`,
          'u',
        ).exec(out)![0];
        out = out.replace(prev, () => prev + rowXml);
      } else
        out = out.includes('<sheetData/>')
          ? out.replace('<sheetData/>', `<sheetData>${rowXml}</sheetData>`)
          : out.replace('<sheetData>', `<sheetData>${rowXml}`);
    }
  }
  return out;
}

/** Edits cell values of `baseWorkbook` and keeps everything else. */
export function exportXlsx(
  baseWorkbook: Uint8Array,
  edits: Readonly<Record<string, CellEdit>>,
  options: RoundTripOptions = {},
): { bytes: Uint8Array; roundTripReport: RoundTripReport } {
  const parts = load(baseWorkbook);
  const preserve = new Set<XlsxFeature>(options.preserve ?? ALL);
  const present = inspectWorkbook(baseWorkbook);
  const warnings: string[] = [];
  const replaced: string[] = [];
  const sheets = sheetParts(parts);
  const target = sheets[options.sheet ?? 0];
  if (!target) throw new RangeError('The workbook has no such sheet.');
  parts.set(target, patchSheet(parts.get(target) as string, edits, replaced));

  const drop = (feature: XlsxFeature) => {
    const strip = (re: RegExp) =>
      sheets.forEach((n) =>
        parts.set(n, (parts.get(n) as string).replace(re, '')),
      );
    if (feature === 'merges') strip(/<mergeCells[\s\S]*?<\/mergeCells>/gu);
    else if (feature === 'conditionalFormatting')
      strip(/<conditionalFormatting[\s\S]*?<\/conditionalFormatting>/gu);
    else if (feature === 'dataValidation')
      strip(/<dataValidations[\s\S]*?<\/dataValidations>/gu);
    else if (feature === 'frozenPanes') strip(/<pane [^>]*\/>/gu);
    else if (feature === 'formulas')
      strip(/<f(?:\s[^>]*)?>[\s\S]*?<\/f>|<f\s[^>]*\/>/gu);
  };
  const dropped = present.filter(
    (f) =>
      !preserve.has(f) &&
      [
        'merges',
        'conditionalFormatting',
        'dataValidation',
        'frozenPanes',
        'formulas',
      ].includes(f),
  );
  dropped.forEach(drop);
  for (const f of present)
    if (!preserve.has(f) && !dropped.includes(f))
      warnings.push(`${f} cannot be removed and was kept`);

  const removed: string[] = [];
  if ((options.macros ?? 'drop') === 'drop' && parts.has('xl/vbaProject.bin')) {
    parts.delete('xl/vbaProject.bin');
    removed.push('xl/vbaProject.bin');
    const types = parts.get('[Content_Types].xml');
    if (typeof types === 'string')
      parts.set(
        '[Content_Types].xml',
        types
          .replace(
            'application/vnd.ms-excel.sheet.macroEnabled.main+xml',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml',
          )
          .replace(/<Default Extension="bin"[^>]*\/>/u, ''),
      );
    const rels = parts.get('xl/_rels/workbook.xml.rels');
    if (typeof rels === 'string')
      parts.set(
        'xl/_rels/workbook.xml.rels',
        rels.replace(/<Relationship [^>]*vbaProject[^>]*\/>/u, ''),
      );
  }
  const known =
    /^(\[Content_Types\]\.xml|_rels\/|docProps\/|xl\/(workbook\.xml|styles\.xml|sharedStrings\.xml|theme\/|worksheets\/|_rels\/|comments\d*\.xml|calcChain\.xml))/u;
  const keptUnchanged = [...parts.keys()].filter((n) => !known.test(n));
  const files: Record<string, string | Uint8Array> = {};
  for (const [name, content] of parts) files[name] = content;
  return {
    bytes: zipStore(files),
    roundTripReport: {
      kept: present.filter((f) => preserve.has(f)),
      dropped,
      keptUnchanged,
      removed,
      formulasReplaced: replaced,
      warnings,
    },
  };
}

/** Builds a small workbook for tests and docs. */
export function buildSampleWorkbook(): Uint8Array {
  const files: Record<string, string> = {
    '[Content_Types].xml':
      '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/></Types>',
    'xl/workbook.xml':
      '<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/></sheets></workbook>',
    'xl/styles.xml':
      '<?xml version="1.0"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="0.00 &quot;EUR&quot;"/></numFmts><cellXfs count="2"><xf numFmtId="0"/><xf numFmtId="164"/></cellXfs></styleSheet>',
    'xl/worksheets/sheet1.xml':
      '<?xml version="1.0"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView><pane ySplit="1" state="frozen"/></sheetView></sheetViews><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Item</t></is></c><c r="B1" t="inlineStr"><is><t>Price</t></is></c></row><row r="2"><c r="A2" t="inlineStr"><is><t>Pen</t></is></c><c r="B2" s="1"><v>2.5</v></c></row><row r="3"><c r="B3" s="1"><f>B2*2</f><v>5</v></c></row></sheetData><mergeCells count="1"><mergeCell ref="D1:E1"/></mergeCells><dataValidations count="1"><dataValidation type="whole" sqref="B2"/></dataValidations></worksheet>',
    'xl/charts/chart1.xml': '<chart/>',
  };
  return zipStore(files);
}
