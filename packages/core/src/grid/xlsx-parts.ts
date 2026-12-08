import {
  createStyleRegistry,
  type XlsxCellStyle,
  type XlsxStyleWarning,
} from './xlsx-styles.js';
import { zipStore } from './zip-store.js';

/**
 * GRID-A20-F30, F31, F33, F34, F36, F39, F45 and F51: the workbook-level
 * pieces of the XLSX writer (tables, notes, hyperlinks, protection,
 * autofilter, hooks) and the packager shared by single and multi-sheet exports.
 */
export const xmlHeader = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
export const sheetNamespace = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
export const relationshipNamespace = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const packageRelationshipNamespace = 'http://schemas.openxmlformats.org/package/2006/relationships';
export const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml';

export function xmlEscape(text: string): string {
  return text
    .replace(/[\u0000-\u0008\u000B-\u000C\u000E-\u001F￾￿]/gu, '�')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
    .replaceAll('\r', '&#13;');
}

export function columnLetters(index: number): string {
  let prefix = '';
  for (let column = index + 1; column > 0; column = Math.floor((column - 1) / 26))
    prefix = String.fromCharCode(65 + ((column - 1) % 26)) + prefix;
  return prefix;
}

// ------------------------------------------------------------ option types

export interface XlsxTableOptions {
  /** Excel table name. Invalid or duplicate names are fixed (warning `table-name`). */
  readonly name?: string;
  /** Built-in style such as `TableStyleMedium2` (default) or `TableStyleLight1`. */
  readonly style?: string;
  readonly bandedRows?: boolean;
  readonly bandedColumns?: boolean;
  /** Adds a totals row with `SUBTOTAL(109, ...)` formulas over numeric columns. */
  readonly totalsRow?: boolean;
}

export interface XlsxFilterCriterion {
  readonly columnId: string;
  /** Excel can express "equals one of these"; anything else is skipped and warned. */
  readonly equals?: readonly string[];
  readonly kind?: 'equals' | 'custom';
}

export interface XlsxAutoFilterOptions {
  /** Carry `filters` over as autofilter criteria; rows that do not match are hidden. */
  readonly applyGridFilters?: boolean;
  readonly filters?: readonly XlsxFilterCriterion[];
}

export type XlsxProtectedAction =
  | 'sort'
  | 'filter'
  | 'formatColumns'
  | 'formatRows'
  | 'formatCells'
  | 'insertRows'
  | 'deleteRows';

export interface XlsxProtectionOptions {
  /** Legacy Excel password (a 16-bit hash is stored: it deters edits, it is not security). */
  readonly password?: string;
  /** Lock read-only cells and unlock editable ones. Needs `isEditable` or `editableColumns`. */
  readonly lockReadOnly?: boolean;
  readonly isEditable?: (row: object, columnId: string) => boolean;
  readonly editableColumns?: readonly string[];
  /** Hide formulas from the formula bar (totals written with `totalsAsFormulas`). */
  readonly hideFormulas?: boolean;
  readonly allow?: readonly XlsxProtectedAction[];
}

export interface XlsxNote {
  readonly text: string;
  readonly author?: string;
}

export interface XlsxNotesOptions {
  /** Default true when `getNote` is set. */
  readonly include?: boolean;
  readonly hideAuthor?: boolean;
  readonly author?: string;
  readonly getNote?: (cell: {
    readonly row: object;
    readonly column: { readonly id: string };
    readonly rowIndex: number;
    readonly value: unknown;
  }) => string | XlsxNote | undefined | null;
}

export interface XlsxHookSheet {
  readonly name: string;
  /** Appends a row below the data (and any bottom banner rows). */
  appendRow(values: readonly unknown[]): void;
}

export interface XlsxHookWorkbook {
  readonly sheetNames: readonly string[];
  /** Adds a sheet of plain values; returns the final (cleaned, unique) name. */
  addSheet(
    name: string,
    rows: readonly (readonly unknown[])[],
    options?: { readonly position?: 'before' | 'after' },
  ): string;
  /** Defines a workbook-level name, for example `defineName('Sales', "'Sheet1'!$A$2:$D$20")`. */
  defineName(name: string, reference: string): void;
}

export interface XlsxHookContext {
  readonly workbook: XlsxHookWorkbook;
  readonly sheet: XlsxHookSheet;
  /** A1 range of the data rows (below the header rows). */
  readonly range: string;
}

export interface XlsxPageSetup {
  readonly size?: 'A4' | 'A3' | 'Letter' | 'Legal';
  readonly orientation?: 'portrait' | 'landscape';
  /** Inches. */
  readonly margins?: { readonly top?: number; readonly right?: number; readonly bottom?: number; readonly left?: number };
  /** Repeat the column header rows at the top of every printed page. */
  readonly repeatHeaderRows?: boolean;
  /** Printed page header/footer text; fields `{page}`, `{pages}`, `{date}`. */
  readonly header?: string;
  readonly footer?: string;
}

const paperCodes = { Letter: 1, Legal: 5, A3: 8, A4: 9 } as const;

function printField(text: string): string {
  return xmlEscape(
    text
      .replaceAll('&', '&&')
      .replaceAll('{page}', '&P')
      .replaceAll('{pages}', '&N')
      .replaceAll('{date}', '&D'),
  );
}

/** Native print settings: margins, paper, orientation, header and footer. */
export function pageSetupXml(setup: XlsxPageSetup): string {
  const m = setup.margins ?? {};
  const margins = `<pageMargins left="${m.left ?? 0.7}" right="${m.right ?? 0.7}" top="${m.top ?? 0.75}" bottom="${m.bottom ?? 0.75}" header="0.3" footer="0.3"/>`;
  const paper = `<pageSetup${setup.size ? ` paperSize="${paperCodes[setup.size]}"` : ''}${setup.orientation ? ` orientation="${setup.orientation}"` : ''}/>`;
  const hf =
    setup.header || setup.footer
      ? `<headerFooter>${setup.header ? `<oddHeader>&amp;C${printField(setup.header)}</oddHeader>` : ''}${setup.footer ? `<oddFooter>&amp;C${printField(setup.footer)}</oddFooter>` : ''}</headerFooter>`
      : '';
  return margins + paper + hf;
}

export interface ExportBannerItem {
  readonly text: string;
  readonly style?: XlsxCellStyle;
}

export interface ExportBanner {
  readonly top?: readonly (ExportBannerItem | string)[];
  readonly bottom?: readonly (ExportBannerItem | string)[];
  /** Adds the lines of `describeFilters()` as one top row ("Filters: ..."). */
  readonly includeFilters?: boolean;
  readonly describeFilters?: () => readonly string[];
  /** Merge each banner row across all exported columns. Default true. */
  readonly mergeAcross?: boolean;
}

// ------------------------------------------------------------ small helpers

/** Legacy ECMA-376 sheet password hash (4 hex digits). */
export function legacyPasswordHash(password: string): string {
  let hash = 0;
  for (let i = password.length - 1; i >= 0; i--) {
    hash = ((hash >> 14) & 1) | ((hash << 1) & 0x7fff);
    hash ^= password.charCodeAt(i);
  }
  hash = ((hash >> 14) & 1) | ((hash << 1) & 0x7fff);
  hash ^= password.length;
  hash ^= 0xce4b;
  return hash.toString(16).toUpperCase().padStart(4, '0');
}

export function sheetProtectionXml(options: XlsxProtectionOptions): string {
  const allow = new Set(options.allow ?? []);
  const flag = (name: string, action: XlsxProtectedAction) =>
    allow.has(action) ? ` ${name}="0"` : '';
  return `<sheetProtection sheet="1" objects="1" scenarios="1"${
    options.password ? ` password="${legacyPasswordHash(options.password)}"` : ''
  }${flag('sort', 'sort')}${flag('autoFilter', 'filter')}${flag('formatColumns', 'formatColumns')}${flag('formatRows', 'formatRows')}${flag('formatCells', 'formatCells')}${flag('insertRows', 'insertRows')}${flag('deleteRows', 'deleteRows')}/>`;
}

/** A valid Excel table name: letters, digits, `_` and `.`; not a cell reference. */
export function cleanTableName(raw: string | undefined, fallback: string): string {
  let name = (raw ?? '').replace(/[^\p{L}\p{N}_.]/gu, '_').replace(/^[^\p{L}_]+/u, '_');
  if (!name || /^[a-z]{1,3}\d+$/iu.test(name) || /^[rc]$/iu.test(name))
    name = `${name || fallback}_`;
  return name.slice(0, 255) || fallback;
}

export function tableXml(input: {
  readonly id: number;
  readonly name: string;
  readonly ref: string;
  readonly filterRef: string;
  readonly headers: readonly string[];
  readonly totals: readonly boolean[] | undefined;
  readonly options: XlsxTableOptions;
}): string {
  const { options } = input;
  const columns = input.headers
    .map(
      (header, index) =>
        `<tableColumn id="${index + 1}" name="${xmlEscape(header)}"${
          input.totals
            ? input.totals[index]
              ? ' totalsRowFunction="sum"'
              : index === 0
                ? ' totalsRowLabel="Total"'
                : ''
            : ''
        }/>`,
    )
    .join('');
  return `${xmlHeader}<table xmlns="${sheetNamespace}" id="${input.id}" name="${input.name}" displayName="${input.name}" ref="${input.ref}"${input.totals ? ' totalsRowCount="1"' : ''}><autoFilter ref="${input.filterRef}"/><tableColumns count="${input.headers.length}">${columns}</tableColumns><tableStyleInfo name="${xmlEscape(options.style ?? 'TableStyleMedium2')}" showFirstColumn="0" showLastColumn="0" showRowStripes="${options.bandedRows === false ? 0 : 1}" showColumnStripes="${options.bandedColumns ? 1 : 0}"/></table>`;
}

export function commentsXml(
  notes: readonly { readonly ref: string; readonly text: string; readonly author: string }[],
): string {
  const authors = [...new Set(notes.map((note) => note.author))];
  const list = notes
    .map(
      (note) =>
        `<comment ref="${note.ref}" authorId="${authors.indexOf(note.author)}"><text><r><t xml:space="preserve">${xmlEscape(note.text.slice(0, 32767))}</t></r></text></comment>`,
    )
    .join('');
  return `${xmlHeader}<comments xmlns="${sheetNamespace}"><authors>${authors.map((a) => `<author>${xmlEscape(a)}</author>`).join('')}</authors><commentList>${list}</commentList></comments>`;
}

export function notesDrawingXml(
  sheetIndex: number,
  cells: readonly { readonly row: number; readonly column: number }[],
): string {
  const shapes = cells
    .map(
      ({ row, column }, index) =>
        `<v:shape id="_x0000_s${sheetIndex * 1024 + 1025 + index}" type="#_x0000_t202" style="position:absolute;margin-left:80pt;margin-top:5pt;width:160pt;height:60pt;z-index:${index + 1};visibility:hidden" fillcolor="#ffffe1" o:insetmode="auto"><v:fill color2="#ffffe1"/><v:shadow on="t" color="black" obscured="t"/><v:path o:connecttype="none"/><v:textbox style="mso-direction-alt:auto"><div style="text-align:left"></div></v:textbox><x:ClientData ObjectType="Note"><x:MoveWithCells/><x:SizeWithCells/><x:Anchor>${column + 1}, 15, ${Math.max(0, row - 1)}, 2, ${column + 3}, 15, ${row + 3}, 4</x:Anchor><x:AutoFill>False</x:AutoFill><x:Row>${row}</x:Row><x:Column>${column}</x:Column></x:ClientData></v:shape>`,
    )
    .join('');
  return `<xml xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><o:shapelayout v:ext="edit"><o:idmap v:ext="edit" data="${sheetIndex + 1}"/></o:shapelayout><v:shapetype id="_x0000_t202" coordsize="21600,21600" o:spt="202" path="m,l,21600r21600,l21600,xe"><v:stroke joinstyle="miter"/><v:path gradientshapeok="t" o:connecttype="rect"/></v:shapetype>${shapes}</xml>`;
}

// ------------------------------------------------------------ workbook model

export interface SheetRel {
  readonly id: string;
  readonly type: string;
  readonly target: string;
  readonly external?: boolean;
}

export interface XlsxSheetBundle {
  readonly name: string;
  readonly sheetXml: string;
  readonly rels: readonly SheetRel[];
  readonly parts: Readonly<Record<string, string | Uint8Array>>;
  readonly overrides: readonly (readonly [part: string, contentType: string])[];
  /** `_xlnm._FilterDatabase` range, without the sheet name. */
  readonly filterRange?: string;
  /** Print titles, for example `$1:$2`. */
  readonly printTitles?: string;
}

interface ExtraSheet {
  readonly name: string;
  readonly rows: readonly (readonly unknown[])[];
  readonly position: 'before' | 'after';
}

export interface XlsxWorkbookContext {
  readonly registry: ReturnType<typeof createStyleRegistry>;
  readonly sheetNames: Set<string>;
  readonly tableNames: Set<string>;
  readonly extraSheets: ExtraSheet[];
  readonly definedNames: { name: string; reference: string }[];
  tableCount: number;
  commentCount: number;
  sheetCount: number;
  mediaCount: number;
  drawingCount: number;
}

export function createWorkbookContext(
  warn: (code: XlsxStyleWarning) => void,
): XlsxWorkbookContext {
  return {
    registry: createStyleRegistry(warn),
    sheetNames: new Set(),
    tableNames: new Set(),
    extraSheets: [],
    definedNames: [],
    tableCount: 0,
    commentCount: 0,
    sheetCount: 0,
    mediaCount: 0,
    drawingCount: 0,
  };
}

/** Excel sheet rules: no `[]:*?/\`, 31 characters, unique ignoring case. Returns whether it changed. */
export function cleanSheetName(
  raw: string,
  used: Set<string>,
): { name: string; changed: boolean } {
  const base =
    [...raw.replace(/[\[\]:*?/\\]/gu, '_').replace(/^'+|'+$/gu, '').trim()]
      .slice(0, 31)
      .join('') || 'Sheet1';
  let name = base;
  for (let n = 2; used.has(name.toLowerCase()); n++) {
    const suffix = ` (${n})`;
    name = `${[...base].slice(0, 31 - suffix.length).join('')}${suffix}`;
  }
  used.add(name.toLowerCase());
  return { name, changed: name !== raw };
}

function plainCell(reference: string, value: unknown): string {
  if (value === null || value === undefined || value === '') return '';
  if (typeof value === 'number' && Number.isFinite(value))
    return `<c r="${reference}"><v>${value}</v></c>`;
  if (typeof value === 'boolean') return `<c r="${reference}" t="b"><v>${Number(value)}</v></c>`;
  const text = value instanceof Date ? value.toISOString() : typeof value === 'string' ? value : JSON.stringify(value);
  return `<c r="${reference}" t="inlineStr"><is><t xml:space="preserve">${xmlEscape(text)}</t></is></c>`;
}

function extraSheetXml(rows: readonly (readonly unknown[])[]): string {
  const body = rows
    .map(
      (row, r) =>
        `<row r="${r + 1}">${row.map((v, c) => plainCell(`${columnLetters(c)}${r + 1}`, v)).join('')}</row>`,
    )
    .join('');
  return `${xmlHeader}<worksheet xmlns="${sheetNamespace}"><sheetData>${body}</sheetData></worksheet>`;
}

export function packageXlsx(
  bundles: readonly XlsxSheetBundle[],
  context: XlsxWorkbookContext,
  dateSystem: '1900' | '1904',
): Uint8Array<ArrayBuffer> {
  type Entry = { name: string; xml: string; bundle?: XlsxSheetBundle };
  const before: Entry[] = context.extraSheets
    .filter((s) => s.position === 'before')
    .map((s) => ({ name: s.name, xml: extraSheetXml(s.rows) }));
  const after: Entry[] = context.extraSheets
    .filter((s) => s.position === 'after')
    .map((s) => ({ name: s.name, xml: extraSheetXml(s.rows) }));
  const entries: Entry[] = [
    ...before,
    ...bundles.map((bundle) => ({ name: bundle.name, xml: bundle.sheetXml, bundle })),
    ...after,
  ];
  const files: Record<string, string | Uint8Array> = {};
  const overrides: string[] = [];
  const quote = (name: string) => `'${name.replaceAll("'", "''")}'`;
  const names: string[] = [];
  entries.forEach((entry, index) => {
    const part = `xl/worksheets/sheet${index + 1}.xml`;
    const bundle = entry.bundle;
    // Sheet-level relationship ids are written by the sheet builder; the
    // part paths it referenced use its own index, so remap them here.
    files[part] = entry.xml;
    overrides.push(`<Override PartName="/${part}" ContentType="${mime}.worksheet+xml"/>`);
    if (bundle) {
      for (const [path, content] of Object.entries(bundle.parts)) files[path] = content;
      for (const [path, type] of bundle.overrides)
        overrides.push(`<Override PartName="/${path}" ContentType="${type}"/>`);
      if (bundle.rels.length)
        files[`xl/worksheets/_rels/sheet${index + 1}.xml.rels`] =
          `${xmlHeader}<Relationships xmlns="${packageRelationshipNamespace}">${bundle.rels
            .map(
              (rel) =>
                `<Relationship Id="${rel.id}" Type="${rel.type}" Target="${xmlEscape(rel.target)}"${rel.external ? ' TargetMode="External"' : ''}/>`,
            )
            .join('')}</Relationships>`;
      if (bundle.printTitles)
        names.push(
          `<definedName name="_xlnm.Print_Titles" localSheetId="${index}">${xmlEscape(`${quote(entry.name)}!${bundle.printTitles}`)}</definedName>`,
        );
      if (bundle.filterRange)
        names.push(
          `<definedName name="_xlnm._FilterDatabase" localSheetId="${index}" hidden="1">${xmlEscape(`${quote(entry.name)}!${bundle.filterRange}`)}</definedName>`,
        );
    }
  });
  for (const defined of context.definedNames)
    names.push(
      `<definedName name="${xmlEscape(defined.name)}">${xmlEscape(defined.reference)}</definedName>`,
    );
  const styleRel = entries.length + 1;
  files['[Content_Types].xml'] =
    `${xmlHeader}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="vml" ContentType="application/vnd.openxmlformats-officedocument.vmlDrawing"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Default Extension="gif" ContentType="image/gif"/><Override PartName="/xl/workbook.xml" ContentType="${mime}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${mime}.styles+xml"/>${overrides.join('')}</Types>`;
  files['_rels/.rels'] =
    `${xmlHeader}<Relationships xmlns="${packageRelationshipNamespace}"><Relationship Id="rId1" Type="${relationshipNamespace}/officeDocument" Target="xl/workbook.xml"/></Relationships>`;
  files['xl/workbook.xml'] =
    `${xmlHeader}<workbook xmlns="${sheetNamespace}" xmlns:r="${relationshipNamespace}"><workbookPr date1904="${dateSystem === '1904' ? 1 : 0}"/><sheets>${entries
      .map(
        (entry, i) =>
          `<sheet name="${xmlEscape(entry.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`,
      )
      .join('')}</sheets>${names.length ? `<definedNames>${names.join('')}</definedNames>` : ''}</workbook>`;
  files['xl/_rels/workbook.xml.rels'] =
    `${xmlHeader}<Relationships xmlns="${packageRelationshipNamespace}">${entries
      .map(
        (_, i) =>
          `<Relationship Id="rId${i + 1}" Type="${relationshipNamespace}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`,
      )
      .join('')}<Relationship Id="rId${styleRel}" Type="${relationshipNamespace}/styles" Target="styles.xml"/></Relationships>`;
  files['xl/styles.xml'] = `${xmlHeader}${context.registry.toXml(sheetNamespace)}`;
  return zipStore(files);
}
