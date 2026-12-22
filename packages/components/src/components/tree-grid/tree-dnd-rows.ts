import { html, nothing, type TemplateResult } from 'lit';
import type { Hist, TreeDropPosition } from './tree-dnd-types.js';
import type { TreeNode } from './tree-model.js';
import { TreeDndHistory } from './tree-dnd-history.js';
import type { WarTreeGrid } from './war-tree-grid.js';

/** What rows show of drag and drop, and what another grid may ask of this one. */
export abstract class TreeDndRows extends TreeDndHistory {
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

  rowState(id: string): {
    dragging: string | undefined;
    drop: string | undefined;
    invalid: string | undefined;
    reason: string | undefined;
  } {
    const over = this.over;
    return {
      dragging: this.dragged.some((n) => n.id === id) ? 'true' : undefined,
      drop: over && over.id === id ? over.position : undefined,
      invalid: over && over.id === id && !over.valid ? 'true' : undefined,
      reason: over && over.id === id && !over.valid ? over.reason : undefined,
    };
  }

  renderHandle(id: string): TemplateResult | typeof nothing {
    if (!this.g.rowDragEnabled || (this.g.dragHandle ?? 'row') !== 'column')
      return nothing;
    const can = this.draggable(id);
    return html`<span
      class="drag-handle"
      data-drag-handle
      aria-hidden="true"
      data-disabled=${can ? nothing : 'true'}
      >⠿</span
    >`;
  }

  renderLive(): TemplateResult | typeof nothing {
    return this.announcement
      ? html`<div class="sr-only" role="status" aria-live="polite">
          ${this.announcement}
        </div>`
      : nothing;
  }

  /** Where a node from another grid would land. */
  resolveDestination(target: TreeNode, position: TreeDropPosition) {
    return this.destination([], target, position);
  }

  /** Announces nodes received from another grid. */
  emitTransferred(detail: unknown): void {
    this.fire('nodes-transferred', detail);
  }

  /** Records nodes received from another grid so they can be undone. */
  pushTransfer(
    ids: string[],
    rows: unknown[],
    parentId: string | null,
    index: number,
    from: WarTreeGrid,
    removed: unknown[],
    origins: { parentId: string | null; index: number }[],
    effect: 'move' | 'copy',
  ): void {
    const entry: Hist = {
      moves: [],
      redo: [],
      undoFn: () => {
        this.grid.applyTransaction({ remove: ids });
        if (effect === 'move')
          removed.forEach((row, i) =>
            from.applyTransaction({
              add: [row],
              parentId: origins[i]!.parentId,
              addIndex: origins[i]!.index,
            }),
          );
      },
      redoFn: () => {
        this.grid.applyTransaction({ add: rows, parentId, addIndex: index });
        if (effect === 'move')
          from.applyTransaction({
            remove: origins.map((_, i) =>
              String(
                (removed[i] as Record<string, unknown>)[from.idField ?? 'id'],
              ),
            ),
          });
      },
    };
    this.history.length = this.cursor;
    this.history.push(entry);
    this.cursor = this.history.length;
  }
}
