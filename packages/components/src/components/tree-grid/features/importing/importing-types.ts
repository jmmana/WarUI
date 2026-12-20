import type { TreeImportIssue } from '../../tree-io-core.js';

export interface TreeImportOptions {
  shape?: 'auto' | 'nested' | 'flat';
  mode?: 'replace' | 'merge' | 'append';
  childrenKey?: string;
  idField?: string;
  parentIdField?: string;
  fieldMap?: Record<string, string>;
  deleteMissing?: boolean;
  orphanPolicy?: 'root' | 'reject';
  hierarchyMode?: 'parentId' | 'level' | 'indent' | 'path';
  delimiter?: 'auto' | (string & {});
  hasHeader?: boolean;
  columnMap?: Record<string, string>;
  pathSeparator?: string;
  indentString?: string;
  levelColumnHeader?: string;
  validation?: 'strict' | 'skipInvalid' | 'flag';
  locale?: string;
  dateFormats?: readonly string[];
}

export interface TreeImportReport {
  inserted: number;
  updated: number;
  skipped: number;
  errors: number;
  issues: TreeImportIssue[];
  shape?: 'nested' | 'flat';
  delimiter?: string;
  hierarchyMode?: string;
  applied: boolean;
  aborted: boolean;
}

export interface TreeImportPreview extends TreeImportReport {
  rows: {
    id: string;
    parentId: string | null;
    level: number;
    data: Record<string, unknown>;
  }[];
}

export class TreeImportError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly line = 0,
    readonly column = 0,
  ) {
    super(message);
    this.name = 'TreeImportError';
  }
}

export interface Plan {
  rows: Resolved[];
  report: TreeImportReport;
}
export interface Resolved {
  id: string;
  parentId: string | null;
  level: number;
  data: Record<string, unknown>;
  line: number;
}
