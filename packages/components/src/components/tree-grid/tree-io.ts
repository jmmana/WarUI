/**
 * Export of war-tree-grid (A10): CSV, JSON, Excel, text and adapter formats,
 * scopes, hierarchy columns, formula protection, lifecycle hooks, progress
 * and cancellation.
 */
import { EXPORT_ALIASES, treeAliasPick } from './tree-aliases.js';
import { html, type TemplateResult } from 'lit';
import type { WarTreeGrid } from './war-tree-grid.js';
import type { TreeNode } from './tree-model.js';
import type { TreeColumnDef } from './tree-columns.js';
import type { TreeCsvFormat, TreeXlsxStyle } from './tree-io-core.js';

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

export interface Col {
  id: string;
  field: string;
  def: TreeColumnDef;
  header: string;
}

export class TreeIo {
  /** Exports run one at a time; a second one waits for the first. */
  protected running: Promise<void> | undefined;
  protected readonly state: {
    epoch: number;
    adapters: Map<string, TreeExportAdapter>;
  };
  lastResult: TreeExportResult | undefined;
  lastWarnings: string[] = [];
  announcement = '';

  constructor(
    protected readonly grid: WarTreeGrid,
    source?: TreeIo,
  ) {
    this.state = source?.state ?? { epoch: 0, adapters: new Map() };
  }
  protected get g(): WarTreeGrid & TreeIoProps {
    return this.grid;
  }
  protected fire(name: string, detail: unknown, cancelable = false): boolean {
    return (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit(name, detail, { cancelable });
  }
  dispose(): void {
    this.state.epoch++;
  }

  renderLive(): TemplateResult {
    return html`<div class="sr-only" role="status" aria-live="polite">
      ${this.announcement}
    </div>`;
  }

  get generation(): number {
    return this.state.epoch;
  }

  export(format: TreeExportFormat, options?: TreeExportOptions): TreeExportJob {
    return this.grid.export(format, options);
  }

  exportCsv(options?: TreeExportOptions): TreeExportJob<string | Blob> {
    return this.grid.exportCsv(options);
  }

  exportJson(options?: TreeExportOptions): TreeExportJob<string | Blob> {
    return this.grid.exportJson(options);
  }

  exportExcel(options?: TreeExportOptions): TreeExportJob<Blob> {
    return this.grid.exportExcel(options);
  }

  exportPdf(options?: TreeExportOptions): TreeExportJob<Blob> {
    return this.grid.exportPdf(options);
  }

  registerExportAdapter(format: string, adapter: TreeExportAdapter): void {
    this.state.adapters.set(format, adapter);
  }

  // ------------------------------------------------------------- rows/columns

  protected opts(o?: TreeExportOptions): TreeExportOptions {
    return {
      ...this.g.exportOptions,
      ...(treeAliasPick(this.grid, EXPORT_ALIASES) as TreeExportOptions),
      ...o,
    };
  }

  protected columns(o: TreeExportOptions, warn: (m: string) => void): Col[] {
    const cols = this.grid.colsUi.cols;
    const all = cols.leaves(true);
    const shown = new Set(cols.leaves().map((l) => l.id));
    let picked = all;
    if (o.columns?.length) {
      picked = [];
      for (const token of o.columns) {
        const hit = all.find((l) => l.id === token || l.field === token);
        if (hit) picked.push(hit);
        else warn(`exportColumns references unknown field "${token}"`);
      }
    } else if (!o.includeHiddenColumns)
      picked = all.filter((l) => shown.has(l.id));
    return picked
      .filter((l) => l.def.exportable !== false)
      .map((l) => ({
        id: l.id,
        field: l.field,
        def: l.def,
        header: l.def.exportHeader ?? l.def.header ?? l.field,
      }));
  }

  private depthFirst(
    pred?: (n: TreeNode) => boolean,
    from: readonly TreeNode[] = this.grid.getRootNodes(),
  ): TreeNode[] {
    const out: TreeNode[] = [];
    const walk = (n: TreeNode) => {
      if (n.filler) return;
      if (!pred || pred(n)) out.push(n);
      for (const c of n.children) walk(c);
    };
    for (const r of from) walk(r);
    return out;
  }

  /** The nodes of a scope, depth first, as the export writes them. */
  collect(o: TreeExportOptions): TreeNode[] {
    const scope = o.scope ?? 'all';
    if (scope === 'visible')
      return this.grid
        .getRows()
        .filter((r) => r.kind === 'node' && !r.node.filler)
        .map((r) => r.node);
    if (scope === 'filtered') {
      const view = this.grid.query.view();
      const vis = view?.visible;
      return vis ? this.depthFirst((n) => vis.has(n.id)) : this.depthFirst();
    }
    if (scope === 'selected') {
      const ids = new Set(this.grid.getSelectedKeys({ includeHidden: true }));
      const keep = new Set(ids);
      for (const id of ids) {
        if (o.includeDescendantsOfSelected)
          this.grid.walkSubtree(id, (n) => {
            keep.add(n.id);
          });
        if (o.includeAncestorsOfSelected)
          for (const a of this.grid.getAncestors(id)) keep.add(a.id);
      }
      return this.depthFirst((n) => keep.has(n.id));
    }
    return this.depthFirst();
  }

  getExportRows(
    scope?: TreeExportScope,
    options?: TreeExportOptions,
  ): TreeExportRow[] {
    const o = { ...this.opts(options), ...(scope ? { scope } : {}) };
    const nodes = this.collect(o);
    const inSet = new Set(nodes.map((n) => n.id));
    return nodes.map((node) => {
      let p = node.parent;
      while (p && !inSet.has(p.id)) p = p.parent;
      return { id: node.id, node, level: node.level, parentId: p?.id ?? null };
    });
  }
}
