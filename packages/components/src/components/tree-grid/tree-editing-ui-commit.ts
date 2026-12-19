import { ck, type TreeValidationIssue, type TreeEditing } from './tree-editing.js';
import { TreeEditingUiSession } from './tree-editing-ui-session.js';

/** Committing cell, row and batch edits. */
export abstract class TreeEditingUiCommit extends TreeEditingUiSession {
  /** Commits the open cell editor. Resolves false when it stays open. */
  commitCell(): boolean | Promise<boolean> {
    const ed = this.ed;
    const cell = ed.cell;
    if (!cell) return true;
    const { id, col } = cell;
    const key = ck(id, col);
    const raw = ed.drafts.get(key);
    const parsed = this.parse(id, col, raw);
    if ('error' in parsed) return this.reject(id, col, parsed.error, raw);
    const old = ed.valueAt(id, col);
    const detail = {
      ...this.base(id, col),
      oldValue: old,
      newValue: parsed.value,
      setValue(v: unknown) {
        detail.newValue = v;
      },
    };
    if (!ed.fire('before-edit-commit', detail, true)) return false;
    if (this.grid.apiState.guard('editCommit', detail, id) !== true)
      return false;
    const value = detail.newValue;
    const result = ed.validateValue(id, col, value);
    const finish = (issue: TreeValidationIssue | undefined): boolean => {
      if (ed.blocking(issue)) {
        ed.bump();
        return false;
      }
      if (!ed.cell || ed.cell.id !== id || ed.cell.col !== col) return false;
      this.close(id);
      ed.writeCell(id, col, value);
      ed.revalidateAfterEdit(id);
      this.refocus(id, col);
      const out = { ...this.base(id, col), oldValue: old, newValue: value };
      ed.fire('cell-edit-commit', out);
      ed.fire('edit-commit', out);
      return true;
    };
    if (result instanceof Promise) {
      if (this.g.commitWhilePending === true) {
        const issue = ed.issues.get(key);
        void result;
        return finish(issue);
      }
      return result.then(finish);
    }
    return finish(result);
  }

  protected reject(
    id: string,
    col: string,
    message: string,
    value: unknown,
  ): false {
    const ed = this.ed;
    const issue: TreeValidationIssue = {
      id,
      path: ed.pathOf(id),
      field: ed.fieldOf(col),
      message,
      severity: 'error',
      kind: 'invalid',
      scope: 'cell',
    };
    ed.issues.set(ck(id, col), issue);
    ed.fire('validation-fail', { ...issue, value });
    ed.bump();
    return false;
  }


  commitRow(id: string): boolean | Promise<boolean> {
    const ed = this.ed;
    const row = ed.rows.get(id);
    if (!row) return true;
    var {
      waits,
      blocked,
      finish,
    }: {
      waits: Promise<TreeValidationIssue | undefined>[];
      blocked: boolean;
      finish: () => boolean;
    } = this.collectRowChanges(row, id, ed);
    if (waits.length)
      return Promise.all(waits).then((issues) => {
        if (issues.some((i) => ed.blocking(i))) blocked = true;
        return finish();
      });
    return finish();
  }


  /** Collects the changed cells of a row and the first invalid one. */
  protected collectRowChanges(
    row: Map<string, unknown>,
    id: string,
    ed: TreeEditing,
  ) {
    const changes: Record<string, { oldValue: unknown; newValue: unknown }> =
      {};
    const next = new Map<string, unknown>();
    const waits: Promise<TreeValidationIssue | undefined>[] = [];
    let blocked = false;
    for (const col of row.keys()) {
      const parsed = this.parse(id, col, ed.drafts.get(ck(id, col)));
      if ('error' in parsed) {
        this.reject(id, col, parsed.error, ed.drafts.get(ck(id, col)));
        blocked = true;
        continue;
      }
      const issue = ed.validateValue(id, col, parsed.value);
      if (issue instanceof Promise) waits.push(issue);
      else if (ed.blocking(issue)) blocked = true;
      next.set(col, parsed.value);
    }
    const finish = (): boolean => {
      if (blocked || !ed.rows.has(id)) {
        ed.bump();
        return false;
      }
      const detail = { ...this.base(id), changes };
      for (const [col, v] of next) {
        const old = ed.valueAt(id, col);
        if (!Object.is(old, v))
          changes[ed.fieldOf(col)] = { oldValue: old, newValue: v };
      }
      if (!ed.fire('before-edit-commit', detail, true)) return false;
      const first = [...row.keys()][0]!;
      this.close(id);
      ed.batch(() => {
        for (const [col, v] of next) ed.writeCell(id, col, v);
      });
      ed.revalidateAfterEdit(id);
      this.refocus(id, first);
      ed.fire('row-edit-commit', detail);
      ed.fire('edit-commit', detail);
      return true;
    };
    return { waits, blocked, finish };
  }


  // ---------------------------------------------------------------- batch

  saveBatch(): boolean {
    const ed = this.ed;
    if (ed.mode !== 'batch' || ed.changes.size === 0) return false;
    const changes = ed.getPendingChanges();
    const items = [...ed.changes.values()];
    ed.beginTransaction();
    ed.changes.clear();
    const rows: unknown[] = [];
    for (const c of items) {
      const node = ed.node(c.id);
      if (!node) continue;
      const row = node.row as Record<string, unknown>;
      const prior = row[c.field];
      row[c.field] = c.newValue;
      rows.push(row);
      void prior;
    }
    this.grid.applyTransaction({ update: rows });
    ed.endTransaction();
    ed.fire('batch-save', { changes });
    ed.bump();
    return true;
  }

  discardBatch(): boolean {
    const ed = this.ed;
    if (ed.changes.size === 0) return false;
    const changes = ed.getPendingChanges();
    ed.changes.clear();
    ed.fire('batch-discard', { changes });
    ed.bump();
    return true;
  }

  protected announce(id: string, col: string): void {
    this.ed.announcement = `Row ${this.label(id)}, column ${this.header(col)}`;
    this.ed.bump();
  }

  protected afterCommit(
    result: boolean | Promise<boolean>,
    then: () => void,
  ): void {
    if (result instanceof Promise) void result.then((ok) => ok && then());
    else if (result) then();
  }
}
