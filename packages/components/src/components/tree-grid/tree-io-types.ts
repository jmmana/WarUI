import type { TreeColumnDef } from './tree-columns.js';
import type { TreeCsvFormat, TreeXlsxStyle } from './tree-io-core.js';
import type { TreeNode } from './tree-model.js';

export type TreeExportFormat =
  'csv' | 'json' | 'xlsx' | 'txt' | 'pdf' | (string & {});

export type TreeExportScope = 'all' | 'visible' | 'filtered' | 'selected';

export type TreeHierarchyMode =
  'indent' | 'level' | 'parentId' | 'path' | 'none';

export type TreeExportErrorCode =
  | 'cancelled'
  | 'empty-selection'
  | 'row-limit'
  | 'invalid-option'
  | 'formatter-error'
  | 'async-callback'
  | 'destroyed'
  | 'adapter-missing'
  | 'adapter-version'
  | 'adapter-error'
  | 'circular-reference'
  | 'worker-error'
  | 'unknown-format';


export class TreeExportError extends Error {
  constructor(
    readonly code: TreeExportErrorCode,
    message: string,
    readonly detail: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = 'TreeExportError';
  }
}


export interface TreeExportCellContext {
  value: unknown;
  row: unknown;
  column: TreeColumnDef;
  format: string;
  rowId: string;
}


export interface TreeExportOptions {
  fileName?: string;
  download?: boolean;
  includeHeader?: boolean;
  scope?: TreeExportScope;
  includeAncestorsOfSelected?: boolean;
  includeDescendantsOfSelected?: boolean;
  hierarchyMode?: TreeHierarchyMode | readonly TreeHierarchyMode[];
  indentString?: string;
  pathSeparator?: string;
  levelColumnHeader?: string;
  idField?: string;
  parentIdField?: string;
  columns?: readonly string[];
  valueMode?: 'raw' | 'formatted';
  includeHiddenColumns?: boolean;
  csv?: TreeCsvFormat;
  sanitizeFormulas?: boolean;
  sanitizePrefix?: string;
  sanitizeExemptColumns?: readonly string[];
  jsonShape?: 'nested' | 'flat';
  childrenKey?: string;
  jsonIndent?: number;
  includeRowMeta?: boolean;
  keepEmptyChildren?: boolean;
  sheetName?: string;
  excelDateFormat?: string;
  excelOutline?: boolean;
  excelOutlineMirrorCollapse?: boolean;
  excelSummaryPosition?: 'above' | 'below';
  excelMaxOutlineLevel?: number;
  excelHeaderStyle?: TreeXlsxStyle;
  excelFreezeHeader?: boolean;
  excelAutoWidth?: boolean;
  excelIndentTreeColumn?: boolean;
  excelRowStyle?: (row: unknown, level: number) => TreeXlsxStyle | undefined;
  exportAggregates?: 'none' | 'values' | 'formulas';
  exportGrandTotal?: boolean | string;
  /**
   * 'above' (default) writes a group's aggregates into the group row; 'below'
   * adds a summary row after the group's last descendant instead. Flat
   * formats only: nested JSON keeps the aggregates in the group row.
   */
  aggregateRowPosition?: 'above' | 'below';
  /** Label of a summary row; the group label is appended. Default 'Total'. */
  aggregateRowLabel?: string;
  processCellCallback?: (context: TreeExportCellContext) => unknown;
  processRowCallback?: (context: {
    row: unknown;
    rowId: string;
    cells: unknown[];
  }) => unknown[] | undefined;
  prependContent?: string;
  appendContent?: string;
  /** Run CSV, JSON and Excel generation in a worker; 'auto' uses workerThreshold. */
  exportInWorker?: boolean | 'auto';
  /** Rows from which 'auto' uses a worker. Default 50000. */
  workerThreshold?: number;
  /** Creates the worker (for a strict Content-Security-Policy or a bundler URL). */
  exportWorkerFactory?: () => Worker;
  chunkSize?: number;
  signal?: AbortSignal;
  pdfOrientation?: 'portrait' | 'landscape';
  pdfPageSize?: string;
  pdfIndentPerLevel?: number;
  title?: string;
}


export interface TreeExportRow {
  id: string;
  node: TreeNode;
  level: number;
  parentId: string | null;
}


export interface TreeExportModelColumn {
  id: string;
  field: string;
  header: string;
  type: string;
  align: string;
}

export interface TreeExportDocumentModel {
  version: 1;
  title: string;
  columns: TreeExportModelColumn[];
  rows: {
    id: string;
    parentId: string | null;
    level: number;
    cells: string[];
  }[];
  options: Record<string, unknown>;
}

export interface TreeExportAdapter {
  /** The model version this adapter understands. */
  modelVersion?: number;
  render(
    model: TreeExportDocumentModel,
    options: Record<string, unknown>,
  ): Blob | Uint8Array | Promise<Blob | Uint8Array>;
}


export interface TreeExportResult {
  format: string;
  fileName: string;
  rowCount: number;
  byteSize: number;
  warnings: string[];
  workerUsed: boolean;
  blob: Blob;
  text?: string;
}


export type TreeExportJob<T = TreeExportResult> = Promise<T> & {
  cancel(): void;
};


export interface TreeIoProps {
  exportOptions?: TreeExportOptions;
}
