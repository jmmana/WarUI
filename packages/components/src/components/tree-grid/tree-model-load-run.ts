/** Puts a loaded page of children into the tree: node reuse, paging and the new rows. */
import { TreeNode, nodeState } from './tree-node.js';
import type { TreeKey, TreeHost } from './tree-model.js';
import type { TreeLoadResult, TreeOptions } from './tree-model-types.js';
import { read } from './tree-model-support.js';

/** What a children load reads and writes on the model. */
export interface TreeChildLoadTarget {
  opt: TreeOptions;
  host: TreeHost;
  rev: number;
  nodes: Map<TreeKey, TreeNode>;
  expanded: Set<TreeKey>;
  keyOf(row: unknown, parent: TreeNode, fallback: string): string;
  dropSubtree(node: TreeNode, id: TreeKey): void;
  walkSubtree(node: TreeNode, visit: (node: TreeNode) => void): void;
  touchCache(id: TreeKey): void;
  markDirty(node: TreeNode): void;
  touch(): void;
  evict(): void;
}

/** Reuses or creates the child node for a loaded row and links it to its parent. */
function createLoadedChild(
  model: TreeChildLoadTarget,
  node: TreeNode,
  row: unknown,
  base: string,
  reused: TreeNode | undefined,
): TreeNode {
  let child: TreeNode;
  if (reused) {
    child = reused;
    const cs = nodeState(child);
    if (cs.row !== row) cs.version++;
    cs.row = row;
  } else {
    let id = base;
    if (model.nodes.has(id)) {
      model.host.emit('duplicate-row-id', {
        id,
        rows: [model.nodes.get(id)!.row, row],
      });
      model.host.warn(`duplicate row id "${id}".`);
      let n = 2;
      while (model.nodes.has(`${id}~${n}`)) n++;
      id = `${id}~${n}`;
    }
    child = new TreeNode(id, row);
    model.nodes.set(id, child);
  }
  const cs = nodeState(child);
  cs.parent = node;
  const raw = model.opt.getChildren
    ? model.opt.getChildren(row)
    : read(row, model.opt.childrenField ?? 'children');
  cs.hasArray = Array.isArray(raw);
  return child;
}

/** Puts a loaded page under its parent. */
export function createLoadedChildren(
  model: TreeChildLoadTarget,
  node: TreeNode,
  page: TreeLoadResult,
  more: boolean,
  reconcile: boolean,
): void {
  model.rev++;
  const s = nodeState(node);
  s.loader = undefined;
  const old = new Map(s.children.map((c) => [c.id, c]));
  const made: TreeNode[] = [];
  page.rows.forEach((row, i) => {
    const base = model.keyOf(
      row,
      node,
      `${s.id}/${(more ? s.children.length : 0) + i}`,
    );
    const prev = old.get(base) ?? model.nodes.get(base);
    const reuse =
      prev && (reconcile || more) && nodeState(prev).parent === node;
    made.push(createLoadedChild(model, node, row, base, reuse ? prev : undefined));
  });
  const kept = more ? s.children : [];
  if (!more)
    for (const [id, c] of old) if (!made.includes(c)) model.dropSubtree(c, id);
  if (!more && model.opt.preserveExpansionOnReload === false)
    for (const c of made)
      model.walkSubtree(c, (n) => {
        model.expanded.delete(nodeState(n).id);
      });
  s.children = [...kept, ...made];
  s.nextCursor = page.nextCursor ?? undefined;
  s.total = page.totalCount;
  s.loadState = 'loaded';
  s.loadedAt = Date.now();
  s.error = undefined;
  model.touchCache(s.id);
  model.markDirty(node);
  model.host.emit('children-loaded', {
    id: s.id,
    count: made.length,
    total: page.totalCount,
  });
  model.touch();
  model.evict();
}
