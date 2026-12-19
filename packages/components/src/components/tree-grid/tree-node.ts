import type { NodeState, TreeKey, TreeLoadState } from './tree-model-types.js';

const states = new WeakMap<TreeNode, NodeState>();

export const nodeState = (node: TreeNode): NodeState => states.get(node)!;


/** A read-only view of one row of the tree. Assigning to it throws. */
export class TreeNode {
  constructor(id: TreeKey, row: unknown) {
    states.set(this, {
      id,
      row,
      parent: undefined,
      children: [],
      filler: false,
      loadState: 'idle',
      loadedAt: 0,
      error: undefined,
      version: 0,
      leafHint: undefined,
      hasArray: false,
      nextCursor: undefined,
      total: undefined,
      attempts: 0,
      synthetic: false,
      loader: undefined,
      rangeTotal: undefined,
      slots: undefined,
    });
    Object.freeze(this);
  }
  get id(): string {
    return nodeState(this).id;
  }
  get row(): unknown {
    return nodeState(this).row;
  }
  get parent(): TreeNode | undefined {
    return nodeState(this).parent;
  }
  get children(): readonly TreeNode[] {
    return nodeState(this).children;
  }
  /** Zero for a top-level row. */
  get level(): number {
    let level = 0;
    for (let p = nodeState(this).parent; p; p = nodeState(p).parent) level++;
    return level;
  }
  /** Ids of the ancestors from the root down, then this id. */
  get path(): readonly string[] {
    const out: string[] = [];
    for (let n = nodeState(this).parent; n; n = nodeState(n).parent)
      out.unshift(nodeState(n).id);
    return out;
  }
  get filler(): boolean {
    return nodeState(this).filler;
  }
  get loadState(): TreeLoadState {
    return nodeState(this).loadState;
  }
  get childrenLoaded(): boolean {
    return nodeState(this).loadState === 'loaded';
  }
  get version(): number {
    return nodeState(this).version;
  }
}


/** A set that counts its own changes so cached views can tell they are stale. */
export class TreeVersionedSet extends Set<string> {
  ver = 0;
  override add(value: string): this {
    if (!this.has(value)) this.ver++;
    return super.add(value);
  }
  override delete(value: string): boolean {
    const had = super.delete(value);
    if (had) this.ver++;
    return had;
  }
  override clear(): void {
    if (this.size) this.ver++;
    super.clear();
  }
}
