import { TreeNode, nodeState } from './tree-node.js';
import type { TreeKey } from './tree-model-types.js';
import { TreeModelLoad } from './tree-model-load.js';

/** Subtree eviction, range slots and invalidation. */
export abstract class TreeModelCache extends TreeModelLoad {
  protected dropSubtree(node: TreeNode, id: string): void {
    this.walkSubtree(node, (n) => {
      this.nodes.delete(nodeState(n).id);
      this.expanded.delete(nodeState(n).id);
    });
    void id;
  }

  protected touchCache(id: TreeKey): void {
    this.cacheOrder = this.cacheOrder.filter((x) => x !== id);
    this.cacheOrder.push(id);
  }

  protected evict(): void {
    const max = this.opt.maxCachedNodes;
    if (!max) return;
    const visible = new Set(this.rows().map((r) => r.node.id));
    for (const id of [...this.cacheOrder]) {
      if (this.cacheOrder.length <= max) break;
      const node = this.nodes.get(id);
      if (!node) {
        this.cacheOrder = this.cacheOrder.filter((x) => x !== id);
        continue;
      }
      const expandedBelow =
        this.expanded.has(id) ||
        nodeState(node).children.some((c) => visible.has(c.id));
      if (expandedBelow) continue;
      this.invalidateNode(id);
      this.cacheOrder = this.cacheOrder.filter((x) => x !== id);
      this.host.emit('cache-evict', { id });
    }
  }

  /** Stores a loaded range of children for a node with a known count. */
  acceptRange(node: TreeNode, start: number, rows: readonly unknown[]): void {
    this.rev++;
    const s = nodeState(node);
    s.slots ??= [];
    rows.forEach((row, i) => {
      const id = this.keyOf(row, node, `${s.id}/${start + i}`);
      const kid = this.nodes.get(id) ?? new TreeNode(id, row);
      nodeState(kid).parent = node;
      this.nodes.set(id, kid);
      s.slots![start + i] = kid;
    });
    this.host.emit('range-loaded', {
      id: s.id,
      start,
      end: start + rows.length,
    });
    this.touch();
  }

  /** Forgets the loaded children of a node; the next expand loads again. */
  invalidateNode(id: string): void {
    this.rev++;
    const node = this.nodes.get(String(id));
    if (!node) return;
    const s = nodeState(node);
    if (s.slots) {
      for (const k of s.slots) if (k) this.nodes.delete(nodeState(k).id);
      s.slots = [];
    }
    for (const c of s.children) this.dropSubtree(c, c.id);
    s.children = [];
    s.loadState = 'idle';
    s.nextCursor = undefined;
    s.total = undefined;
    this.touch();
  }

  invalidateAll(): void {
    for (const n of [...this.nodes.values()])
      if (nodeState(n).loadState === 'loaded') this.invalidateNode(n.id);
  }

  /** Loads again but keeps the shown children until the data arrives. */
  refreshNode(id: string): Promise<void> {
    const node = this.nodes.get(String(id));
    return node
      ? this.loadNode(node, { force: true, supersede: true })
      : Promise.resolve();
  }

  retryNodeLoad(id: string): Promise<void> {
    const node = this.nodes.get(String(id));
    if (!node) return Promise.resolve();
    nodeState(node).loadState = 'idle';
    nodeState(node).attempts = 0;
    return this.loadNode(node, { force: true });
  }

  loadMoreChildren(id: string): Promise<void> {
    const node = this.nodes.get(String(id));
    if (!node || nodeState(node).nextCursor === undefined)
      return Promise.resolve();
    return this.loadNode(node, { more: true });
  }
}
