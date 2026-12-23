/** Planning and making one move of a node, shared by dragging and move mode. */
import { TreeModel } from '../tree-grid/tree-model.js';
import type { TreeNode } from './tree-view-data.js';
import type { TreeViewHost } from './tree-view-host.js';
import type { WarTreeMove, WarTreeMovePlace } from './tree-view-types.js';

export interface TreeMover {
  getSiblings(parent: TreeNode | undefined): readonly TreeNode[];
  /** The move that puts `node` at `place` of `target`, if it is possible. */
  getMove(
    node: TreeNode,
    target: TreeNode,
    place: WarTreeMovePlace,
  ): WarTreeMove | undefined;
  /** Reports a move and, unless canceled, makes it in the data. */
  applyMove(move: WarTreeMove): boolean;
}

/** The mover of one tree. */
export function createMover(host: TreeViewHost): TreeMover {
  const getSiblings = (parent: TreeNode | undefined): readonly TreeNode[] =>
    parent ? parent.children : host.data.model.roots;
  return {
    getSiblings,
    getMove(node, target, place) {
      const { data } = host;
      for (let at: TreeNode | undefined = target; at; at = at.parent)
        if (at === node) return undefined;
      const parent = place === 'inside' ? target : target.parent;
      // Children that are not loaded yet would be lost behind the new one.
      if (parent && (data.model.isLazy(parent) || data.isDisabled(parent)))
        return undefined;
      const list = getSiblings(parent).filter((other) => other !== node);
      const index =
        place === 'inside'
          ? list.length
          : list.indexOf(target) + (place === 'after' ? 1 : 0);
      const move = {
        key: node.id,
        item: data.item(node),
        parentKey: parent?.id ?? null,
        index,
      };
      return host.canDrop?.(move) === false ? undefined : move;
    },
    applyMove: (move) => setMove(host, move, getSiblings),
  };
}

/** Emits `war-node-move` and, unless canceled, moves the node and says so. */
function setMove(
  host: TreeViewHost,
  move: WarTreeMove,
  getSiblings: TreeMover['getSiblings'],
): boolean {
  const { model } = host.data;
  if (!host.emitEvent('node-move', move, true)) return false;
  TreeModel.upgrade(model).applyTransaction({
    move: [{ id: move.key, newParentId: move.parentKey, index: move.index }],
  });
  const parent = move.parentKey ? model.getNode(move.parentKey) : undefined;
  if (parent) host.expand(parent.id);
  host.focusKey(move.key);
  host.announce(
    host.message('treeView.moved', {
      label: host.data.label(model.getNode(move.key)!),
      parent: parent
        ? host.data.label(parent)
        : host.message('treeView.topLevel'),
      position: move.index + 1,
      size: getSiblings(parent).length,
    }),
  );
  return true;
}
