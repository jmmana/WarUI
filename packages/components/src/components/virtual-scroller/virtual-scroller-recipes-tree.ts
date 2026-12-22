import {
  createVirtualizer,
  type WarVirtualizer,
  type WarVirtualizerScrollElement,
} from './virtual-scroller-core.js';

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
export function computeWarTreeFlat(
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

const getTreePath = (
  nodes: readonly WarTreeNode[],
  key: string,
  path: WarTreeNode[] = [],
): WarTreeNode[] | null => {
  for (const node of nodes) {
    if (node.key === key) return [...path, node];
    const hit =
      node.children && getTreePath(node.children, key, [...path, node]);
    if (hit) return hit;
  }
  return null;
};

const getLazyAncestor = (
  nodes: readonly WarTreeNode[],
  key: string,
): WarTreeNode | null => {
  for (const node of nodes) {
    if (node.lazy && !node.children && key.startsWith(`${node.key}/`))
      return node;
    const hit = node.children && getLazyAncestor(node.children, key);
    if (hit) return hit;
  }
  return null;
};

/** What one tree keeps between calls. */
interface TreeFlatState {
  options: WarVirtualTreeOptions;
  expanded: Set<string>;
  cache: WarFlatTreeNode[] | null;
  flattens: number;
}

/** The flat state plus the virtualizer that renders it. */
interface TreeState extends TreeFlatState {
  virtualizer: WarVirtualizer;
}

/** The flattened visible nodes, rebuilt only after a change. */
function getTreeFlat(state: TreeFlatState): WarFlatTreeNode[] {
  if (!state.cache) {
    state.flattens++;
    state.cache = computeWarTreeFlat(state.options.roots, state.expanded);
  }
  return state.cache;
}

/** Rebuilds the rows and keeps the anchor node at its pixel position. */
function applyTreeChange(state: TreeState, anchorKey?: string): void {
  const { virtualizer } = state;
  const before = anchorKey
    ? getTreeFlat(state).findIndex((n) => n.key === anchorKey)
    : -1;
  const offset = virtualizer.getScrollOffset();
  state.cache = null;
  virtualizer.setOptions({ count: getTreeFlat(state).length });
  if (before >= 0) {
    const after = getTreeFlat(state).findIndex((n) => n.key === anchorKey);
    // The anchor keeps its pixel position when rows appear above it.
    if (after >= 0 && after !== before)
      void virtualizer.scrollToOffset(
        offset + (after - before) * state.options.rowHeight,
      );
  }
  state.options.onExpandChange?.([...state.expanded]);
}

/** Collects the key of every node that has children. */
function getTreeKeys(nodes: readonly WarTreeNode[], into: string[]): string[] {
  for (const node of nodes)
    if (node.children?.length) {
      into.push(node.key);
      getTreeKeys(node.children, into);
    }
  return into;
}

/** The key of the first row in view. */
function getTreeAnchor(state: TreeState): string | undefined {
  const first = Math.floor(
    state.virtualizer.getScrollOffset() / state.options.rowHeight,
  );
  return getTreeFlat(state)[first]?.key;
}

/** Opens or closes a node, loading a lazy node's children first. */
async function toggleTreeNode(state: TreeState, key: string): Promise<void> {
  const { options, expanded } = state;
  const path = getTreePath(options.roots, key);
  const node = path?.[path.length - 1];
  if (!node) return;
  const anchor = getTreeAnchor(state);
  if (expanded.has(key)) expanded.delete(key);
  else {
    if (node.lazy && !node.children && options.loadChildren)
      node.children = await options.loadChildren(node);
    expanded.add(key);
  }
  applyTreeChange(state, anchor);
}

/** Finds the path to a key, loading lazy ancestors until it appears. */
async function resolveTreePath(
  state: TreeState,
  key: string,
): Promise<WarTreeNode[] | null> {
  const { roots, loadChildren } = state.options;
  let path = getTreePath(roots, key);
  // A lazy ancestor holds the target's key as a prefix; load it, look again.
  for (let guard = 0; !path && guard < 32; guard++) {
    const lazy = getLazyAncestor(roots, key);
    if (!lazy || !loadChildren) return null;
    lazy.children = await loadChildren(lazy);
    path = getTreePath(roots, key);
  }
  return path;
}

/** Opens the ancestors, waits for lazy loads, then scrolls to the node. */
async function handleTreeScrollToKey(
  state: TreeState,
  key: string,
): Promise<boolean> {
  const path = await resolveTreePath(state, key);
  if (!path) return false;
  for (const node of path.slice(0, -1)) {
    if (node.lazy && !node.children && state.options.loadChildren)
      node.children = await state.options.loadChildren(node);
    state.expanded.add(node.key);
  }
  applyTreeChange(state);
  const at = getTreeFlat(state).findIndex((n) => n.key === key);
  if (at < 0) return false;
  await state.virtualizer.scrollToIndex(at, { align: 'center' });
  return true;
}

/** Virtualizes a tree through its flattened visible nodes. */
export function createWarVirtualTree(
  opts: WarVirtualTreeOptions,
): WarVirtualTree {
  const flatState: TreeFlatState = {
    options: opts,
    expanded: new Set<string>(opts.expanded ?? []),
    cache: null,
    flattens: 0,
  };
  const virtualizer = createVirtualizer({
    count: getTreeFlat(flatState).length,
    estimateSize: opts.rowHeight,
    overscan: opts.overscan ?? 3,
    getItemKey: (i) => getTreeFlat(flatState)[i]?.key ?? i,
    getScrollElement: opts.getScrollElement,
  });
  const state: TreeState = Object.assign(flatState, { virtualizer });
  return {
    virtualizer: state.virtualizer,
    flat: () => getTreeFlat(state),
    flattenCount: () => state.flattens,
    expandedKeys: () => [...state.expanded],
    toggle: (key) => toggleTreeNode(state, key),
    expandAll() {
      for (const key of getTreeKeys(opts.roots, [])) state.expanded.add(key);
      applyTreeChange(state);
    },
    collapseAll() {
      state.expanded.clear();
      applyTreeChange(state);
    },
    scrollToKey: (key) => handleTreeScrollToKey(state, key),
    focusAfterCollapse(focused, collapsed) {
      const path = getTreePath(opts.roots, focused) ?? [];
      return path.slice(0, -1).some((n) => n.key === collapsed)
        ? collapsed
        : focused;
    },
    destroy: () => state.virtualizer.destroy(),
  };
}

export { computeWarTreeFlat as flattenWarTreeVisible };
