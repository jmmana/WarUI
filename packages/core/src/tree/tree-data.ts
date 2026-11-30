import { isDevelopment } from '../listbox/dev.js';
import { getPath } from '../listbox/options.js';

/** What to do with the later of two nodes that resolve to the same key. */
export type TreeDuplicateKeyPolicy = 'error' | 'firstWins' | 'lastWins';

/** Diagnostics reported while binding data. The payloads match the `dataError` event detail. */
export type TreeDataError =
  | { code: 'DUPLICATE_KEY'; key: string; paths: string[] }
  | { code: 'MISSING_KEY'; path: string; message?: string }
  | { code: 'INVALID_NODE'; path: string }
  | { code: 'INVALID_DATA' }
  | { code: 'CIRCULAR_REFERENCE'; path: string };

export interface TreeDataNode<T> {
  /** Resolved key, normalised with `String()`. */
  readonly key: string;
  readonly item: T;
  /** Visible text. Always plain text, never markup. */
  label: string;
  /** Accessible name: `nodeAriaLabel` when it resolves to text, otherwise the label. */
  ariaLabel: string;
  /** Zero-based depth. `aria-level` is `depth + 1`. */
  readonly depth: number;
  /** Source index path such as `0/2/1`, used in diagnostics. */
  readonly path: string;
  readonly parent: TreeDataNode<T> | undefined;
  readonly children: TreeDataNode<T>[];
  /** `aria-setsize`: number of bound siblings, including this node. */
  setSize: number;
  /** `aria-posinset`: one-based position among the bound siblings. */
  posInSet: number;
}

export interface TreeDataOptions<T> {
  /** Only the nested (hierarchical) shape is supported for now. */
  dataShape?: 'hierarchical';
  /** Field path (dotted allowed) or function. Default `'id'`. */
  nodeKey?: string | ((item: T, parentKey: string | undefined) => unknown);
  /** Field path or function. Default `'label'`. */
  nodeLabel?: string | ((item: T, node: TreeDataNode<T>) => unknown);
  /** Overrides the accessible name without changing the visible label. */
  nodeAriaLabel?: string | ((item: T, node: TreeDataNode<T>) => unknown);
  /** Field path holding the child array. Default `'children'`. */
  nodeChildren?: string;
  /** Default `'error'`. */
  duplicateKeyPolicy?: TreeDuplicateKeyPolicy;
  /**
   * Receives development warnings. When omitted, warnings go to `console.warn` in
   * development builds only.
   */
  onWarn?: (message: string) => void;
}

export interface TreeData<T> {
  readonly roots: readonly TreeDataNode<T>[];
  readonly errors: readonly TreeDataError[];
  /** Number of bound nodes. */
  readonly size: number;
  getNode(key: string | number | bigint): TreeDataNode<T> | undefined;
}

function isNodeRecord(value: unknown): value is object {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isKeyValue(value: unknown): value is string | number | bigint {
  return (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'bigint'
  );
}

/**
 * Binds a nested array to a tree of nodes. Never throws on bad data: problems are collected
 * in `errors` and the offending items are skipped, except for missing keys where the node
 * is kept under a synthetic key `#<path>`.
 *
 * Keys are global: the same key under two parents is a duplicate. Use a key function that
 * receives `parentKey` to build composite keys.
 */
export function buildTreeData<T = unknown>(
  data: readonly T[] | null | undefined,
  options: TreeDataOptions<T> = {},
): TreeData<T> {
  const errors: TreeDataError[] = [];
  const roots: TreeDataNode<T>[] = [];
  const byKey = new Map<string, TreeDataNode<T>>();
  const policy = options.duplicateKeyPolicy ?? 'error';
  const nodeKey = options.nodeKey ?? 'id';
  const nodeLabel = options.nodeLabel ?? 'label';
  const nodeChildren = options.nodeChildren ?? 'children';

  const warn = (message: string): void => {
    if (options.onWarn) options.onWarn(message);
    else if (isDevelopment()) console.warn(`[warui] ${message}`);
  };

  const resolveKey = (
    item: T,
    parentKey: string | undefined,
    path: string,
  ): string => {
    let raw: unknown;
    try {
      raw =
        typeof nodeKey === 'function'
          ? nodeKey(item, parentKey)
          : getPath(item, nodeKey);
    } catch (error) {
      errors.push({
        code: 'MISSING_KEY',
        path,
        message: error instanceof Error ? error.message : String(error),
      });
      return `#${path}`;
    }
    if (isKeyValue(raw)) return String(raw);
    errors.push({ code: 'MISSING_KEY', path });
    return `#${path}`;
  };

  const resolveText = (
    accessor: string | ((item: T, node: TreeDataNode<T>) => unknown),
    item: T,
    node: TreeDataNode<T>,
  ): unknown => {
    try {
      return typeof accessor === 'function'
        ? accessor(item, node)
        : getPath(item, accessor);
    } catch (error) {
      warn(
        `Accessor for node ${node.key} threw: ${error instanceof Error ? error.message : String(error)}`,
      );
      return undefined;
    }
  };

  const forget = (node: TreeDataNode<T>): void => {
    byKey.delete(node.key);
    node.children.forEach(forget);
  };

  const visit = (
    items: readonly unknown[],
    parent: TreeDataNode<T> | undefined,
    siblings: TreeDataNode<T>[],
    ancestors: Set<unknown>,
  ): void => {
    items.forEach((raw, index) => {
      const path = parent ? `${parent.path}/${index}` : String(index);
      if (!isNodeRecord(raw)) {
        errors.push({ code: 'INVALID_NODE', path });
        return;
      }
      if (ancestors.has(raw)) {
        errors.push({ code: 'CIRCULAR_REFERENCE', path });
        return;
      }
      const item = raw as T;
      const key = resolveKey(item, parent?.key, path);

      const existing = byKey.get(key);
      if (existing) {
        errors.push({ code: 'DUPLICATE_KEY', key, paths: [existing.path, path] });
        let isAncestor = false;
        for (let n = parent; n; n = n.parent) if (n === existing) isAncestor = true;
        // A node cannot replace one of its own ancestors, so that case keeps the first.
        if (policy !== 'lastWins' || isAncestor) return;
        const list = existing.parent ? existing.parent.children : roots;
        list.splice(list.indexOf(existing), 1);
        forget(existing);
      }

      const node: TreeDataNode<T> = {
        key,
        item,
        label: '',
        ariaLabel: '',
        depth: parent ? parent.depth + 1 : 0,
        path,
        parent,
        children: [],
        setSize: 0,
        posInSet: 0,
      };
      siblings.push(node);
      byKey.set(key, node);

      const label = resolveText(nodeLabel, item, node);
      if (label === null || label === undefined) {
        warn(`Node ${key} has no label; rendering an empty label.`);
        node.label = '';
      } else {
        node.label = String(label);
      }

      const aria =
        options.nodeAriaLabel === undefined
          ? undefined
          : resolveText(options.nodeAriaLabel, item, node);
      node.ariaLabel =
        aria === null || aria === undefined || aria === ''
          ? node.label
          : String(aria);

      const kids = getPath(item, nodeChildren);
      if (Array.isArray(kids) && kids.length > 0) {
        ancestors.add(raw);
        visit(kids, node, node.children, ancestors);
        ancestors.delete(raw);
      }
    });
  };

  if (data !== null && data !== undefined) {
    if (Array.isArray(data)) visit(data, undefined, roots, new Set());
    else errors.push({ code: 'INVALID_DATA' });
  }

  const number = (list: readonly TreeDataNode<T>[]): void => {
    list.forEach((node, i) => {
      node.setSize = list.length;
      node.posInSet = i + 1;
      number(node.children);
    });
  };
  number(roots);

  return {
    roots,
    errors,
    size: byKey.size,
    getNode: (key) => byKey.get(String(key)),
  };
}

/**
 * Turns a node key into a valid, collision-free DOM id. Every character outside
 * `[A-Za-z0-9-]` (including `_`) becomes `_<hex code point>_`, so different keys never
 * share an id, and the `war-tree-` prefix guarantees a letter at the start.
 */
export function treeNodeDomId(key: string, prefix = 'war-tree'): string {
  const body = Array.from(key)
    .map((ch) =>
      /[A-Za-z0-9-]/.test(ch) ? ch : `_${ch.codePointAt(0)?.toString(16)}_`,
    )
    .join('');
  return `${prefix}-${body}`;
}