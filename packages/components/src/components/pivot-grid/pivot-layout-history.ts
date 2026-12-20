import { type WarPivotGridLayoutResult, clone, type WarPivotGridLayoutState } from './pivot-layout-types.js';
import { PivotLayoutEditBase } from './pivot-layout-base-edit.js';



export class PivotLayoutModel extends PivotLayoutEditBase {
  // -------------------------------------------------------- pending, history

  applyPending(): WarPivotGridLayoutResult {
    if (!this.pending) return { ok: true, errors: [] };
    return this.commit(this.pending, this.pendingSource);
  }


  discardPending(): void {
    if (!this.pending) return;
    this.pending = undefined;
    this.host.fire('pending-layout-change', {
      pending: false,
      layout: clone(this.applied),
    });
  }


  undo(): WarPivotGridLayoutResult {
    const prev = this.undoStack.at(-1);
    if (!prev) return { ok: false, errors: ['Nothing to undo'] };
    const current = clone(this.applied);
    const res = this.commit(prev, 'undo', false);
    if (res.ok && !res.committed) {
      this.undoStack.pop();
      this.redoStack.push(current);
      this.host.fire('layout-history-change', {
        canUndo: this.canUndo(),
        canRedo: this.canRedo(),
      });
    }
    return res;
  }


  redo(): WarPivotGridLayoutResult {
    const next = this.redoStack.at(-1);
    if (!next) return { ok: false, errors: ['Nothing to redo'] };
    const current = clone(this.applied);
    const res = this.commit(next, 'undo', false);
    if (res.ok && !res.committed) {
      this.redoStack.pop();
      this.undoStack.push(current);
      this.host.fire('layout-history-change', {
        canUndo: this.canUndo(),
        canRedo: this.canRedo(),
      });
    }
    return res;
  }


  /** Replaces the applied layout silently (initial state, restore). */
  seed(layout: WarPivotGridLayoutState): void {
    this.applied = clone(layout);
    this.pending = undefined;
  }
}
