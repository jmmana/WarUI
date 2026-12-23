import {
  type TreePasteReport,
  type TreeCopyPayload,
  FORMAT,
  type TreeClipNode,
} from './tree-clipboard-types.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import type { TreeEditing } from './tree-editing.js';
import type { TreeEditingUiParse } from './tree-editing-ui-parse.js';
import { type TreeNode, nodeState } from './tree-model.js';

/** Copy side of the clipboard: builds the payload of a range or of rows. */
export abstract class TreeClipboardCopy {
  lastReport: TreePasteReport | undefined;

  lastPayload: TreeCopyPayload | undefined;

  constructor(
    protected readonly grid: WarTreeGrid,
    protected readonly ed: TreeEditing,
    protected readonly ui: TreeEditingUiParse,
  ) {}

  protected get opt() {
    return this.ed.g.clipboard ?? {};
  }

  protected leaves() {
    return this.grid.colsUi.cols.leaves();
  }

  protected shown(id: string, col: string): string {
    const leaf = this.ed.leaf(col)!;
    const node = this.ed.node(id)!;
    const row = this.ed.viewRow(id, node.row);
    return this.ed.displayLocale(leaf.def)
      ? this.ed.format(leaf.def, this.ed.valueAt(id, col))
      : this.grid.colsUi.cols.text(leaf.def, row);
  }

  protected plain(node: TreeNode): Record<string, unknown> {
    const out = { ...(node.row as Record<string, unknown>) };
    delete out[this.grid.childrenField ?? 'children'];
    return out;
  }

  copySelection(
    options: { range?: boolean } = {},
  ): TreeCopyPayload | undefined {
    const ranges = this.grid.selection.getSelectedRanges();
    const useRange =
      options.range ??
      (ranges.length > 0 && this.grid.getSelectedKeys().length === 0);
    const payload = useRange ? this.copyRange() : this.copyRows();
    if (!payload) return undefined;
    const detail = { payload };
    if (!this.ed.fire('before-copy', detail, true)) return undefined;
    this.lastPayload = detail.payload;
    this.ed.fire('copy', {
      count: detail.payload.count,
      text: detail.payload.text,
      kind: useRange ? 'range' : 'rows',
    });
    const formats = this.opt.formats ?? ['text'];
    const best =
      formats.includes('json') && !formats.includes('text')
        ? detail.payload.json
        : detail.payload.text;
    try {
      void navigator.clipboard?.writeText(best).catch(() => undefined);
    } catch {
      /* clipboard unavailable */
    }
    return detail.payload;
  }

  protected copyRange(): TreeCopyPayload | undefined {
    const range = this.grid.selection.getSelectedRanges()[0];
    if (!range) return undefined;
    const rows = this.grid.getRows().filter((r) => r.kind === 'node');
    const cols = this.leaves().map((l) => l.id);
    const r1 = rows.findIndex((r) => r.key === range.start.rowKey);
    const r2 = rows.findIndex((r) => r.key === range.end.rowKey);
    const c1 = cols.indexOf(range.start.columnId);
    const c2 = cols.indexOf(range.end.columnId);
    if (r1 < 0 || r2 < 0 || c1 < 0 || c2 < 0) return undefined;
    const lines: string[] = [];
    if (this.opt.includeHeaders)
      lines.push(
        cols
          .slice(Math.min(c1, c2), Math.max(c1, c2) + 1)
          .map((c) => this.ed.leaf(c)?.def.header ?? c)
          .join('\t'),
      );
    for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++)
      lines.push(
        cols
          .slice(Math.min(c1, c2), Math.max(c1, c2) + 1)
          .map((c) => this.shown(rows[r]!.key, c))
          .join('\t'),
      );
    const tsv = lines.join('\n');
    return {
      text: tsv,
      tsv,
      json: JSON.stringify({ format: FORMAT, nodes: [] }),
      count: lines.length,
    };
  }

  protected copyRows(): TreeCopyPayload | undefined {
    const picked = new Set(this.grid.getSelectedKeys());
    if (picked.size === 0) return undefined;
    const withKids = this.opt.includeDescendants === true;
    const unit = this.opt.indentFormat === 'tabs' ? '\t' : '  ';
    const tree = this.grid.treeField;
    const cols = this.leaves().map((l) => l.id);
    const lines: string[] = [];
    const tsvLines: string[] = [];
    let count = 0;
    const build = (
      node: TreeNode,
      depth: number,
      inherited: boolean,
    ): TreeClipNode[] => {
      const take = picked.has(node.id) || (withKids && inherited);
      if (!take)
        return nodeState(node).children.flatMap((c) => build(c, depth, false));
      count++;
      lines.push(unit.repeat(depth) + this.shown(node.id, tree));
      tsvLines.push(
        cols
          .map((c, i) =>
            c === tree
              ? unit.repeat(depth) + this.shown(node.id, c)
              : this.shown(node.id, c) || (i ? '' : ''),
          )
          .join('\t'),
      );
      const kids = nodeState(node).children.flatMap((c) =>
        build(c, depth + 1, withKids),
      );
      return [{ data: this.plain(node), children: kids }];
    };
    const nodes = this.grid.getRootNodes().flatMap((r) => build(r, 0, false));
    if (this.opt.includeHeaders)
      tsvLines.unshift(
        cols.map((c) => this.ed.leaf(c)?.def.header ?? c).join('\t'),
      );
    return {
      text: lines.join('\n'),
      tsv: tsvLines.join('\n'),
      json: JSON.stringify({ format: FORMAT, nodes }),
      count,
    };
  }
}
