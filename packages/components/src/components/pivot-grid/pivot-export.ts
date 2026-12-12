/** Export formats of the pivot grid: CSV, XLSX (OOXML), JSON and PDF, built without dependencies. */

export type WarPivotGridExportFormat = 'csv' | 'xlsx' | 'json' | 'pdf';
export type WarPivotGridExportScope = 'visible' | 'expanded' | 'selection';
export type WarPivotGridRowKind = 'value' | 'subtotal' | 'grandTotal';

/** What the formats are built from: header rows and body rows of the pivot. */
export interface WarPivotGridExportRow {
  labels: string[];
  values: (string | number | null)[];
  formatted: string[];
  kind: WarPivotGridRowKind;
  depth: number;
  path: readonly string[];
  /** Index of the value field of each body column. */
  valueIdx: number[];
  hidden?: boolean;
  /** ARGB fill of each body column, from the painted rule colours. */
  fills?: (string | undefined)[];
}

export interface WarPivotGridExportTable {
  title: string;
  /** Header rows already expanded to the full width (labels + body). */
  headers: string[][];
  /** Merged header regions as zero-based row/column spans. */
  spans: { r: number; c: number; rs: number; cs: number }[];
  labelCols: number;
  rows: WarPivotGridExportRow[];
  /** Number format code of each value field. */
  formats: string[];
  aggregates: string[];
  fieldIds: string[];
  rtl: boolean;
  locale: string;
  /** Kind of each body column (value, subtotal or grand total). */
  colKinds?: WarPivotGridRowKind[];
}

export interface WarPivotGridExportResult {
  data: string | Uint8Array | object;
  fileName: string;
  mimeType: string;
  format: WarPivotGridExportFormat;
  durationMs: number;
  blob?: Blob;
  rows: number;
  warnings: string[];
  cancelled?: boolean;
}

export interface WarPivotGridCsvOptions {
  delimiter?: string;
  lineEnding?: 'lf' | 'crlf';
  includeBom?: boolean;
  quoteMode?: 'minimal' | 'all' | 'nonNumeric';
  valueMode?: 'raw' | 'formatted';
  headerMode?: 'multi' | 'flattened' | 'none';
}

export interface WarPivotGridXlsxFormulaContext {
  row: number;
  column: number;
  kind: WarPivotGridRowKind;
  aggregate: string;
  formula: string | undefined;
}

export interface WarPivotGridXlsxOptions {
  sheetName?: string;
  formatMapping?: Readonly<Record<string, string>>;
  outline?: boolean;
  outlineSummaryPosition?: 'above' | 'below';
  preserveCollapsedState?: boolean;
  indentLabels?: boolean;
  mergeHeaders?: boolean;
  mergeRowLabels?: boolean;
  freezeHeaders?: boolean;
  headerStyle?: { bold?: boolean; fill?: string };
  formulas?: boolean;
  formulaFallback?: 'value' | 'omit';
  cacheFormulaResults?: boolean;
  exportFormula?: (
    context: WarPivotGridXlsxFormulaContext,
  ) => string | null | undefined;
  styles?: boolean;
  exportConditionalFormats?: boolean;
  additionalSheets?: readonly {
    name: string;
    rows: readonly (readonly (string | number | null)[])[];
  }[];
  includeSourceData?: boolean | 'all';
  includeConfigSheet?: boolean;
  nativeCharts?: boolean;
}

export interface WarPivotGridJsonOptions {
  shape?: 'tree' | 'flat' | 'state';
  pretty?: boolean;
  includeConfig?: boolean;
  download?: boolean;
}

export interface WarPivotGridPdfOptions {
  pageSize?: 'a4' | 'letter' | 'legal';
  orientation?: 'portrait' | 'landscape';
  margins?:
    number | { top: number; right: number; bottom: number; left: number };
  fitMode?: 'fitWidth' | 'actual';
  fontFamily?: 'helvetica' | 'times' | 'courier';
  fontSize?: number;
  minFontSize?: number;
  repeatColumnHeaders?: boolean;
  repeatRowLabels?: boolean;
  pageOrder?: 'downThenOver' | 'overThenDown';
  header?: string;
  footer?: string;
  keepGroupsTogether?: boolean;
  tagged?: boolean;
  chartAltText?: string;
  title?: string;
}

export interface WarPivotGridExportOptions2 {
  fileName?: string;
  fileNameTemplate?: string;
  dateFormat?: string;
  delivery?: 'download' | 'blob' | 'dataUrl' | 'return';
  scope?: WarPivotGridExportScope;
  includeTotals?: boolean;
  includeSubtotals?: boolean;
  includeHiddenFields?: boolean;
  useWorker?: boolean;
  signal?: AbortSignal;
  chunkSize?: number;
  locale?: string;
  rtl?: boolean;
  includeCharts?: boolean;
}

export const MIME: Record<WarPivotGridExportFormat, string> = {
  csv: 'text/csv;charset=utf-8',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  json: 'application/json',
  pdf: 'application/pdf',
};
const EXT: Record<WarPivotGridExportFormat, string> = {
  csv: 'csv',
  xlsx: 'xlsx',
  json: 'json',
  pdf: 'pdf',
};

const pad = (n: number, w = 2): string => String(n).padStart(w, '0');

/** Formats a date with the tokens `yyyy`, `MM`, `dd`, `HH`, `mm`, `ss`. */
export function formatDate(d: Date, pattern = 'yyyy-MM-dd'): string {
  return pattern
    .replace('yyyy', pad(d.getUTCFullYear(), 4))
    .replace('MM', pad(d.getUTCMonth() + 1))
    .replace('dd', pad(d.getUTCDate()))
    .replace('HH', pad(d.getUTCHours()))
    .replace('mm', pad(d.getUTCMinutes()))
    .replace('ss', pad(d.getUTCSeconds()));
}

const safeName = (s: string): string =>
  s.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').trim() || 'pivot';

/** Resolves `{title}`, `{date}`, `{format}` and `{scope}` in a name template. */
export function fileNameFor(
  format: WarPivotGridExportFormat,
  o: WarPivotGridExportOptions2,
  title: string,
  now = new Date(),
): string {
  const scope = o.scope ?? 'visible';
  const base = (o.fileName ?? o.fileNameTemplate ?? '{title}')
    .replace(/\{title\}/g, title)
    .replace(/\{date\}/g, formatDate(now, o.dateFormat))
    .replace(/\{format\}/g, format)
    .replace(/\{scope\}/g, scope);
  const name = safeName(base);
  return name.toLowerCase().endsWith(`.${EXT[format]}`)
    ? name
    : `${name}.${EXT[format]}`;
}

const utf8 = (s: string): Uint8Array => new TextEncoder().encode(s);

function isNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

// CSV

export function buildCsv(
  t: WarPivotGridExportTable,
  o: WarPivotGridCsvOptions,
  rows: readonly WarPivotGridExportRow[] = t.rows,
): string {
  const d = o.delimiter ?? ',';
  const eol = o.lineEnding === 'crlf' ? '\r\n' : '\n';
  const mode = o.valueMode ?? 'raw';
  const quote = o.quoteMode ?? 'minimal';
  const cell = (v: string | number | null): string => {
    if (v === null) return quote === 'all' ? '""' : '';
    const text = String(v);
    const must =
      quote === 'all' ||
      (quote === 'nonNumeric' && typeof v === 'string') ||
      text.includes(d) ||
      /["\r\n]/.test(text);
    return must ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const lines: string[] = [];
  const hm = o.headerMode ?? 'multi';
  if (hm === 'multi')
    for (const h of t.headers) lines.push(h.map(cell).join(d));
  else if (hm === 'flattened' && t.headers.length) {
    const width = t.headers[0]?.length ?? 0;
    const flat = Array.from({ length: width }, (_u, c) => {
      const parts: string[] = [];
      for (const h of t.headers) {
        const p = h[c] ?? '';
        if (p && parts[parts.length - 1] !== p) parts.push(p);
      }
      return parts.join(' / ');
    });
    lines.push(flat.map(cell).join(d));
  }
  for (const r of rows) {
    const body = mode === 'formatted' ? r.formatted : r.values;
    lines.push([...r.labels, ...body].map(cell).join(d));
  }
  return (o.includeBom ? '﻿' : '') + lines.join(eol);
}

// JSON

export function buildJson(
  t: WarPivotGridExportTable,
  o: WarPivotGridJsonOptions,
  config: unknown,
  rows: readonly WarPivotGridExportRow[] = t.rows,
): object {
  const shape = o.shape ?? 'flat';
  if (shape === 'state') return config as object;
  const cols = t.headers.length
    ? (t.headers[t.headers.length - 1] ?? []).slice(t.labelCols)
    : [];
  const colPaths = cols.map((_c, i) =>
    t.headers.map((h) => h[t.labelCols + i] ?? '').filter(Boolean),
  );
  let out: object;
  if (shape === 'flat') {
    const list: object[] = [];
    for (const r of rows)
      r.values.forEach((value, i) =>
        list.push({
          rowPath: r.path,
          columnPath: colPaths[i] ?? [],
          field: t.fieldIds[r.valueIdx[i] ?? 0] ?? '',
          value,
          kind: r.kind,
        }),
      );
    out = { cells: list };
  } else if (shape === 'tree') {
    interface Node {
      label: string;
      kind: WarPivotGridRowKind;
      values: (string | number | null)[];
      children: Node[];
    }
    const roots: Node[] = [];
    const byPath = new Map<string, Node>();
    const ensure = (path: readonly string[]): Node => {
      const key = path.join('\u0000');
      const have = byPath.get(key);
      if (have) return have;
      const node: Node = {
        label: path[path.length - 1] ?? '',
        kind: 'subtotal',
        values: [],
        children: [],
      };
      byPath.set(key, node);
      const parent = path.length > 1 ? ensure(path.slice(0, -1)) : undefined;
      (parent ? parent.children : roots).push(node);
      return node;
    };
    for (const r of rows) {
      if (!r.path.length) {
        roots.push({
          label: r.labels.find(Boolean) ?? '',
          kind: r.kind,
          values: r.values,
          children: [],
        });
        continue;
      }
      const node = ensure(r.path);
      node.kind = r.kind;
      node.values = r.values;
    }
    out = { rows: roots };
  } else out = {};
  return o.includeConfig ? { config, ...out } : out;
}

// ZIP (stored) and XLSX

const CRC = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(b: Uint8Array): number {
  let c = 0xffffffff;
  for (const x of b) c = (CRC[(c ^ x) & 255] as number) ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** A ZIP archive with stored entries (no compression). */
export function zip(
  files: readonly { name: string; data: Uint8Array }[],
): Uint8Array {
  const parts: number[][] = [];
  const central: number[][] = [];
  let offset = 0;
  const u16 = (n: number) => [n & 255, (n >>> 8) & 255];
  const u32 = (n: number) => [
    n & 255,
    (n >>> 8) & 255,
    (n >>> 16) & 255,
    (n >>> 24) & 255,
  ];
  const body: Uint8Array[] = [];
  for (const f of files) {
    const name = [...utf8(f.name)];
    const crc = crc32(f.data);
    const head = [
      ...u32(0x04034b50),
      ...u16(20),
      ...u16(0x0800),
      ...u16(0),
      ...u16(0),
      ...u16(0x21),
      ...u32(crc),
      ...u32(f.data.length),
      ...u32(f.data.length),
      ...u16(name.length),
      ...u16(0),
      ...name,
    ];
    parts.push(head);
    body.push(f.data);
    central.push([
      ...u32(0x02014b50),
      ...u16(20),
      ...u16(20),
      ...u16(0x0800),
      ...u16(0),
      ...u16(0),
      ...u16(0x21),
      ...u32(crc),
      ...u32(f.data.length),
      ...u32(f.data.length),
      ...u16(name.length),
      ...u16(0),
      ...u16(0),
      ...u16(0),
      ...u16(0),
      ...u32(0),
      ...u32(offset),
      ...name,
    ]);
    offset += head.length + f.data.length;
  }
  const dir = central.flat();
  const end = [
    ...u32(0x06054b50),
    ...u16(0),
    ...u16(0),
    ...u16(files.length),
    ...u16(files.length),
    ...u32(dir.length),
    ...u32(offset),
    ...u16(0),
  ];
  const out = new Uint8Array(offset + dir.length + end.length);
  let p = 0;
  parts.forEach((h, i) => {
    out.set(h, p);
    p += h.length;
    const d = body[i] as Uint8Array;
    out.set(d, p);
    p += d.length;
  });
  out.set(dir, p);
  out.set(end, p + dir.length);
  return out;
}

const esc = (s: string): string =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');

/** Column letters of a zero-based column index. */
export const colName = (i: number): string => {
  let n = i + 1;
  let s = '';
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
};
const ref = (r: number, c: number): string => `${colName(c)}${r + 1}`;

/** Days since 1899-12-30, the spreadsheet date serial. */
export function dateSerial(d: Date): number {
  return d.getTime() / 86400000 + 25569;
}
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** ARGB text of a colour parsed to channels; the sheet format uses 8 hex digits. */
export const argb = (r: number, g: number, b: number): string =>
  'FF' +
  [r, g, b]
    .map((x) => Math.round(x).toString(16).toUpperCase().padStart(2, '0'))
    .join('');

interface Xf {
  numFmt: string;
  bold: boolean;
  indent: number;
  fill?: string;
  halign?: string;
}

class Styles {
  private readonly fmts: string[] = [];
  private readonly xfs: Xf[] = [{ numFmt: 'General', bold: false, indent: 0 }];
  private readonly fills: string[] = [];
  id(x: Partial<Xf>): number {
    const full: Xf = { numFmt: 'General', bold: false, indent: 0, ...x };
    const key = JSON.stringify(full);
    const at = this.xfs.findIndex((e) => JSON.stringify(e) === key);
    if (at >= 0) return at;
    this.xfs.push(full);
    return this.xfs.length - 1;
  }
  xml(): string {
    const builtin: Record<string, number> = {
      General: 0,
      '0': 1,
      '0.00': 2,
      '#,##0': 3,
      '#,##0.00': 4,
      '0%': 9,
      '0.00%': 10,
    };
    const custom: string[] = [];
    const idOf = (f: string): number => {
      const b = builtin[f];
      if (b !== undefined) return b;
      if (/^yyyy-mm-dd$/.test(f) && !this.fmts.includes(f)) this.fmts.push(f);
      let at = this.fmts.indexOf(f);
      if (at < 0) {
        this.fmts.push(f);
        at = this.fmts.length - 1;
      }
      return 164 + at;
    };
    const xfXml = this.xfs.map((x) => {
      const nf = idOf(x.numFmt);
      let fill = 0;
      if (x.fill) {
        let at = this.fills.indexOf(x.fill);
        if (at < 0) {
          this.fills.push(x.fill);
          at = this.fills.length - 1;
        }
        fill = at + 2;
      }
      const align =
        x.indent || x.halign
          ? `<alignment${x.halign ? ` horizontal="${x.halign}"` : ''}${x.indent ? ` indent="${x.indent}"` : ''}/>`
          : '';
      return `<xf numFmtId="${nf}" fontId="${x.bold ? 1 : 0}" fillId="${fill}" borderId="0" xfId="0" applyNumberFormat="1"${x.bold ? ' applyFont="1"' : ''}${fill ? ' applyFill="1"' : ''}${align ? ' applyAlignment="1">' + align + '</xf>' : '/>'}`;
    });
    for (const f of this.fmts) custom.push(f);
    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      (custom.length
        ? `<numFmts count="${custom.length}">${custom.map((f, i) => `<numFmt numFmtId="${164 + i}" formatCode="${esc(f)}"/>`).join('')}</numFmts>`
        : '') +
      '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>' +
      `<fills count="${this.fills.length + 2}"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${this.fills.map((c) => `<fill><patternFill patternType="solid"><fgColor rgb="${c}"/><bgColor indexed="64"/></patternFill></fill>`).join('')}</fills>` +
      '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      `<cellXfs count="${xfXml.length}">${xfXml.join('')}</cellXfs>` +
      '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
      '</styleSheet>'
    );
  }
}

type SheetCell = {
  v: string | number | null;
  s?: number;
  f?: string;
  date?: boolean;
};

/** Rows with their summary rows moved above or below their details. */
export function placeSummaries(
  rows: readonly WarPivotGridExportRow[],
  position: 'above' | 'below',
): WarPivotGridExportRow[] {
  const out = [...rows];
  const under = (r: WarPivotGridExportRow, p: readonly string[]) =>
    r.kind === 'value' && p.length > 0 && p.every((x, i) => r.path[i] === x);
  for (let i = 0; i < out.length; i++) {
    const r = out[i] as WarPivotGridExportRow;
    if (r.kind !== 'subtotal') continue;
    let a = i;
    while (a > 0 && under(out[a - 1] as WarPivotGridExportRow, r.path)) a--;
    let b = i;
    while (
      b + 1 < out.length &&
      under(out[b + 1] as WarPivotGridExportRow, r.path)
    )
      b++;
    if (position === 'above' && a < i) {
      out.splice(i, 1);
      out.splice(a, 0, r);
    } else if (position === 'below' && b > i) {
      out.splice(i, 1);
      out.splice(b, 0, r);
    }
  }
  return out;
}

export interface WarPivotGridXlsxBuild {
  bytes: Uint8Array;
  sheetXml: string;
  merges: string[];
  freeze: string | undefined;
  report: { flattened: string[]; native: string[]; formulas: number };
}

/** Rule summary the XLSX writer needs; the grid maps its own rules to this. */
export interface WarPivotGridSheetRule {
  id: string;
  type: 'colorScale' | 'threshold' | 'dataBar' | 'iconSet' | string;
  operator?: string;
  value?: number;
  value2?: number;
}

export function buildXlsx(
  t: WarPivotGridExportTable,
  o: WarPivotGridXlsxOptions,
  extras: {
    rules?: readonly WarPivotGridSheetRule[];
    config?: readonly (readonly (string | number | null)[])[];
    source?: readonly (readonly (string | number | null)[])[];
  } = {},
  rowsIn: readonly WarPivotGridExportRow[] = t.rows,
): WarPivotGridXlsxBuild {
  const st = new Styles();
  const outline = o.outline ?? false;
  const rows =
    outline && o.outlineSummaryPosition
      ? placeSummaries(rowsIn, o.outlineSummaryPosition)
      : [...rowsIn];
  const hdr = st.id({
    bold: o.headerStyle?.bold ?? true,
    ...(o.headerStyle?.fill ? { fill: o.headerStyle.fill } : {}),
    halign: 'center',
  });
  const grid: SheetCell[][] = [];
  const nCols =
    t.labelCols + (t.headers[0]?.length ?? t.labelCols) - t.labelCols;
  const merges: string[] = [];
  const hdrRows = t.headers.length;
  const mergeHeaders = o.mergeHeaders ?? true;
  t.headers.forEach((h, r) => {
    grid[r] = h.map((v) => ({ v, s: hdr }));
  });
  if (mergeHeaders)
    for (const s of t.spans)
      if (s.rs > 1 || s.cs > 1) {
        merges.push(`${ref(s.r, s.c)}:${ref(s.r + s.rs - 1, s.c + s.cs - 1)}`);
        for (let r = s.r; r < s.r + s.rs; r++)
          for (let c = s.c; c < s.c + s.cs; c++)
            if (r !== s.r || c !== s.c)
              (grid[r] as SheetCell[])[c] = { v: null, s: hdr };
      }
  const flattened: string[] = [];
  const native: string[] = [];
  let formulaCount = 0;
  const formulas = o.formulas ?? false;
  const fallback = o.formulaFallback ?? 'value';
  const rowIndexOf = new Map<WarPivotGridExportRow, number>();
  rows.forEach((r, i) => rowIndexOf.set(r, hdrRows + i));
  const fnOf = (agg: string): string | undefined =>
    ({
      sum: 'SUM',
      count: 'SUM',
      min: 'MIN',
      max: 'MAX',
      average: 'AVERAGE',
      avg: 'AVERAGE',
    })[agg];
  rows.forEach((r, i) => {
    const line: SheetCell[] = [];
    const bold = r.kind !== 'value' && (o.styles ?? true);
    r.labels.forEach((l, c) => {
      const iso = ISO_DATE.exec(l);
      if (iso)
        line.push({
          v: dateSerial(new Date(Date.UTC(+iso[1]!, +iso[2]! - 1, +iso[3]!))),
          s: st.id({ numFmt: 'yyyy-mm-dd', bold }),
          date: true,
        });
      else {
        const indent = o.indentLabels && c === t.labelCols - 1 ? r.depth : 0;
        line.push({ v: l, s: st.id({ bold, indent }) });
      }
    });
    r.values.forEach((v, c) => {
      const vi = r.valueIdx[c] ?? 0;
      const fmt =
        o.formatMapping?.[t.fieldIds[vi] ?? ''] ?? t.formats[vi] ?? 'General';
      const fill = r.fills?.[c];
      const cell: SheetCell = {
        v,
        s: st.id({ numFmt: fmt, bold, ...(fill ? { fill } : {}) }),
      };
      const agg = t.aggregates[vi] ?? 'sum';
      if (formulas && r.kind !== 'value' && isNumber(v)) {
        const fn = fnOf(agg);
        const col = t.labelCols + c;
        const refs: string[] = [];
        rows.forEach((d, j) => {
          if (d.kind === 'value' && r.path.every((x, k) => d.path[k] === x))
            refs.push(ref(hdrRows + j, col));
        });
        let f: string | undefined =
          fn && refs.length ? `${fn}(${compress(refs)})` : undefined;
        if (!f && fallback === 'omit') cell.v = null;
        const hook = o.exportFormula?.({
          row: hdrRows + i,
          column: col,
          kind: r.kind,
          aggregate: agg,
          formula: f,
        });
        if (hook === null) f = undefined;
        else if (typeof hook === 'string') f = hook;
        if (f) {
          cell.f = f;
          formulaCount++;
          if (o.cacheFormulaResults === false) cell.v = null;
        }
      }
      line.push(cell);
    });
    grid[hdrRows + i] = line;
  });
  // Conditional formats.
  const cf: string[] = [];
  const bodyFrom = hdrRows + 1;
  const bodyTo = hdrRows + rows.length;
  const lastCol = Math.max(
    0,
    t.labelCols + (rows[0]?.values.length ?? nCols - t.labelCols) - 1,
  );
  let prio = 1;
  if (o.exportConditionalFormats && rows.length)
    for (const rule of extras.rules ?? []) {
      const range = `${ref(bodyFrom - 1, t.labelCols)}:${ref(bodyTo - 1, lastCol)}`;
      if (rule.type === 'colorScale') {
        cf.push(
          `<conditionalFormatting sqref="${range}"><cfRule type="colorScale" priority="${prio++}"><colorScale><cfvo type="min"/><cfvo type="max"/><color rgb="${argb(255, 255, 255)}"/><color rgb="${argb(99, 190, 123)}"/></colorScale></cfRule></conditionalFormatting>`,
        );
        native.push(rule.id);
      } else if (rule.type === 'dataBar') {
        cf.push(
          `<conditionalFormatting sqref="${range}"><cfRule type="dataBar" priority="${prio++}"><dataBar><cfvo type="min"/><cfvo type="max"/><color rgb="${argb(99, 142, 198)}"/></dataBar></cfRule></conditionalFormatting>`,
        );
        native.push(rule.id);
      } else if (
        rule.type === 'threshold' &&
        ['gt', 'gte', 'lt', 'lte', 'eq', 'neq', 'between'].includes(
          rule.operator ?? '',
        )
      ) {
        const op = (
          {
            gt: 'greaterThan',
            gte: 'greaterThanOrEqual',
            lt: 'lessThan',
            lte: 'lessThanOrEqual',
            eq: 'equal',
            neq: 'notEqual',
            between: 'between',
          } as Record<string, string>
        )[rule.operator ?? 'gt'];
        cf.push(
          `<conditionalFormatting sqref="${range}"><cfRule type="cellIs" priority="${prio++}" operator="${op}"><formula>${rule.value ?? 0}</formula>${rule.operator === 'between' ? `<formula>${rule.value2 ?? 0}</formula>` : ''}</cfRule></conditionalFormatting>`,
        );
        native.push(rule.id);
      } else flattened.push(rule.id);
    }
  // Sheet XML.
  const sheetRows: string[] = [];
  const widths: number[] = [];
  grid.forEach((line, r) => {
    const body = r - hdrRows;
    const src = body >= 0 ? rows[body] : undefined;
    const attrs: string[] = [];
    if (outline && src && src.depth > 0 && src.kind === 'value')
      attrs.push(`outlineLevel="${Math.min(7, src.depth)}"`);
    if (src?.hidden && (o.preserveCollapsedState ?? false))
      attrs.push('hidden="1"');
    const cells = line
      .map((c, k) => {
        if (c.v === null && !c.f)
          return c.s ? `<c r="${ref(r, k)}" s="${c.s}"/>` : '';
        const s = c.s ? ` s="${c.s}"` : '';
        widths[k] = Math.max(
          widths[k] ?? 8,
          Math.min(48, String(c.v ?? '').length + 2),
        );
        if (c.f)
          return `<c r="${ref(r, k)}"${s}><f>${esc(c.f)}</f>${c.v === null ? '' : `<v>${c.v}</v>`}</c>`;
        if (typeof c.v === 'number')
          return `<c r="${ref(r, k)}"${s}><v>${c.v}</v></c>`;
        return `<c r="${ref(r, k)}"${s} t="inlineStr"><is><t xml:space="preserve">${esc(String(c.v))}</t></is></c>`;
      })
      .join('');
    sheetRows.push(
      `<row r="${r + 1}"${attrs.length ? ' ' + attrs.join(' ') : ''}>${cells}</row>`,
    );
  });
  const freeze =
    (o.freezeHeaders ?? true) ? ref(hdrRows, t.labelCols) : undefined;
  const sheetXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    `<sheetPr><outlinePr summaryBelow="${(o.outlineSummaryPosition ?? 'below') === 'below' ? 1 : 0}"/></sheetPr>` +
    `<sheetViews><sheetView workbookViewId="0"${t.rtl ? ' rightToLeft="1"' : ''}>${freeze ? `<pane xSplit="${t.labelCols}" ySplit="${hdrRows}" topLeftCell="${freeze}" activePane="bottomRight" state="frozen"/>` : ''}</sheetView></sheetViews>` +
    '<sheetFormatPr defaultRowHeight="15"/>' +
    `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>` +
    `<sheetData>${sheetRows.join('')}</sheetData>` +
    (merges.length
      ? `<mergeCells count="${merges.length}">${merges.map((m) => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>`
      : '') +
    cf.join('') +
    '</worksheet>';
  const extra: {
    name: string;
    rows: readonly (readonly (string | number | null)[])[];
  }[] = [
    ...(extras.source && o.includeSourceData
      ? [{ name: 'Data', rows: extras.source }]
      : []),
    ...(o.includeConfigSheet && extras.config
      ? [{ name: 'Configuration', rows: extras.config }]
      : []),
    ...(o.additionalSheets ?? []),
  ];
  const plain = (
    rs: readonly (readonly (string | number | null)[])[],
  ): string =>
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>' +
    rs
      .map(
        (line, r) =>
          `<row r="${r + 1}">${line.map((v, c) => (v === null ? '' : typeof v === 'number' ? `<c r="${ref(r, c)}"><v>${v}</v></c>` : `<c r="${ref(r, c)}" t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`)).join('')}</row>`,
      )
      .join('') +
    '</sheetData></worksheet>';
  const names = [o.sheetName ?? 'Pivot', ...extra.map((e) => e.name)].map(
    (n, i) =>
      esc(n.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31) || `Sheet${i + 1}`),
  );
  const files = [
    {
      name: '[Content_Types].xml',
      data: utf8(
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
          names
            .map(
              (_n, i) =>
                `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`,
            )
            .join('') +
          '</Types>',
      ),
    },
    {
      name: '_rels/.rels',
      data: utf8(
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
      ),
    },
    {
      name: 'xl/workbook.xml',
      data: utf8(
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
          names
            .map(
              (n, i) =>
                `<sheet name="${n}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`,
            )
            .join('') +
          '</sheets></workbook>',
      ),
    },
    {
      name: 'xl/_rels/workbook.xml.rels',
      data: utf8(
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
          names
            .map(
              (_n, i) =>
                `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`,
            )
            .join('') +
          `<Relationship Id="rId${names.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
      ),
    },
    { name: 'xl/styles.xml', data: utf8(st.xml()) },
    { name: 'xl/worksheets/sheet1.xml', data: utf8(sheetXml) },
    ...extra.map((e, i) => ({
      name: `xl/worksheets/sheet${i + 2}.xml`,
      data: utf8(plain(e.rows)),
    })),
  ];
  return {
    bytes: zip(files),
    sheetXml,
    merges,
    freeze,
    report: { flattened, native, formulas: formulaCount },
  };
}

function compress(refs: string[]): string {
  return refs.join(',');
}

// PDF

const PAGES = {
  a4: [595.28, 841.89],
  letter: [612, 792],
  legal: [612, 1008],
} as const;

export interface WarPivotGridPdfBuild {
  bytes: Uint8Array;
  pages: number;
  pageWidth: number;
  pageHeight: number;
  fontSize: number;
  columnPages: number;
  pagesText: string[][];
}

const latin = (s: string): string =>
  [...s]
    .map((ch) => (ch.charCodeAt(0) < 256 ? ch : '?'))
    .join('')
    .replace(/[\\()]/g, (m) => `\\${m}`);

export function buildPdf(
  t: WarPivotGridExportTable,
  o: WarPivotGridPdfOptions,
  now = new Date(),
  rows: readonly WarPivotGridExportRow[] = t.rows,
): WarPivotGridPdfBuild {
  const [w0, h0] = PAGES[o.pageSize ?? 'a4'];
  const land = (o.orientation ?? 'portrait') === 'landscape';
  const W = land ? h0 : w0;
  const H = land ? w0 : h0;
  const m =
    typeof o.margins === 'number'
      ? { top: o.margins, right: o.margins, bottom: o.margins, left: o.margins }
      : (o.margins ?? { top: 36, right: 36, bottom: 36, left: 36 });
  const base = o.fontSize ?? 9;
  const minFs = o.minFontSize ?? 6;
  const fam = o.fontFamily ?? 'helvetica';
  const factor = fam === 'courier' ? 0.6 : fam === 'times' ? 0.48 : 0.52;
  const lines: string[][] = [
    ...t.headers,
    ...rows.map((r) => [...r.labels, ...r.formatted]),
  ];
  const nCols = Math.max(...lines.map((l) => l.length), 1);
  const colW = Array.from(
    { length: nCols },
    (_u, c) => Math.max(...lines.map((l) => (l[c] ?? '').length), 3) * factor,
  );
  const usable = W - m.left - m.right;
  const labelEm = colW.slice(0, t.labelCols).reduce((a, b) => a + b, 0);
  const totalEm = colW.reduce((a, b) => a + b, 0) + nCols * 0.8;
  let fs = base;
  if ((o.fitMode ?? 'fitWidth') === 'fitWidth' && totalEm * base > usable)
    fs = Math.max(minFs, usable / totalEm);
  const px = (c: number) => ((colW[c] ?? 3) + 0.8) * fs;
  // Column pages.
  const repeatLabels = o.repeatRowLabels ?? true;
  const bodyCols = Array.from(
    { length: nCols - t.labelCols },
    (_u, i) => i + t.labelCols,
  );
  const colPages: number[][] = [];
  let cur: number[] = [];
  let acc =
    repeatLabels || colPages.length === 0
      ? labelEm * fs + t.labelCols * 0.8 * fs
      : 0;
  const labelW = acc;
  for (const c of bodyCols) {
    if (cur.length && acc + px(c) > usable) {
      colPages.push(cur);
      cur = [];
      acc = repeatLabels ? labelW : 0;
    }
    cur.push(c);
    acc += px(c);
  }
  if (cur.length || !colPages.length) colPages.push(cur);
  // Row pages.
  const lineH = fs * 1.4;
  const furniture = (o.header ? lineH * 1.5 : 0) + (o.footer ? lineH * 1.5 : 0);
  const avail = H - m.top - m.bottom - furniture;
  const perPage = Math.max(2, Math.floor(avail / lineH));
  const hdrN = t.headers.length;
  const repeatHdr = o.repeatColumnHeaders ?? true;
  const rowPages: number[][] = [];
  let page: number[] = [];
  const room = (first: boolean) => perPage - (first || repeatHdr ? hdrN : 0);
  const groupOf = (r: WarPivotGridExportRow) => r.path[0] ?? '';
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i] as WarPivotGridExportRow;
    if (
      o.keepGroupsTogether &&
      page.length &&
      groupOf(r) !== groupOf(rows[i - 1] as WarPivotGridExportRow)
    ) {
      let n = 0;
      while (
        i + n < rows.length &&
        groupOf(rows[i + n] as WarPivotGridExportRow) === groupOf(r)
      )
        n++;
      if (
        n <= room(rowPages.length === 0) &&
        page.length + n > room(rowPages.length === 0)
      ) {
        rowPages.push(page);
        page = [];
      }
    }
    if (page.length >= room(rowPages.length === 0)) {
      rowPages.push(page);
      page = [];
    }
    page.push(i);
  }
  if (page.length || !rowPages.length) rowPages.push(page);
  const combos: { rp: number; cp: number }[] = [];
  if ((o.pageOrder ?? 'downThenOver') === 'downThenOver')
    for (let cp = 0; cp < colPages.length; cp++)
      for (let rp = 0; rp < rowPages.length; rp++) combos.push({ rp, cp });
  else
    for (let rp = 0; rp < rowPages.length; rp++)
      for (let cp = 0; cp < colPages.length; cp++) combos.push({ rp, cp });
  const total = combos.length;
  const fill = (s: string, n: number) =>
    s
      .replace(/\{page\}/g, String(n))
      .replace(/\{pages\}/g, String(total))
      .replace(/\{title\}/g, t.title)
      .replace(/\{date\}/g, formatDate(now));
  const fontName =
    fam === 'courier' ? 'Courier' : fam === 'times' ? 'Times' : 'Helvetica';
  const regular = fam === 'times' ? 'Times-Roman' : fontName;
  const bold = fam === 'times' ? 'Times-Bold' : `${fontName}-Bold`;
  const pagesText: string[][] = [];
  const streams = combos.map(({ rp, cp }, idx) => {
    const text: string[] = [];
    const ops: string[] = [];
    const cols = [
      ...(repeatLabels || cp === 0
        ? Array.from({ length: t.labelCols }, (_u, i) => i)
        : []),
      ...(colPages[cp] ?? []),
    ];
    let y = H - m.top;
    const put = (
      s: string,
      x: number,
      yy: number,
      b: boolean,
      right = false,
    ) => {
      const width = s.length * factor * fs;
      ops.push(
        `BT /${b ? 'F2' : 'F1'} ${fs.toFixed(2)} Tf ${(right ? x - width : x).toFixed(2)} ${yy.toFixed(2)} Td (${latin(s)}) Tj ET`,
      );
      text.push(s);
    };
    if (o.header) {
      put(fill(o.header, idx + 1), m.left, y - fs, true);
      y -= lineH * 1.5;
    }
    const drawLine = (cells: string[], b: boolean, numericFrom: number) => {
      let x = m.left;
      for (const c of cols) {
        const cw = px(c);
        const v = cells[c] ?? '';
        if (c >= numericFrom) put(v, x + cw - 0.4 * fs, y - fs, b, true);
        else put(v, x, y - fs, b);
        x += cw;
      }
      y -= lineH;
    };
    if (idx === 0 || repeatHdr || rp === 0)
      for (const h of t.headers) drawLine(h, true, t.labelCols);
    for (const i of rowPages[rp] ?? []) {
      const r = rows[i] as WarPivotGridExportRow;
      drawLine([...r.labels, ...r.formatted], r.kind !== 'value', t.labelCols);
    }
    if (o.footer) put(fill(o.footer, idx + 1), m.left, m.bottom, false);
    pagesText.push(text);
    return ops.join('\n');
  });
  // Objects: 1 catalog, 2 pages, 3 F1, 4 F2, then page+content pairs, then structure.
  const objs: string[] = [];
  const kids = streams.map((_s, i) => `${5 + i * 2} 0 R`);
  const structBase = 5 + streams.length * 2;
  objs[1] = `<< /Type /Catalog /Pages 2 0 R${o.tagged ? ` /MarkInfo << /Marked true >> /StructTreeRoot ${structBase} 0 R /Lang (${t.locale || 'en'})` : ''} >>`;
  objs[2] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${streams.length} >>`;
  objs[3] = `<< /Type /Font /Subtype /Type1 /BaseFont /${regular} /Encoding /WinAnsiEncoding >>`;
  objs[4] = `<< /Type /Font /Subtype /Type1 /BaseFont /${bold} /Encoding /WinAnsiEncoding >>`;
  streams.forEach((s, i) => {
    objs[5 + i * 2] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + i * 2} 0 R${o.tagged ? ' /StructParents 0' : ''} >>`;
    objs[6 + i * 2] = `<< /Length ${s.length} >>\nstream\n${s}\nendstream`;
  });
  if (o.tagged) {
    const dataRows = rows.length;
    const elems = [
      `<< /Type /StructElem /S /Table /P ${structBase} 0 R /K [${Array.from({ length: hdrN + dataRows }, (_u, i) => `${structBase + 2 + i} 0 R`).join(' ')}] /Alt (${latin(o.chartAltText ?? t.title)}) >>`,
    ];
    objs[structBase] = `<< /Type /StructTreeRoot /K ${structBase + 1} 0 R >>`;
    objs[structBase + 1] = elems[0] as string;
    for (let i = 0; i < hdrN + dataRows; i++) {
      const hdrRow = i < hdrN;
      const ncell = nCols;
      objs[structBase + 2 + i] =
        `<< /Type /StructElem /S /TR /P ${structBase + 1} 0 R /A << /O /Table /Scope ${hdrRow ? '/Column' : '/Row'} /Cells ${ncell} /Kind /${hdrRow ? 'TH' : 'TD'} >> >>`;
    }
  }
  let out = '%PDF-1.4\n';
  const offsets: number[] = [];
  for (let i = 1; i < objs.length; i++) {
    if (objs[i] === undefined) continue;
    offsets[i] = out.length;
    out += `${i} 0 obj\n${objs[i]}\nendobj\n`;
  }
  const xref = out.length;
  out += `xref\n0 ${objs.length}\n0000000000 65535 f \n`;
  for (let i = 1; i < objs.length; i++)
    out += `${String(offsets[i] ?? 0).padStart(10, '0')} 00000 n \n`;
  out += `trailer\n<< /Size ${objs.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  const bytes = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
  return {
    bytes,
    pages: total,
    pageWidth: W,
    pageHeight: H,
    fontSize: fs,
    columnPages: colPages.length,
    pagesText,
  };
}

/** Plain text of a PDF built here (for tests and previews). */
export function pdfText(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return s;
}

/** Splits `count` work items into chunks and reports progress; aborts on the signal. */
export async function chunked(
  count: number,
  chunk: number,
  signal: AbortSignal | undefined,
  onProgress: (fraction: number) => void,
  step: (from: number, to: number) => void,
): Promise<void> {
  const size = Math.max(1, chunk);
  onProgress(0);
  for (let i = 0; i < count; i += size) {
    if (signal?.aborted) throw new DOMException('Export aborted', 'AbortError');
    step(i, Math.min(count, i + size));
    onProgress(Math.min(1, (i + size) / Math.max(1, count)));
    await new Promise((r) => setTimeout(r, 0));
  }
  if (signal?.aborted) throw new DOMException('Export aborted', 'AbortError');
  onProgress(1);
}
