/**
 * Export of war-tree-grid (A10): CSV, JSON, Excel, text and adapter formats,
 * scopes, hierarchy columns, formula protection, lifecycle hooks, progress
 * and cancellation.
 */
import type { TreeColumnDef } from './tree-columns.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import { type TemplateResult, html } from 'lit';
import { treeAliasPick, EXPORT_ALIASES } from './tree-aliases.js';
import type { TreeNode } from './tree-model.js';
import type { TreeExportAdapter, TreeExportResult, TreeIoProps, TreeExportFormat, TreeExportOptions, TreeExportJob, TreeExportScope, TreeExportRow } from './tree-io-types.js';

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
export type { TreeExportFormat, TreeExportScope, TreeHierarchyMode, TreeExportErrorCode, TreeExportCellContext, TreeExportOptions, TreeExportRow, TreeExportModelColumn, TreeExportDocumentModel, TreeExportAdapter, TreeExportResult, TreeExportJob, TreeIoProps } from './tree-io-types.js';
export { TreeExportError } from './tree-io-types.js';
