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

export const utf8 = (s: string): Uint8Array => new TextEncoder().encode(s);

export function isNumber(v: unknown): v is number {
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

/** ARGB text of a colour parsed to channels; the sheet format uses 8 hex digits. */
export const argb = (r: number, g: number, b: number): string =>
  'FF' +
  [r, g, b]
    .map((x) => Math.round(x).toString(16).toUpperCase().padStart(2, '0'))
    .join('');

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
  type: string;
  operator?: string;
  value?: number;
  value2?: number;
}

export interface WarPivotGridPdfBuild {
  bytes: Uint8Array;
  pages: number;
  pageWidth: number;
  pageHeight: number;
  fontSize: number;
  columnPages: number;
  pagesText: string[][];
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
