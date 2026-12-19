import type {
  TreeDropPosition,
  TreeMoveSource,
  TreeMoveResult,
  MoveState,
  TreeMoveRecord,
} from './tree-dnd-types.js';
import { type TreeNode, nodeState } from './tree-model.js';
import { TreeDndRules } from './tree-dnd-rules.js';

/** Programmatic node moves with events, persistence and rollback. */
export abstract class TreeDndMove extends TreeDndRules {
  async moveNodes(
    ids: readonly string[],
    targetId: string,
    position: TreeDropPosition,
    options: { source?: TreeMoveSource; effect?: 'move' | 'copy' } = {},
  ): Promise<TreeMoveResult> {
    const st: MoveState = {
      source: options.source ?? 'api',
      nodes: this.dedupe(ids),
      tId: targetId,
      pos: position,
    };
    const check = this.canMoveNodes(ids, st.tId, st.pos, st.source);
    if (!check.allowed) return this.rejectMove(st, check.reason ?? 'rejected');
    const dest0 = this.destination(st.nodes, this.node(st.tId)!, st.pos);
    if (
      st.nodes.length === 1 &&
      (st.nodes[0]!.parent?.id ?? null) === (dest0.parent?.id ?? null) &&
      this.getNodeIndex(st.nodes[0]!.id) === dest0.index
    )
      return { status: 'cancelled', reason: 'unchanged', moves: [] };
    const gate = this.awaitMoveGate(ids, st);
    const early = gate instanceof Promise ? await gate : gate;
    if (early) return early;
    const target = this.node(st.tId);
    if (!target) return this.rejectMove(st, 'notFound');
    if (
      this.g.dragWhenSorted === 'clearSort' &&
      this.grid.getSortModel().length
    )
      this.grid.clearSort();
    const { parent } = this.destination(st.nodes, target, st.pos);
    const lazy = this.loadLazyParent(parent, st.pos);
    if (lazy) await lazy;
    const finalIndex = this.destination(st.nodes, target, st.pos).index;
    return this.commitMove(st, parent, finalIndex);
  }

  /** Fires node-drop-rejected and returns the rejected result. */
  protected rejectMove(st: MoveState, reason: string): TreeMoveResult {
    this.fire('node-drop-rejected', {
      ids: st.nodes.map((n) => n.id),
      targetId: st.tId,
      position: st.pos,
      reason,
      source: st.source,
    });
    return { status: 'rejected', reason, moves: [] };
  }

  /** Runs before-node-move and its waits; returns a result when the move stops. */
  protected awaitMoveGate(
    ids: readonly string[],
    st: MoveState,
  ): TreeMoveResult | undefined | Promise<TreeMoveResult | undefined> {
    const waits: Promise<unknown>[] = [];
    const detail = {
      ids: st.nodes.map((n) => n.id),
      targetId: st.tId,
      position: st.pos,
      source: st.source,
      crossGrid: false,
      setDestination(t: string, p: TreeDropPosition) {
        detail.targetId = t;
        detail.position = p;
      },
      waitUntil(p: Promise<unknown>) {
        waits.push(p);
      },
    };
    const cancel = (reason: string): TreeMoveResult => {
      this.fire('node-move-cancelled', {
        ids: detail.ids,
        targetId: st.tId,
        position: st.pos,
        source: st.source,
        reason,
      });
      return { status: 'cancelled', reason, moves: [] };
    };
    if (!this.fire('before-node-move', detail, true))
      return cancel('prevented');
    if (waits.length)
      return Promise.all(waits).then(
        () => {
          st.nodes = this.dedupe(ids);
          return this.redirectMove(ids, st, detail);
        },
        () => cancel('rejected'),
      );
    return this.redirectMove(ids, st, detail);
  }

  /** Re-validates the move when a before-node-move listener changed the destination. */
  protected redirectMove(
    ids: readonly string[],
    st: MoveState,
    detail: { targetId: string; position: TreeDropPosition },
  ): TreeMoveResult | undefined {
    if (detail.targetId !== st.tId || detail.position !== st.pos) {
      st.tId = detail.targetId;
      st.pos = detail.position;
      const again = this.canMoveNodes(ids, st.tId, st.pos, st.source);
      if (!again.allowed)
        return this.rejectMove(st, again.reason ?? 'rejected');
    }
    return undefined;
  }

  /** Loads the children of an idle lazy parent before moving inside it. */
  protected loadLazyParent(
    parent: TreeNode | undefined,
    pos: TreeDropPosition,
  ): Promise<unknown> | undefined {
    if (pos !== 'inside' || !parent || this.g.lazyMoveLoad !== 'load')
      return undefined;
    const st = nodeState(parent);
    if (
      st.loadState === 'idle' &&
      st.children.length === 0 &&
      this.grid.model.isExpandable(parent)
    )
      return Promise.resolve(
        this.grid.model.setExpanded(parent.id, true, 'api'),
      );
    return undefined;
  }

  /** Persist payload for a set of moves under a new parent and index. */
  protected moveRequest(
    st: MoveState,
    moves: TreeMoveRecord[],
    parent: TreeNode | undefined,
    index: number,
  ) {
    return {
      ids: moves.map((m) => m.id),
      oldParentId: moves[0]?.oldParentId ?? null,
      newParentId: parent?.id ?? null,
      index,
      position: st.pos,
      moves,
    };
  }

  /** Persists, applies and announces a validated move. */
  protected async commitMove(
    st: MoveState,
    parent: TreeNode | undefined,
    finalIndex: number,
  ): Promise<TreeMoveResult> {
    const persist = this.g.persistMove;
    const optimistic = this.g.optimisticMoves !== false;
    const before = this.snapshot(st.nodes);
    if (persist && !optimistic) {
      this.pendingMoves++;
      const moves = before.map((m) => ({
        ...m,
        parentId: parent?.id ?? null,
        index: finalIndex,
      }));
      try {
        await persist(this.moveRequest(st, moves, parent, finalIndex));
      } catch {
        this.pendingMoves--;
        this.fire('move-rollback', {
          ids: before.map((m) => m.id),
          reason: 'rejected',
        });
        return { status: 'cancelled', reason: 'persist', moves: [] };
      }
      this.pendingMoves--;
    }
    const moves = this.apply(st.nodes, parent, finalIndex);
    if (
      st.pos === 'inside' &&
      parent &&
      st.source !== 'api' &&
      !this.grid.isExpanded(parent.id)
    )
      void this.grid.toggleRow(parent.id);
    this.record(moves);
    this.announcement = `Moved ${st.nodes.map((n) => this.label(n)).join(', ')}`;
    this.emitMoved(moves, st.source);
    if (persist && optimistic)
      this.persistOptimistic(moves, () =>
        persist(this.moveRequest(st, moves, parent, finalIndex)),
      );
    return { status: 'moved', moves };
  }

  /** Persists applied moves in the background and rolls back on failure. */
  protected persistOptimistic(
    moves: TreeMoveRecord[],
    run: () => Promise<unknown>,
  ): void {
    this.pendingMoves++;
    this.bump();
    run().then(
      () => {
        this.pendingMoves--;
        this.bump();
      },
      () => {
        this.pendingMoves--;
        this.restore(moves);
        this.fire('move-rollback', {
          ids: moves.map((m) => m.id),
          moves,
          reason: 'rejected',
        });
        this.bump();
      },
    );
  }
}
