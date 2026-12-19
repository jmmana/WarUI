import type { TreeClipNode, TreePasteReport } from './tree-clipboard-types.js';
import { type TreeNode, nodeState, type TreeRow, treeRead, treeStr } from './tree-model.js';
import type { TreeEditing } from './tree-editing.js';
import { TreeClipboardParse } from './tree-clipboard-parse.js';


/** Hierarchy-aware copy and paste. */
export class TreeClipboard extends TreeClipboardParse {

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
    this.applyNodePaste(targetId, report, mode, detail);
    this.ed.fire('paste', { ...report, mode });
    return report;
  }


  /** Inserts the pasted nodes under the target and builds the report. */
  private applyNodePaste(targetId: string | null, report: TreePasteReport, mode: string, detail: { nodes: TreeClipNode[]; targetId: string | null; mode: "children" | "siblings"; }) {
    const target = targetId ? this.ed.node(targetId) : undefined;
    const ed = this.ed;
    const make = (
      list: TreeClipNode[],
      parent: TreeNode | undefined,
      index: number | undefined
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
          [...list].findIndex((x) => x.id === target.id) + 1
        );
      } else make(detail.nodes, target, undefined);
    });
    this.lastReport = report;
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
    this.applyCellPaste(detail, rows, r0, cols, c0, ed, report, policy);
    return report;
  }


  /** Applies the pasted cell values and fires the paste event. */
  private applyCellPaste(detail: { values: string[][]; startId: string; startColumn: string; }, rows: TreeRow[], r0: number, cols: string[], c0: number, ed: TreeEditing, report: TreePasteReport, policy: string) {
    const todo: { id: string; col: string; value: unknown; }[] = [];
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

export type { TreeClipNode, TreeCopyPayload, TreePasteReport } from './tree-clipboard-types.js';
