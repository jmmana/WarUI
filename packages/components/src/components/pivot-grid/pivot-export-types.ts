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
