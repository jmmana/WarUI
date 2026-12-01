import { resolveFieldPath } from '../grid/field-path.js';
import { isDevelopment } from '../listbox/dev.js';

/** A node key. Keys are compared by their string form, so `1` and `'1'` are the same key. */
export type TreeKey = string | number;

/**
 * What to do with a flat row whose parent does not exist.
 * `promoteToRoot` keeps it as a root, `drop` removes it and its subtree, `drop-silent` is
 * `drop` without a diagnostic, and `error` reports it and throws {@link TreeDataException}.
 */
export type OrphanPolicy = 'promoteToRoot' | 'drop' | 'drop-silent' | 'error';

export type TreeDataErrorCode =
  | 'INVALID_CHILDREN'
  | 'ORPHAN'
  | 'CYCLE'
  | 'DUPLICATE_KEY';

/** The payload of a `dataError` diagnostic. */
export interface TreeDataError {
  readonly code: TreeDataErrorCode;
  readonly key: TreeKey;
  readonly parentKey?: unknown;
  readonly message: string;
}

/** A field path or a function that reads a value from an item. */
export type TreeAccessor<T, R> = string | ((item: T) => R);

export interface TreeDataOptions<T> {
  /** Field path or function giving the unique key of an item. */
  nodeKey: TreeAccessor<T, TreeKey>;
  /** `'hierarchical'` (default) or `'flat'` rows that point at their parent. */
  dataShape?: 'hierarchical' | 'flat' | undefined;
  /**
   * Where the descendants live (hierarchical shape). Default `'children'`. A function may
   * return a fresh array on every call. Arrays and other iterables are accepted, `null` and
   * `undefined` mean no children; anything else reports `INVALID_CHILDREN`.
   */
  nodeChildren?: TreeAccessor<T, Iterable<T> | null | undefined> | undefined;
  /**
   * Tells whether an item is a parent even when its children are not loaded (hierarchical
   * shape). When set it decides the parent status and loaded children of a node for which it
   * returns a falsy value are ignored.
   */
  nodeHasChildren?: TreeAccessor<T, unknown> | undefined;
  /** Parent reference of a flat row. Default `'parentId'`. */
  parentKey?: TreeAccessor<T, unknown> | undefined;
  /** Parent value that marks a root, besides `null` and `undefined`. Default `null`. */
  rootParentValue?: unknown;
  /** Default `'promoteToRoot'`. */
  orphanPolicy?: OrphanPolicy | undefined;
  onDataError?: ((error: TreeDataError) => void) | undefined;
  /** Receives development warnings. Defaults to `console.warn`. */
  onWarn?: ((message: string) => void) | undefined;
}

export interface TreeDataNode<T> {
  key: TreeKey;
  item: T;
  /** Zero for roots. `aria-level` is `depth + 1`. */
  depth: number;
  /** 1-based position among siblings (`aria-posinset`). */
  posInSet: number;
  /** Number of siblings including this node (`aria-setsize`). */
  setSize: number;
  /** The node is a parent, even if `children` is empty (unloaded branch). */
  hasChildren: boolean;
  children: TreeDataNode<T>[];
}

export interface TreeData<T> {
  roots: TreeDataNode<T>[];
  errors: TreeDataError[];
}

/** Thrown by a flat build when `orphanPolicy` is `'error'` and a row has no parent. */
export class TreeDataException extends Error {
  override name = 'TreeDataException';

  constructor(readonly error: TreeDataError) {
    super(error.message);
  }
}

type Report = (error: TreeDataError) => void;

const read = <T>(item: T, accessor: TreeAccessor<T, unknown>): unknown =>
  typeof accessor === 'function'
    ? accessor(item)
    : resolveFieldPath(item, accessor);

const createNode = <T>(
  key: TreeKey,
  item: T,
  depth: number,
): TreeDataNode<T> => ({
  key,
  item,
  depth,
  posInSet: 1,
  setSize: 1,
  hasChildren: false,
  children: [],
});

const place = <T>(nodes: readonly TreeDataNode<T>[]): void => {
  nodes.forEach((node, i) => {
    node.posInSet = i + 1;
    node.setSize = nodes.length;
  });
};

/**
 * Builds the node tree from hierarchical or flat (parentKey) data. Node identity is the key,
 * so rebuilding from fresh arrays yields the same keys. Diagnostics go to `onDataError` and
 * are also returned in `errors`.
 */
export function buildTree<T>(
  items: readonly T[],
  options: TreeDataOptions<T>,
): TreeData<T> {
  const errors: TreeDataError[] = [];
  const report: Report = (error) => {
    errors.push(error);
    options.onDataError?.(error);
  };
  const roots =
    options.dataShape === 'flat'
      ? buildFlat(items, options, report)
      : buildHierarchical(items, options, report);
  return { roots, errors };
}

function childrenOf<T>(
  item: T,
  key: TreeKey,
  options: TreeDataOptions<T>,
  report: Report,
): readonly T[] {
  const value = read(item, options.nodeChildren ?? 'children');
  if (value === null || value === undefined) return [];
  if (Array.isArray(value)) return value as T[];
  if (typeof value === 'object' && Symbol.iterator in value)
    return Array.from(value as Iterable<T>);
  report({
    code: 'INVALID_CHILDREN',
    key,
    message: `nodeChildren of "${String(key)}" did not return an array or iterable; the node is a leaf.`,
  });
  return [];
}

function buildHierarchical<T>(
  items: readonly T[],
  options: TreeDataOptions<T>,
  report: Report,
): TreeDataNode<T>[] {
  const seen = new Set<string>();
  const ancestors = new Set<string>();
  const warn = (message: string): void => {
    if (!isDevelopment()) return;
    (options.onWarn ?? ((m: string) => console.warn(`[warui] ${m}`)))(message);
  };

  const make = (list: readonly T[], depth: number): TreeDataNode<T>[] => {
    const nodes: TreeDataNode<T>[] = [];
    for (const item of list) {
      const key = read(item, options.nodeKey) as TreeKey;
      const id = String(key);
      if (ancestors.has(id)) {
        report({
          code: 'CYCLE',
          key,
          message: `Node "${id}" is its own ancestor; the repeated node is skipped.`,
        });
        continue;
      }
      if (seen.has(id)) {
        report({
          code: 'DUPLICATE_KEY',
          key,
          message: `Duplicate node key "${id}"; the first node wins.`,
        });
        continue;
      }
      seen.add(id);
      const node = createNode(key, item, depth);
      const loaded = childrenOf(item, key, options, report);
      const declared =
        options.nodeHasChildren === undefined
          ? undefined
          : Boolean(read(item, options.nodeHasChildren));
      if (declared === false && loaded.length > 0)
        warn(
          `nodeHasChildren is false for "${id}" but it has children; the children are ignored.`,
        );
      if (declared !== false && loaded.length > 0) {
        ancestors.add(id);
        node.children = make(loaded, depth + 1);
        ancestors.delete(id);
      }
      node.hasChildren = declared ?? node.children.length > 0;
      nodes.push(node);
    }
    place(nodes);
    return nodes;
  };

  return make(items, 0);
}

function buildFlat<T>(
  rows: readonly T[],
  options: TreeDataOptions<T>,
  report: Report,
): TreeDataNode<T>[] {
  const parentAccessor = options.parentKey ?? 'parentId';
  const policy = options.orphanPolicy ?? 'promoteToRoot';
  const rootValue = options.rootParentValue ?? null;
  const rootId = rootValue === null ? undefined : String(rootValue);

  const byId = new Map<string, TreeDataNode<T>>();
  const order: TreeDataNode<T>[] = [];
  const parents: unknown[] = [];
  for (const row of rows) {
    const key = read(row, options.nodeKey) as TreeKey;
    const id = String(key);
    if (byId.has(id)) {
      report({
        code: 'DUPLICATE_KEY',
        key,
        message: `Duplicate row key "${id}"; the first row wins.`,
      });
      continue;
    }
    const node = createNode(key, row, 0);
    byId.set(id, node);
    order.push(node);
    parents.push(read(row, parentAccessor));
  }

  const roots: TreeDataNode<T>[] = [];
  const dropped: TreeDataNode<T>[] = [];
  order.forEach((node, i) => {
    const parentValue = parents[i];
    // A row naming rootParentValue is a root even if a row with that id exists.
    if (
      parentValue === null ||
      parentValue === undefined ||
      (rootId !== undefined && String(parentValue) === rootId)
    ) {
      roots.push(node);
      return;
    }
    const parent = byId.get(String(parentValue));
    if (parent) {
      parent.children.push(node);
      return;
    }
    if (policy !== 'drop-silent') {
      const error: TreeDataError = {
        code: 'ORPHAN',
        key: node.key,
        parentKey: parentValue,
        message: `Row "${String(node.key)}" points at missing parent "${String(parentValue)}".`,
      };
      report(error);
      if (policy === 'error') throw new TreeDataException(error);
    }
    if (policy === 'promoteToRoot') roots.push(node);
    else dropped.push(node);
  });

  // Iterative walk: linear time and safe for very deep chains.
  const visited = new Set<TreeDataNode<T>>();
  const walk = (start: TreeDataNode<T>[]): void => {
    const stack: [TreeDataNode<T>[], number][] = [[start, 0]];
    for (let top = stack.pop(); top; top = stack.pop()) {
      const [list, depth] = top;
      place(list);
      for (const node of list) {
        if (visited.has(node)) continue;
        visited.add(node);
        node.depth = depth;
        node.hasChildren = node.children.length > 0;
        stack.push([node.children, depth + 1]);
      }
    }
  };
  walk(roots);
  // Dropped orphans take their subtree with them without being reported again.
  for (const node of dropped) walk([node]);

  // What is still unvisited sits in, or below, a cycle (including a row that is its own parent).
  order.forEach((node, i) => {
    if (visited.has(node)) return;
    report({
      code: 'CYCLE',
      key: node.key,
      parentKey: parents[i],
      message: `Row "${String(node.key)}" is part of, or below, a parent cycle and is skipped.`,
    });
  });

  return roots;
}