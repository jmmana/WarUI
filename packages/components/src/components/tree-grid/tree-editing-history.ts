import { ck, same } from './tree-editing-support.js';
import type { TreeChangeSet, TreeChange, Entry } from './tree-editing-types.js';
import { TreeEditingBase } from './tree-editing-base.js';

/** Dirty tracking, change sets and undo history. */
export abstract class TreeEditingHistory extends TreeEditingBase {
  // ------------------------------------------------------ dirty tracking

  protected notifyDirty(): void {
    const d = this.isDirty();
    if (d !== this.lastDirty) {
      this.lastDirty = d;
      this.fire('dirty-state-change', { dirty: d });
    }
    this.bump();
  }

  isDirty(): boolean {
    return (
      this.changes.size > 0 || this.added.size > 0 || this.deleted.length > 0
    );
  }

  hasPendingChanges(): boolean {
    return this.mode === 'batch' && this.changes.size > 0;
  }

  getDirtyNodes(): string[] {
    const out = new Set<string>();
    for (const c of this.changes.values()) out.add(c.id);
    for (const a of this.added) out.add(a);
    return [...out];
  }

  dirtyAncestors(): Set<string> {
    const out = new Set<string>();
    for (const id of this.getDirtyNodes())
      for (let n = this.node(id)?.parent; n; n = n.parent) out.add(n.id);
    return out;
  }

  isCellDirty(id: string, col: string): boolean {
    return this.changes.has(ck(id, col));
  }

  getChangeSet(): TreeChangeSet {
    return {
      added: [...this.added].map((id) => ({ id, parentId: this.parentId(id) })),
      updated: [...this.changes.values()].map((c) => ({
        ...c,
        parentId: this.parentId(c.id),
      })),
      deleted: this.deleted.map((d) => ({ ...d })),
    };
  }

  getPendingChanges(): TreeChange[] {
    return [...this.changes.values()].map((c) => ({ ...c }));
  }

  markClean(): void {
    this.changes.clear();
    this.added.clear();
    this.deleted = [];
    this.notifyDirty();
  }

  protected track(
    id: string,
    col: string,
    oldValue: unknown,
    newValue: unknown,
  ): void {
    if (this.g.trackChanges === false && this.mode !== 'batch') return;
    const key = ck(id, col);
    const prev = this.changes.get(key);
    const original = prev ? prev.oldValue : oldValue;
    if (same(original, newValue)) this.changes.delete(key);
    else
      this.changes.set(key, {
        id,
        field: this.fieldOf(col),
        oldValue: original,
        newValue,
      });
  }


  // -------------------------------------------------------------- history

  get history_enabled(): boolean {
    return this.g.undoRedo?.enabled !== false;
  }

  protected push(entry: Entry): void {
    if (!this.history_enabled) return;
    const group = this.tx[this.tx.length - 1];
    if (group) {
      group.push(entry);
      return;
    }
    this.history.length = this.cursor;
    this.history.push(entry);
    const limit = this.g.undoRedo?.limit ?? 100;
    while (this.history.length > limit) this.history.shift();
    this.cursor = this.history.length;
    this.fire('history-change', this.historyState());
  }

  historyState() {
    return {
      canUndo: this.canUndo(),
      canRedo: this.canRedo(),
      size: this.history.length,
    };
  }

  beginTransaction(): void {
    this.tx.push([]);
  }

  endTransaction(): void {
    const group = this.tx.pop();
    if (!group || group.length === 0) return;
    this.push({
      undo: () => [...group].reverse().forEach((e) => e.undo()),
      redo: () => group.forEach((e) => e.redo()),
    });
  }

  /** Runs `fn` as one history step. */
  batch<T>(fn: () => T): T {
    this.beginTransaction();
    try {
      return fn();
    } finally {
      this.endTransaction();
    }
  }

  canUndo(): boolean {
    return this.history_enabled && this.cursor > 0;
  }

  canRedo(): boolean {
    return this.history_enabled && this.cursor < this.history.length;
  }

  undo(): boolean {
    if (!this.canUndo()) return false;
    this.history[--this.cursor]!.undo();
    this.fire('history-change', this.historyState());
    return true;
  }

  redo(): boolean {
    if (!this.canRedo()) return false;
    this.history[this.cursor++]!.redo();
    this.fire('history-change', this.historyState());
    return true;
  }

  clearHistory(): void {
    this.history = [];
    this.cursor = 0;
    this.fire('history-change', this.historyState());
  }
}
