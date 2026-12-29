/**
 * Data model of war-tree-grid (A01 binding, A02 expansion). Pure TypeScript:
 * it knows nothing about the DOM. The element gives it a `host` to emit
 * events and warnings, and reads `rows()` to render.
 */
import { TreeModelMove } from './tree-model-move.js';
import type { TreeModelCache } from './tree-model-cache.js';

/** The full model: reading, expansion, loading and transactions. */
export class TreeModel extends TreeModelMove {
  /** Gives a model that only reads the transactions, in place; no class adds state. */
  static upgrade(model: TreeModelCache): TreeModel {
    if (!(model instanceof TreeModel))
      Object.setPrototypeOf(model, TreeModel.prototype);
    return model as TreeModel;
  }
}

export type {
  TreeKey,
  TreeDataMode,
  TreeLoadState,
  TreeExpandSource,
  TreeLoadResult,
  TreeLoadContext,
  TreeRetryPolicy,
  TreeServerRequest,
  TreeOptions,
  TreeHost,
  TreeRow,
  TreeBindResult,
  TreeTransaction,
  TreeTransactionResult,
} from './tree-model-types.js';

export { nodeState, TreeNode, TreeVersionedSet } from './tree-node.js';

export { treeRead, treeStr, ORPHAN_GROUP } from './tree-model-support.js';
