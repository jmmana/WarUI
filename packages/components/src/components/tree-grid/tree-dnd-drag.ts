import type {
  TreeMoveSource,
  TreeDropPosition,
  TreeMoveResult,
} from './tree-dnd-types.js';
import { TreeDndHistory } from './tree-dnd-history.js';

/** Pointer drag session: start, over, drop and cancel. */
export abstract class TreeDndDrag extends TreeDndHistory {
  // ------------------------------------------------------------ dragging

  protected touchOk(type: string): boolean {
    const types = this.g.pointerTypes ?? ['mouse', 'pen', 'touch'];
    if (!types.includes(type)) return false;
    return type !== 'touch' || this.g.touchDragEnabled !== false;
  }

  draggable(id: string): boolean {
    if (!this.g.rowDragEnabled) return false;
    const n = this.node(id);
    if (!n) return false;
    if (this.g.isRowDraggable && !this.g.isRowDraggable(n)) return false;
    if (this.grid.edit.cell || this.grid.edit.rows.size) return false;
    return true;
  }

  startIds(id: string): string[] {
    const sel = this.grid.getSelectedKeys();
    if (this.g.multiDragEnabled && sel.includes(id) && sel.length > 1)
      return sel;
    return [id];
  }

  startDrag(
    ids: readonly string[],
    source: TreeMoveSource = 'pointer',
  ): boolean {
    const nodes = this.dedupe(ids);
    if (!nodes.length || this.dragged.length) return false;
    if (
      !this.fire(
        'node-drag-start',
        { ids: nodes.map((n) => n.id), source },
        true,
      )
    )
      return false;
    this.dragged = nodes;
    this.focusId = nodes[0]!.id;
    this.bump();
    return true;
  }

  /** Updates the drop target. Fires node-drag-over on each change only. */
  dragOver(targetId: string, fraction: number, touch = false): boolean {
    if (!this.dragged.length) return false;
    const position = this.getDropPosition(targetId, fraction, touch);
    const key = `${targetId}:${position}`;
    if (key === this.lastKey && this.over) return this.over.valid;
    this.lastKey = key;
    const check = this.canMoveNodes(
      this.dragged.map((n) => n.id),
      targetId,
      position,
      'pointer',
    );
    this.over = {
      id: targetId,
      position,
      valid: check.allowed,
      ...(check.reason ? { reason: check.reason } : {}),
    };
    this.lastValidity = {
      ok: check.allowed,
      ...(check.reason ? { reason: check.reason } : {}),
    };
    this.fire('node-drag-over', {
      targetId,
      position,
      valid: check.allowed,
      ...(check.reason
        ? { reason: check.reason, dropInvalidReason: check.reason }
        : {}),
    });
    this.scheduleExpand(targetId, position, check.allowed);
    this.bump();
    return check.allowed;
  }

  protected scheduleExpand(
    id: string,
    position: TreeDropPosition,
    valid: boolean,
  ): void {
    if (this.expandFor !== `${id}:${position}`) {
      clearTimeout(this.expandTimer);
      this.expandTimer = undefined;
      this.expandFor = `${id}:${position}`;
    }
    const node = this.node(id);
    if (
      !this.g.autoExpandOnHover ||
      position !== 'inside' ||
      !valid ||
      !node ||
      !this.grid.model.isExpandable(node) ||
      this.grid.isExpanded(id) ||
      this.expandTimer
    )
      return;
    this.expandTimer = setTimeout(() => {
      this.expandTimer = undefined;
      if (
        !this.dragged.length ||
        this.over?.id !== id ||
        this.over.position !== 'inside'
      )
        return;
      this.autoOpened.add(id);
      void this.grid.toggleRow(id);
      this.fire('node-auto-expanded', { id });
    }, this.g.autoExpandDelayMs ?? 600);
  }

  protected restoreExpanded(keepParentId?: string | null): void {
    clearTimeout(this.expandTimer);
    this.expandTimer = undefined;
    if (this.g.restoreAutoExpandedOnLeave === false) {
      this.autoOpened.clear();
      return;
    }
    const keep = new Set<string>();
    if (keepParentId)
      for (let n = this.node(keepParentId); n; n = n.parent) keep.add(n.id);
    for (const id of this.autoOpened)
      if (!keep.has(id) && this.grid.isExpanded(id))
        void this.grid.toggleRow(id);
    this.autoOpened.clear();
  }

  /** Commits the drag on the current drop target. */
  async drop(): Promise<TreeMoveResult | undefined> {
    const over = this.over;
    const ids = this.dragged.map((n) => n.id);
    if (!over || !ids.length) {
      this.cancelDrag('outside');
      return undefined;
    }
    this.fire('node-drag-end', {
      ids,
      targetId: over.id,
      position: over.position,
    });
    const keepParent =
      over.position === 'inside'
        ? over.id
        : (this.node(over.id)?.parent?.id ?? null);
    const sameGridEffect = this.operation;
    this.cleanupDrag();
    const res = await this.moveNodes(ids, over.id, over.position, {
      source: 'pointer',
      effect: sameGridEffect,
    });
    this.restoreExpanded(keepParent);
    this.refocus(ids[0]!);
    return res;
  }

  cancelDrag(
    reason: 'escape' | 'outside' | 'blur' | 'dataChange' | 'api' = 'api',
  ): boolean {
    if (!this.dragged.length) {
      this.cleanup();
      return false;
    }
    const ids = this.dragged.map((n) => n.id);
    const first = ids[0]!;
    this.restoreExpanded(null);
    this.cleanupDrag();
    this.fire('node-drag-cancel', { ids, reason, cancelReason: reason });
    this.refocus(first);
    return true;
  }

  protected cleanupDrag(): void {
    this.dragged = [];
    this.over = undefined;
    this.lastKey = '';
    this.stopScroll();
    this.candidate = undefined;
    this.bump();
  }

  protected cleanup(): void {
    window.removeEventListener('pointerup', this.winUp);
    clearTimeout(this.expandTimer);
    this.expandTimer = undefined;
    this.stopScroll();
    if (this.candidate?.timer) clearTimeout(this.candidate.timer);
    this.candidate = undefined;
  }

  protected refocus(id: string): void {
    void this.grid.updateComplete.then(() => {
      for (const row of this.grid.shadowRoot?.querySelectorAll<HTMLElement>(
        '.row[data-key]',
      ) ?? [])
        if (row.dataset['key'] === id) row.focus();
    });
  }
}
