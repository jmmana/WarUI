// --------------------------------------------------------------------- tree

export interface WarDataListTreeNode {
  key: string | number;
  item: unknown;
  level: number;
  parentKey?: string | number;
  hasChildren: boolean;
  /** Children are not loaded yet (lazy). */
  lazy: boolean;
  children: WarDataListTreeNode[];
}


export interface WarDataListTreeOptions {
  getKey: (item: unknown, index: number) => string | number;
  childrenOf?: (item: unknown) => unknown[] | undefined;
  parentOf?: (item: unknown) => string | number | null | undefined;
  hasChildren?: (item: unknown) => boolean | undefined;
  loaded?: ReadonlyMap<string | number, unknown[]>;
  maxDepth?: number;
  warn?: (message: string) => void;
}


type TreeKey = string | number;

/** Builds one tree node and its nested children, guarding cycles and depth. */
function makeNode(
  opts: WarDataListTreeOptions,
  item: unknown,
  index: number,
  level: number,
  parentKey: TreeKey | undefined,
  seen: Set<TreeKey>,
): WarDataListTreeNode {
  const maxDepth = opts.maxDepth ?? 64;
  const key = opts.getKey(item, index);
  const node: WarDataListTreeNode = {
    key,
    item,
    level,
    parentKey,
    hasChildren: false,
    lazy: false,
    children: [],
  };
  const own = opts.loaded?.get(key) ?? opts.childrenOf?.(item);
  if (own && level < maxDepth && !seen.has(key)) {
    const nextSeen = new Set(seen).add(key);
    node.children = own.map((child, i) =>
      makeNode(opts, child, i, level + 1, key, nextSeen),
    );
  } else if (own && seen.has(key))
    opts.warn?.(`Tree cycle at key ${String(key)}`);
  node.hasChildren = node.children.length > 0;
  if (!node.hasChildren && !own && opts.hasChildren?.(item)) {
    node.hasChildren = true;
    node.lazy = true;
  }
  return node;
}

/** Tells whether linking a node under a parent would create a cycle. */
function wouldCreateCycle(
  node: WarDataListTreeNode,
  parent: WarDataListTreeNode,
  parentOf: (item: unknown) => TreeKey | null | undefined,
  byKey: Map<TreeKey, WarDataListTreeNode>,
): boolean {
  let cursor: WarDataListTreeNode | undefined = parent;
  while (cursor) {
    if (cursor === node) return true;
    const up: TreeKey | null | undefined = parentOf(cursor.item);
    cursor = up === null || up === undefined ? undefined : byKey.get(up);
  }
  return false;
}

/** Links flat nodes to their parents and returns the root nodes. */
function linkParents(
  nodes: WarDataListTreeNode[],
  byKey: Map<TreeKey, WarDataListTreeNode>,
  parentOf: (item: unknown) => TreeKey | null | undefined,
  opts: WarDataListTreeOptions,
): WarDataListTreeNode[] {
  const roots: WarDataListTreeNode[] = [];
  for (const node of nodes) {
    const parentKey = parentOf(node.item);
    const parent =
      parentKey === null || parentKey === undefined
        ? undefined
        : byKey.get(parentKey);
    if (parent && parent !== node) {
      // reject cycles: walk up from the candidate parent
      if (wouldCreateCycle(node, parent, parentOf, byKey)) {
        opts.warn?.(`Tree cycle at key ${String(node.key)}; promoted to root`);
        roots.push(node);
        continue;
      }
      node.parentKey = parent.key;
      parent.children.push(node);
      parent.hasChildren = true;
    } else {
      if (parentKey !== null && parentKey !== undefined && !parent)
        opts.warn?.(`Orphan node ${String(node.key)}; promoted to root`);
      roots.push(node);
    }
  }
  return roots;
}

/** Sets the level of every node from its depth under the given list. */
function relevel(list: WarDataListTreeNode[], level: number): void {
  for (const node of list) {
    node.level = level;
    relevel(node.children, level + 1);
  }
}

/** Builds a tree from nested children or from flat parent ids. */
export function buildTree(
  items: readonly unknown[],
  opts: WarDataListTreeOptions,
): WarDataListTreeNode[] {
  if (!opts.parentOf)
    return items.map((item, i) =>
      makeNode(opts, item, i, 0, undefined, new Set()),
    );
  const byKey = new Map<TreeKey, WarDataListTreeNode>();
  const nodes = items.map((item, i) => {
    const node = makeNode(opts, item, i, 0, undefined, new Set());
    byKey.set(node.key, node);
    return node;
  });
  const roots = linkParents(nodes, byKey, opts.parentOf, opts);
  relevel(roots, 0);
  return roots;
}


/** Visible nodes in depth-first order given the expanded keys. */
export function flattenTree(
  nodes: readonly WarDataListTreeNode[],
  expanded: ReadonlySet<string | number>,
): WarDataListTreeNode[] {
  const out: WarDataListTreeNode[] = [];
  const walk = (list: readonly WarDataListTreeNode[]) => {
    for (const node of list) {
      out.push(node);
      if (expanded.has(node.key)) walk(node.children);
    }
  };
  walk(nodes);
  return out;
}


export function allTreeKeys(
  nodes: readonly WarDataListTreeNode[],
  onlyParents = true,
): (string | number)[] {
  const out: (string | number)[] = [];
  const walk = (list: readonly WarDataListTreeNode[]) => {
    for (const node of list) {
      if (!onlyParents || node.hasChildren) out.push(node.key);
      walk(node.children);
    }
  };
  walk(nodes);
  return out;
}


export function expandToLevel(
  nodes: readonly WarDataListTreeNode[],
  depth: number,
): Set<string | number> {
  const out = new Set<string | number>();
  const walk = (list: readonly WarDataListTreeNode[]) => {
    for (const node of list)
      if (node.hasChildren && node.level < depth) {
        out.add(node.key);
        walk(node.children);
      }
  };
  walk(nodes);
  return out;
}


export function ancestorsOf(
  nodes: readonly WarDataListTreeNode[],
  key: string | number,
): (string | number)[] {
  const path: (string | number)[] = [];
  const walk = (list: readonly WarDataListTreeNode[]): boolean => {
    for (const node of list) {
      if (node.key === key) return true;
      path.push(node.key);
      if (walk(node.children)) return true;
      path.pop();
    }
    return false;
  };
  return walk(nodes) ? path : [];
}


/** Keeps matches and their ancestors; descendants of a match are kept when asked. */
export function filterTree(
  nodes: readonly WarDataListTreeNode[],
  predicate: (item: unknown) => boolean,
  keepDescendants = false,
): {
  nodes: WarDataListTreeNode[];
  matched: Set<string | number>;
  ancestors: Set<string | number>;
} {
  const matched = new Set<string | number>();
  const ancestors = new Set<string | number>();
  const visit = (
    node: WarDataListTreeNode,
    forced: boolean,
  ): WarDataListTreeNode | undefined => {
    const hit = predicate(node.item);
    if (hit) matched.add(node.key);
    const keep = forced || hit;
    const children = node.children
      .map((child) => visit(child, keepDescendants && keep))
      .filter((child): child is WarDataListTreeNode => !!child);
    if (keep || children.length) {
      if (!keep) ancestors.add(node.key);
      else if (children.length && !hit) ancestors.add(node.key);
      return {
        ...node,
        children,
        hasChildren: children.length > 0 || node.lazy,
      };
    }
    return undefined;
  };
  const out = nodes
    .map((node) => visit(node, false))
    .filter((node): node is WarDataListTreeNode => !!node);
  return { nodes: out, matched, ancestors };
}


// ---------------------------------------------------------------- selection

export type WarDataListTriState = 'checked' | 'unchecked' | 'indeterminate';


export function triState(
  leafKeys: readonly (string | number)[],
  selected: ReadonlySet<string | number>,
): WarDataListTriState {
  if (!leafKeys.length) return 'unchecked';
  let count = 0;
  for (const key of leafKeys) if (selected.has(key)) count++;
  if (count === 0) return 'unchecked';
  return count === leafKeys.length ? 'checked' : 'indeterminate';
}


export function descendantKeys(
  node: WarDataListTreeNode,
  leavesOnly = false,
): (string | number)[] {
  const out: (string | number)[] = [];
  const walk = (list: readonly WarDataListTreeNode[]) => {
    for (const child of list) {
      if (!leavesOnly || !child.children.length) out.push(child.key);
      walk(child.children);
    }
  };
  walk(node.children);
  return out.length || !leavesOnly ? out : [];
}
