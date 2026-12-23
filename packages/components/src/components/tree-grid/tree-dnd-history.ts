import type { TreeNode } from './tree-model.js';
import type { TreeMoveRecord, TreeMoveSource } from './tree-dnd-types.js';
import { TreeDndMove } from './tree-dnd-move.js';

/** Move records, batching, undo and redo. */
export abstract class TreeDndHistory extends TreeDndMove {
  protected label(n: TreeNode): string {
    const f = this.grid.fieldsInOrder()[0] ?? 'name';
    const v = (n.row as Record<string, unknown>)[f];
    return typeof v === 'string' || typeof v === 'number' ? String(v) : n.id;
  }

  protected emitMoved(moves: TreeMoveRecord[], source: TreeMoveSource): void {
    if (this.batchDepth > 0) {
      this.batchMoves_.push(...moves);
      return;
    }
    if (moves.length === 1) {
      const m = moves[0]!;
      this.fire('node-moved', { ...m, source });
    }
    this.fire('nodes-moved', { moves, source });
  }

  /** Puts moved nodes back, in reverse order. */
  protected restore(moves: TreeMoveRecord[]): void {
    for (const m of [...moves].reverse()) {
      const n = this.node(m.id);
      if (!n) continue;
      this.grid.applyTransaction({
        move: [{ id: m.id, newParentId: m.oldParentId, index: m.oldIndex }],
      });
    }
  }

  protected record(moves: TreeMoveRecord[]): void {
    if (this.batchDepth > 0) return;
    this.history.length = this.cursor;
    this.history.push({ moves, redo: moves });
    const limit = this.g.moveHistoryLimit ?? 50;
    while (this.history.length > limit) this.history.shift();
    this.cursor = this.history.length;
  }

  async batchMoves(fn: () => void | Promise<void>): Promise<void> {
    this.batchDepth++;
    this.batchMoves_ = [];
    try {
      await fn();
    } finally {
      this.batchDepth--;
    }
    if (this.batchDepth > 0) return;
    const all = this.batchMoves_;
    this.batchMoves_ = [];
    if (!all.length) return;
    this.history.length = this.cursor;
    this.history.push({ moves: all, redo: all });
    this.cursor = this.history.length;
    this.fire('nodes-moved', { moves: all, source: 'api' });
  }

  canUndoMove(): boolean {
    return this.cursor > 0;
  }

  undoMove(): boolean {
    if (this.cursor === 0) return false;
    const h = this.history[--this.cursor]!;
    if (h.undoFn) h.undoFn();
    else this.restore(h.moves);
    this.bump();
    return true;
  }

  redoMove(): boolean {
    if (this.cursor >= this.history.length) return false;
    const h = this.history[this.cursor++]!;
    if (h.redoFn) {
      h.redoFn();
      this.bump();
      return true;
    }
    for (const m of h.redo)
      this.grid.applyTransaction({
        move: [{ id: m.id, newParentId: m.parentId, index: m.index }],
      });
    this.bump();
    return true;
  }
}
