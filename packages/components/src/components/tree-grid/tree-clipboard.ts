import type { WarTreeGrid } from './war-tree-grid.js';
import { nodeState, treeRead, treeStr, type TreeNode } from './tree-model.js';
import type { TreeEditing } from './tree-editing.js';
import type { TreeEditingUi } from './tree-editing-ui.js';

export interface TreeClipNode {
  data: Record<string, unknown>;
  children: TreeClipNode[];
}
export interface TreeCopyPayload {
  text: string;
  tsv: string;
  json: string;
  count: number;
}
export interface TreePasteReport {
  created: string[];
  skipped: { reason: string; id?: string; field?: string; data?: unknown }[];
  applied: { id: string; field: string; value: unknown }[];
  invalid: { id: string; field: string; message: string }[];
  aborted: boolean;
}
const FORMAT = 'war-tree-grid/v1';

/** Hierarchy-aware copy and paste. */
export class TreeClipboard {
  lastReport: TreePasteReport | undefined;
  lastPayload: TreeCopyPayload | undefined;

  constructor(
    private readonly grid: WarTreeGrid,
    private readonly ed: TreeEditing,
    private readonly ui: TreeEditingUi,
  ) {}

  private get opt() {
    return this.ed.g.clipboard ?? {};
  }
  private leaves() {
    return this.grid.colsUi.cols.leaves();
  }
  private shown(id: string, col: string): string {
    const leaf = this.ed.leaf(col)!;
    const node = this.ed.node(id)!;
    const row = this.ed.viewRow(id, node.row);
    return this.ed.displayLocale(leaf.def)
      ? this.ed.format(leaf.def, this.ed.valueAt(id, col))
      : this.grid.colsUi.cols.text(leaf.def, row);
  }
  private plain(node: TreeNode): Record<string, unknown> {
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
  private copyRange(): TreeCopyPayload | undefined {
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
  private copyRows(): TreeCopyPayload | undefined {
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

  // ------------------------------------------------------------- paste

  parseText(text: string): TreeClipNode[] {
    const trimmed = text.trim();
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed) as {
          format?: string;
          nodes?: TreeClipNode[];
        };
        if (parsed.format === FORMAT && Array.isArray(parsed.nodes))
          return this.fresh(parsed.nodes);
      } catch {
        /* plain text */
      }
    }
    const lines = text.split(/\r?\n/).filter((l) => l.trim() !== '');
    const indents = lines.map((l) => /^[\t ]*/.exec(l)![0]);
    const hierarchy = this.opt.parseHierarchy !== false;
    let unit = 2;
    if (this.opt.indentDetection !== false) {
      const spaces = indents
        .filter((i) => i && !i.includes('\t'))
        .map((i) => i.length);
      const diffs = [...new Set(spaces)].sort((a, b) => a - b);
      unit = diffs.length
        ? Math.min(...diffs.map((d, i) => (i ? d - diffs[i - 1]! : d))) || 2
        : 2;
    }
    const fields = this.leaves().map((l) => this.ed.fieldOf(l.id));
    const nameField = this.ed.fieldOf(this.grid.treeField);
    const roots: TreeClipNode[] = [];
    const stack: { level: number; node: TreeClipNode }[] = [];
    lines.forEach((line, i) => {
      const ind = indents[i]!;
      const raw = hierarchy
        ? ind.includes('\t')
          ? ind.replace(/[^\t]/g, '').length
          : Math.floor(ind.length / unit)
        : 0;
      const parts = line.slice(ind.length).split('\t');
      const data: Record<string, unknown> = {};
      if (parts.length > 1)
        parts.forEach((p, k) => {
          if (fields[k]) data[fields[k]] = p;
        });
      else data[nameField] = parts[0];
      const level = Math.min(
        raw,
        stack.length ? stack[stack.length - 1]!.level + 1 : 0,
      );
      while (stack.length && stack[stack.length - 1]!.level >= level)
        stack.pop();
      const node: TreeClipNode = { data, children: [] };
      if (stack.length) stack[stack.length - 1]!.node.children.push(node);
      else roots.push(node);
      stack.push({ level, node });
    });
    return roots;
  }
  private fresh(nodes: TreeClipNode[]): TreeClipNode[] {
    const idField = this.grid.idField ?? 'id';
    const pf = this.grid.parentIdField ?? 'parentId';
    return nodes.map((n) => {
      const data = { ...n.data };
      delete data[idField];
      delete data[pf];
      return { data, children: this.fresh(n.children ?? []) };
    });
  }

  pasteNodes(
    payload: string | TreeClipNode[],
    targetId: string | null,
    options: { mode?: 'children' | 'siblings' } = {},
  ): TreePasteReport | undefined {
    const mode =
      options.mode ??
      (this.opt.pasteMode === 'siblings' ? 'siblings' : 'children');
    const nodes =
      typeof payload === 'string' ? this.parseText(payload) : payload;
    const detail = { nodes, targetId, mode };
    if (!this.ed.fire('before-paste', detail, true)) return undefined;
    const report: TreePasteReport = {
      created: [],
      skipped: [],
      applied: [],
      invalid: [],
      aborted: false,
    };
    const target = targetId ? this.ed.node(targetId) : undefined;
    const ed = this.ed;
    const make = (
      list: TreeClipNode[],
      parent: TreeNode | undefined,
      index: number | undefined,
    ): void => {
      list.forEach((n, i) => {
        const allowed = parent
          ? !ed.nodeReadOnly(parent) && (ed.g.canAddChild?.(parent) ?? true)
          : ed.g.allowRootInsert !== false;
        if (!allowed) {
          report.skipped.push({
            reason: 'permission',
            data: n.data,
            ...(parent ? { id: parent.id } : {}),
          });
          return;
        }
        const at = index === undefined ? undefined : index + i;
        const created = ed.addNode(parent, at, n.data, 'addChild');
        if (!created) {
          report.skipped.push({ reason: 'vetoed', data: n.data });
          return;
        }
        report.created.push(created.id);
        make(n.children, created, undefined);
      });
    };
    ed.batch(() => {
      if (mode === 'siblings' && target) {
        const list = target.parent
          ? nodeState(target.parent).children
          : this.grid.getRootNodes();
        make(
          detail.nodes,
          target.parent,
          [...list].findIndex((x) => x.id === target.id) + 1,
        );
      } else make(detail.nodes, target, undefined);
    });
    this.lastReport = report;
    this.ed.fire('paste', { ...report, mode });
    return report;
  }

  pasteCells(
    text: string,
    startId: string,
    startColumn: string,
    options: { policy?: 'abort' | 'skip' } = {},
  ): TreePasteReport | undefined {
    const ed = this.ed;
    const policy = options.policy ?? ed.g.pasteInvalidPolicy ?? 'skip';
    const values = text
      .replace(/\r?\n$/, '')
      .split(/\r?\n/)
      .map((l) => l.split('\t'));
    const detail = { values, startId, startColumn };
    if (!ed.fire('before-paste', detail, true)) return undefined;
    const rows = this.grid.getRows().filter((r) => r.kind === 'node');
    const cols = this.leaves().map((l) => l.id);
    const r0 = rows.findIndex((r) => r.key === startId);
    const c0 = cols.indexOf(startColumn);
    const report: TreePasteReport = {
      created: [],
      skipped: [],
      applied: [],
      invalid: [],
      aborted: false,
    };
    if (r0 < 0 || c0 < 0) return undefined;
    const todo: { id: string; col: string; value: unknown }[] = [];
    detail.values.forEach((line, dr) => {
      const row = rows[r0 + dr];
      if (!row) return;
      line.forEach((raw, dc) => {
        const col = cols[c0 + dc];
        if (!col) return;
        const field = ed.fieldOf(col);
        if (!ed.editable(row.key, col)) {
          report.skipped.push({
            id: row.key,
            field,
            reason: ed.nodeReadOnly(row.node) ? 'permission' : 'readonly',
          });
          return;
        }
        const parsed = this.ui.parse(row.key, col, raw);
        if ('error' in parsed) {
          report.invalid.push({ id: row.key, field, message: parsed.error });
          return;
        }
        const issue = ed.validateSync(row.key, col, parsed.value);
        if (issue && issue.severity === 'error') {
          report.invalid.push({ id: row.key, field, message: issue.message });
          return;
        }
        todo.push({ id: row.key, col, value: parsed.value });
      });
    });
    if (policy === 'abort' && report.invalid.length) report.aborted = true;
    else
      ed.batch(() => {
        for (const t of todo)
          if (ed.writeCell(t.id, t.col, t.value))
            report.applied.push({
              id: t.id,
              field: ed.fieldOf(t.col),
              value: t.value,
            });
      });
    this.lastReport = report;
    ed.fire('paste', { ...report, mode: 'overwrite' });
    return report;
  }

  // ---------------------------------------------------------- keyboard

  onKeydown(event: KeyboardEvent): boolean {
    if (!this.ed.g.clipboard) return false;
    const mod = event.ctrlKey || event.metaKey;
    if (!mod) return false;
    const t = event.target as HTMLElement;
    if (t.closest('input,select,textarea')) return false;
    const row = t.closest<HTMLElement>('.row[data-key]');
    if (!row) return false;
    const key = event.key.toLowerCase();
    if (key === 'c' && this.opt.copy !== false) {
      if (this.copySelection()) {
        event.preventDefault();
        return true;
      }
      return false;
    }
    if (
      key === 'v' &&
      this.opt.paste !== false &&
      navigator.clipboard?.readText
    ) {
      event.preventDefault();
      const id = row.dataset['key']!;
      const col =
        t.closest<HTMLElement>('.cell[data-field]')?.dataset['field'] ??
        this.grid.treeField;
      void navigator.clipboard.readText().then((text) => {
        if (this.opt.pasteMode === 'overwrite') this.pasteCells(text, id, col);
        else this.pasteNodes(text, id);
      });
      return true;
    }
    return false;
  }
}

void treeRead;
void treeStr;
