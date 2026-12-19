import { groups } from './tree-dnd-registry.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import type {
  TreeDropPosition,
  TreeMoveResult,
  Hist,
} from './tree-dnd-types.js';
import { type TreeNode, treeStr } from './tree-model.js';
import { TreeDndExternal } from './tree-dnd-external.js';

/** Transfers of nodes between grids. */
export abstract class TreeDndTransfer extends TreeDndExternal {
  protected crossGridTarget(event: PointerEvent) {
    const name = this.g.dragGroup;
    if (!name || this.g.allowCrossGridDrop === false) return undefined;
    for (const other of groups.get(name) ?? []) {
      if (other === this.grid) continue;
      const hit = other.shadowRoot
        ?.elementFromPoint?.(event.clientX, event.clientY)
        ?.closest<HTMLElement>('.row[data-key]');
      if (!hit) continue;
      const rect = hit.getBoundingClientRect();
      const f = rect.height ? (event.clientY - rect.top) / rect.height : 0.5;
      return {
        grid: other,
        id: hit.dataset['key']!,
        position: other.dnd.getDropPosition(hit.dataset['key']!, f),
      };
    }
    return undefined;
  }

  protected async transferTo(
    other: WarTreeGrid,
    id: string,
    position: TreeDropPosition,
    event?: PointerEvent,
  ) {
    const effect = event && this.copyKey(event) ? 'copy' : 'move';
    return this.transferNodes(
      this.dragged.map((n) => n.id),
      other,
      id,
      position,
      { effect },
    );
  }

  /** Moves or copies nodes into another grid of the same drag group. Atomic. */
  async transferNodes(
    ids: readonly string[],
    other: WarTreeGrid,
    targetId: string,
    position: TreeDropPosition,
    options: { effect?: 'move' | 'copy' } = {},
  ): Promise<TreeMoveResult> {
    await Promise.resolve();
    const effect = options.effect ?? this.operation;
    const fail = (reason: string): TreeMoveResult => ({
      status: 'rejected',
      reason,
      moves: [],
    });
    if (!this.sameDragGroup(other)) return fail('group');
    const nodes = this.dedupe(ids);
    const target = other.getNodeById(targetId);
    if (!nodes.length || !target) return fail('notFound');
    const { parent, index } = other.dnd.destination([], target, position);
    const reason = this.transferBlocked(nodes, other, {
      target,
      position,
      parent,
      index,
    });
    if (reason) return fail(reason);
    if (!this.fireCrossGridMove(nodes, targetId, position, effect))
      return { status: 'cancelled', reason: 'prevented', moves: [] };
    const rows = this.cloneTransferRows(nodes, other, effect);
    const origins = nodes.map((n) => ({
      parentId: n.parent?.id ?? null,
      index: this.getNodeIndex(n.id),
    }));
    try {
      this.applyTransfer(
        nodes,
        other,
        rows,
        { parent, index },
        effect,
        origins,
      );
      return { status: 'moved', moves: [] };
    } catch {
      // atomic: undo any partial insert
      return fail('failed');
    }
  }

  /** Fires before-node-move for a cross-grid transfer; false when prevented. */
  protected fireCrossGridMove(
    nodes: TreeNode[],
    targetId: string,
    position: TreeDropPosition,
    effect: 'move' | 'copy',
  ): boolean {
    const detail = {
      ids: nodes.map((n) => n.id),
      targetId,
      position,
      source: 'pointer' as const,
      crossGrid: true,
      effect,
      setDestination() {},
      waitUntil() {},
    };
    return this.fire('before-node-move', detail, true);
  }

  /** Whether both grids share a drag group and allow cross-grid drops. */
  protected sameDragGroup(other: WarTreeGrid): boolean {
    return !(
      !this.g.dragGroup ||
      this.g.dragGroup !== other.dragGroup ||
      this.g.allowCrossGridDrop === false ||
      other.allowCrossGridDrop === false
    );
  }

  /** Reason a cross-grid drop is refused by the target grid, if any. */
  protected transferBlocked(
    nodes: TreeNode[],
    other: WarTreeGrid,
    at: {
      target: TreeNode;
      position: TreeDropPosition;
      parent: TreeNode | undefined;
      index: number;
    },
  ): string | undefined {
    const level = at.parent ? other.dnd.getNodeLevel(at.parent.id) + 1 : 1;
    if (other.canDrop) {
      const r = other.canDrop({
        nodes,
        target: at.target,
        position: at.position,
        newParent: at.parent,
        index: at.index,
        level,
        source: 'pointer',
      });
      if (r === false || (typeof r === 'object' && !r.allowed))
        return typeof r === 'object' ? (r.reason ?? 'canDrop') : 'canDrop';
    }
    if (other.maxDepth !== undefined)
      for (const n of nodes)
        if (level + this.height(n) - 1 > other.maxDepth) return 'maxDepth';
    return undefined;
  }

  /** Clones the rows to transfer, transforming and renaming ids for copies. */
  protected cloneTransferRows(
    nodes: TreeNode[],
    other: WarTreeGrid,
    effect: 'move' | 'copy',
  ): Record<string, unknown>[] {
    const transform =
      other.crossGridNodeTransform ?? this.g.crossGridNodeTransform;
    const rows = nodes.map((n) => {
      const clone = structuredClone(n.row) as Record<string, unknown>;
      return transform
        ? transform(clone, { source: this.grid, effect })
        : clone;
    });
    const idf = other.idField ?? 'id';
    if (effect === 'copy') {
      let n = 0;
      for (const r of rows)
        if (r[idf] !== undefined)
          r[idf] = `${treeStr(r[idf])}-copy${++n}-${Date.now() % 100000}`;
    }
    return rows;
  }

  /** Inserts transferred rows into the other grid, removes sources on move, and announces. */
  protected applyTransfer(
    nodes: TreeNode[],
    other: WarTreeGrid,
    rows: Record<string, unknown>[],
    at: { parent: TreeNode | undefined; index: number },
    effect: 'move' | 'copy',
    origins: { parentId: string | null; index: number }[],
  ): void {
    const removed: unknown[] = [];
    const tx = other.applyTransaction({
      add: rows,
      parentId: at.parent?.id ?? null,
      addIndex: at.index,
    });
    if (tx.added.length !== rows.length) throw new Error('insert failed');
    if (effect === 'move') {
      for (const n of nodes) removed.push(n.row);
      this.grid.applyTransaction({ remove: nodes.map((n) => n.id) });
    }
    const addedIds = tx.added.map((n) => n.id);
    other.dnd.pushTransfer(
      addedIds,
      rows,
      at.parent?.id ?? null,
      at.index,
      this.grid,
      removed,
      origins,
      effect,
    );
    const detail = { ids: addedIds, from: nodes.map((n) => n.id), effect };
    this.fire('nodes-transferred', detail);
    other.dnd.fire('nodes-transferred', detail);
  }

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
