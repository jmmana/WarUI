import type { Col, TreeExportRow } from '../../tree-io.js';

/** Aggregate value of a group row, with its Excel formula when requested. */
export interface ExportAggEntry {
  value: unknown;
  formula?: string;
}

/** Grand total row of an export: a caption and one optional cell per column. */
export interface ExportTotal {
  caption: string;
  cells: (ExportAggEntry | undefined)[];
}

/** The export model built from the grid rows, shared by every renderer. */
export interface ExportBuild {
  rows: TreeExportRow[];
  cols: Col[];
  values: unknown[][];
  headers: string[];
  lead: string[];
  leadVals: ((r: TreeExportRow) => unknown)[];
  indent: boolean;
  indentStr: string;
  treeIdx: number;
  parentAgg: Map<string, ExportAggEntry>;
  total: ExportTotal | undefined;
  formulas: boolean;
  sanitize: boolean;
  prefix: string;
  exempt: Set<string>;
  selected: Set<string>;
  labelOf: (id: string) => string;
  pathOf: (r: TreeExportRow) => string;
  raw: boolean;
  lastDesc: (i: number) => number;
}

/** What a renderer returns: the payload, its text form and the worker flag. */
export interface ExportRendered {
  data: string | Uint8Array | Blob;
  text?: string;
  worker: boolean;
}
