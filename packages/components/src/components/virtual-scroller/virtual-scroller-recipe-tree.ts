import { type WarVirtualizerScrollElement, type WarVirtualizer, createVirtualizer } from './virtual-scroller-core.js';

// ------------------------------------------------------------- F18: tree

export interface WarTreeNode {
  key: string;
  label: string;
  children?: WarTreeNode[];
  /** Children come from a loader the first time the node opens. */
  lazy?: boolean;
}

export interface WarFlatTreeNode {
  key: string;
  label: string;
  level: number;
  parent: string | null;
  expandable: boolean;
  expanded: boolean;
  setSize: number;
  posInSet: number;
}

/** Flattens the visible nodes; ARIA numbers are relative to the siblings. */
export function flattenWarTreeVisible(
  roots: readonly WarTreeNode[],
  expanded: ReadonlySet<string>,
): WarFlatTreeNode[] {
  const out: WarFlatTreeNode[] = [];
  const walk = (
    nodes: readonly WarTreeNode[],
    level: number,
    parent: string | null,
  ): void => {
    nodes.forEach((node, i) => {
      const expandable = Boolean(node.children?.length || node.lazy);
      const open = expandable && expanded.has(node.key);
      out.push({
        key: node.key,
        label: node.label,
        level,
        parent,
        expandable,
        expanded: open,
        setSize: nodes.length,
        posInSet: i + 1,
      });
      if (open && node.children) walk(node.children, level + 1, node.key);
    });
  };
  walk(roots, 1, null);
  return out;
}

export interface WarVirtualTreeOptions {
  roots: WarTreeNode[];
  rowHeight: number;
  overscan?: number;
  expanded?: Iterable<string>;
  /** Loads the children of a lazy node. */
  loadChildren?: (node: WarTreeNode) => Promise<WarTreeNode[]>;
  onExpandChange?: (keys: string[]) => void;
  getScrollElement: () => WarVirtualizerScrollElement | null;
}

export interface WarVirtualTree {
  virtualizer: WarVirtualizer;
  flat(): WarFlatTreeNode[];
  /** How many times the array was rebuilt; unchanged input is memoized. */
  flattenCount(): number;
  expandedKeys(): string[];
  /** Toggles a node; the node under the anchor stays where it is. */
  toggle(key: string): Promise<void>;
  expandAll(): void;
  collapseAll(): void;
  /** Opens the ancestors, waits for lazy loads, then scrolls to the node. */
  scrollToKey(key: string): Promise<boolean>;
  /** Focus moves to the parent when the focused node's branch collapses. */
  focusAfterCollapse(focused: string, collapsed: string): string;
  destroy(): void;
}

const findPath = (
  nodes: readonly WarTreeNode[],
  key: string,
  path: WarTreeNode[] = [],
): WarTreeNode[] | null => {
  for (const node of nodes) {
    if (node.key === key) return [...path, node];
    const hit = node.children && findPath(node.children, key, [...path, node]);
    if (hit) return hit;
  }
  return null;
};

const lazyAncestor = (
  nodes: readonly WarTreeNode[],
  key: string,
): WarTreeNode | null => {
  for (const node of nodes) {
    if (node.lazy && !node.children && key.startsWith(`${node.key}/`))
      return node;
    const hit = node.children && lazyAncestor(node.children, key);
    if (hit) return hit;
  }
  return null;
};

/** The state that one tree keeps between calls. */
interface TreeState {
  opts: WarVirtualTreeOptions;
  expanded: Set<string>;
  cache: WarFlatTreeNode[] | null;
  flattens: number;
  virtualizer: WarVirtualizer;
}

/** Returns the flattened visible nodes, flattening again only after a change. */
function listTreeNodes(state: TreeState): WarFlatTreeNode[] {
  if (!state.cache) {
    state.flattens++;
    state.cache = flattenWarTreeVisible(state.opts.roots, state.expanded);
  }
  return state.cache;
}

/** Rebuilds the list after a change and keeps the anchor row where it was. */
function applyTreeChange(state: TreeState, anchorKey?: string): void {
  const { opts, virtualizer } = state;
  const before = anchorKey
    ? listTreeNodes(state).findIndex((n) => n.key === anchorKey)
    : -1;
  const offset = virtualizer.getScrollOffset();
  state.cache = null;
  virtualizer.setOptions({ count: listTreeNodes(state).length });
  if (before >= 0) {
    const after = listTreeNodes(state).findIndex((n) => n.key === anchorKey);
    // The anchor keeps its pixel position when rows appear above it.
    if (after >= 0 && after !== before)
      void virtualizer.scrollToOffset(
        offset + (after - before) * opts.rowHeight,
      );
  }
  opts.onExpandChange?.([...state.expanded]);
}

/** Collects the keys of every node that has children. */
function collectTreeKeys(
  nodes: readonly WarTreeNode[],
  into: string[],
): string[] {
  for (const node of nodes)
    if (node.children?.length) {
      into.push(node.key);
      collectTreeKeys(node.children, into);
    }
  return into;
}

/** Returns the key of the first row in view. */
function findTreeAnchor(state: TreeState): string | undefined {
  const first = Math.floor(
    state.virtualizer.getScrollOffset() / state.opts.rowHeight,
  );
  return listTreeNodes(state)[first]?.key;
}

/** Expands or collapses one node, loading its children when it is lazy. */
async function toggleTreeNode(state: TreeState, key: string): Promise<void> {
  const { opts, expanded } = state;
  const path = findPath(opts.roots, key);
  const node = path?.[path.length - 1];
  if (!node) return;
  const anchor = findTreeAnchor(state);
  if (expanded.has(key)) expanded.delete(key);
  else {
    if (node.lazy && !node.children && opts.loadChildren)
      node.children = await opts.loadChildren(node);
    expanded.add(key);
  }
  applyTreeChange(state, anchor);
}

/** Finds the path to a key, loading lazy ancestors on the way. */
async function resolveTreePath(
  state: TreeState,
  key: string,
): Promise<WarTreeNode[] | null> {
  const { opts } = state;
  let path = findPath(opts.roots, key);
  // A lazy ancestor holds the target's key as a prefix; load it, look again.
  for (let guard = 0; !path && guard < 32; guard++) {
    const lazy = lazyAncestor(opts.roots, key);
    if (!lazy || !opts.loadChildren) return null;
    lazy.children = await opts.loadChildren(lazy);
    path = findPath(opts.roots, key);
  }
  return path;
}

/** Expands the ancestors of a key and scrolls its row to the centre. */
async function scrollTreeToKey(
  state: TreeState,
  key: string,
): Promise<boolean> {
  const { opts, expanded } = state;
  const path = await resolveTreePath(state, key);
  if (!path) return false;
  for (const node of path.slice(0, -1)) {
    if (node.lazy && !node.children && opts.loadChildren)
      node.children = await opts.loadChildren(node);
    expanded.add(node.key);
  }
  applyTreeChange(state);
  const at = listTreeNodes(state).findIndex((n) => n.key === key);
  if (at < 0) return false;
  await state.virtualizer.scrollToIndex(at, { align: 'center' });
  return true;
}

/** Virtualizes a tree through its flattened visible nodes. */
export function createWarVirtualTree(
  opts: WarVirtualTreeOptions,
): WarVirtualTree {
  const state = { opts, expanded: new Set<string>(opts.expanded ?? []), cache: null, flattens: 0 } as unknown as TreeState;
  const flat = (): WarFlatTreeNode[] => listTreeNodes(state);
  state.virtualizer = createVirtualizer({
    count: flat().length,
    estimateSize: opts.rowHeight,
    overscan: opts.overscan ?? 3,
    getItemKey: (i) => flat()[i]?.key ?? i,
    getScrollElement: opts.getScrollElement,
  });
  return {
    virtualizer: state.virtualizer,
    flat,
    flattenCount: () => state.flattens,
    expandedKeys: () => [...state.expanded],
    toggle: (key) => toggleTreeNode(state, key),
    expandAll() {
      for (const key of collectTreeKeys(opts.roots, [])) state.expanded.add(key);
      applyTreeChange(state);
    },
    collapseAll() {
      state.expanded.clear();
      applyTreeChange(state);
    },
    scrollToKey: (key) => scrollTreeToKey(state, key),
    focusAfterCollapse(focused, collapsed) {
      const path = findPath(opts.roots, focused) ?? [];
      return path.slice(0, -1).some((n) => n.key === collapsed)
        ? collapsed
        : focused;
    },
    destroy: () => state.virtualizer.destroy(),
  };
}
