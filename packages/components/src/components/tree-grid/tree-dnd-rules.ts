import type {
  TreeDropPosition,
  TreeMoveSource,
  TreeMoveRecord,
} from './tree-dnd-types.js';
import type { TreeNode } from './tree-model.js';
import { TreeDndGeometry } from './tree-dnd-geometry.js';

/** Move validation rules and applying moves to the tree. */
export abstract class TreeDndRules extends TreeDndGeometry {
  // ----------------------------------------------------------- validity

  /** Validates a move without side effects (canDrop runs once). */
  canMoveNodes(
    ids: readonly string[],
    targetId: string,
    position: TreeDropPosition,
    source: TreeMoveSource = 'api',
  ): { allowed: boolean; reason?: string } {
    const nodes = this.dedupe(ids);
    const target = this.node(targetId);
    if (nodes.length === 0 || !target)
      return { allowed: false, reason: 'notFound' };
    for (const n of nodes) {
      if (n.id === targetId || this.isDescendantOf(targetId, n.id))
        return { allowed: false, reason: 'cycle' };
    }
    const { parent, index } = this.destination(nodes, target, position);
    if (this.g.rowDragMode !== 'free' && source === 'pointer') {
      for (const n of nodes)
        if ((n.parent?.id ?? null) !== (parent?.id ?? null))
          return { allowed: false, reason: 'siblings-only' };
    }
    const sortedReason = this.sortedMoveReason(nodes, parent, source);
    if (sortedReason) return { allowed: false, reason: sortedReason };
    const level = parent ? this.getNodeLevel(parent.id) + 1 : 1;
    const max = this.g.maxDepth;
    if (max !== undefined)
      for (const n of nodes)
        if (level + this.height(n) - 1 > max)
          return { allowed: false, reason: `Maximum depth of ${max} exceeded` };
    return this.canDropResult(
      nodes,
      target,
      position,
      parent,
      index,
      level,
      source,
    );
  }

  /** Reason a move is blocked because the grid is sorted, if any. */
  protected sortedMoveReason(
    nodes: TreeNode[],
    parent: TreeNode | undefined,
    source: TreeMoveSource,
  ): string | undefined {
    if (this.grid.getSortModel().length === 0 || source === 'external')
      return undefined;
    const mode = this.g.dragWhenSorted;
    if (mode === 'disable')
      return 'Reordering is disabled while the grid is sorted';
    if (
      mode === 'reparentOnly' &&
      nodes.some((n) => (n.parent?.id ?? null) === (parent?.id ?? null))
    )
      return 'Only changing the parent is allowed while sorted';
    return undefined;
  }

  /** Runs the consumer canDrop callback and normalizes its answer. */
  protected canDropResult(
    nodes: TreeNode[],
    target: TreeNode,
    position: TreeDropPosition,
    parent: TreeNode | undefined,
    index: number,
    level: number,
    source: TreeMoveSource,
  ): { allowed: boolean; reason?: string } {
    if (!this.g.canDrop) return { allowed: true };
    this.canDropCalls.count++;
    const r = this.g.canDrop({
      nodes,
      target,
      position,
      newParent: parent,
      index,
      level,
      source,
    });
    if (r === false) return { allowed: false, reason: 'canDrop' };
    if (typeof r === 'object' && !r.allowed)
      return { allowed: false, reason: r.reason ?? 'canDrop' };
    return { allowed: true };
  }

  // ---------------------------------------------------------------- moves

  protected snapshot(nodes: TreeNode[]): TreeMoveRecord[] {
    return nodes.map((n) => ({
      id: n.id,
      oldParentId: n.parent?.id ?? null,
      oldIndex: this.getNodeIndex(n.id),
      parentId: n.parent?.id ?? null,
      index: this.getNodeIndex(n.id),
    }));
  }

  protected apply(
    nodes: TreeNode[],
    parent: TreeNode | undefined,
    index: number,
  ): TreeMoveRecord[] {
    const moves = this.snapshot(nodes);
    this.grid.applyTransaction({
      move: nodes.map((n, i) => ({
        id: n.id,
        newParentId: parent?.id ?? null,
        index: index + i,
      })),
    });
    moves.forEach((m, i) => {
      m.parentId = parent?.id ?? null;
      m.index = this.getNodeIndex(nodes[i]!.id);
    });
    return moves;
  }
}
