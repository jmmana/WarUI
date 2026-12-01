import { isDevelopment } from '../listbox/dev.js';
import { normalizeKey, type KeyType, type TreeKey } from './key.js';

export interface TreeDataError {
  readonly code: 'invalid-key' | 'duplicate-key' | 'load-failed';
  readonly key: unknown;
  readonly message: string;
  readonly cause?: unknown;
}

/** A property name of the item, or a function that derives the value. */
export type Accessor<T extends object, R> =
  | (keyof T & string)
  | ((item: T) => R);

function read<T extends object, R>(accessor: Accessor<T, R>, item: T): R {
  return typeof accessor === 'function'
    ? accessor(item)
    : (item[accessor] as unknown as R);
}

type MaybePromise<R> = R | Promise<R>;

export type TreeListener = (keys: readonly TreeKey[] | undefined) => void;

/** What an adapter author supplies. */
export interface TreeDataAdapterConfig<T> {
  getRoots: () => MaybePromise<readonly T[]>;
  getChildren: (item: T) => MaybePromise<readonly T[]>;
  getKey: (item: T) => TreeKey;
  /** Defaults to `String(key)`. */
  getLabel?: (item: T) => string;
  /** When omitted, every node is assumed to have children until they are loaded. */
  hasChildren?: (item: T) => boolean;
  /**
   * Keys of the ancestors of a key, ordered from the root, without the key itself.
   * Return `undefined` for an unknown key. Needed to reveal nodes that are not loaded yet.
   */
  getAncestorKeys?: (
    key: TreeKey,
  ) => MaybePromise<readonly TreeKey[] | undefined>;
}

/** A data adapter: the config plus change notification. Build one with `createDataAdapter`. */
export interface TreeDataAdapter<T> extends TreeDataAdapterConfig<T> {
  /** Asks bound trees to reconcile the given keys, or everything when no keys are given. */
  notify: (keys?: readonly TreeKey[]) => void;
  subscribe: (listener: TreeListener) => () => void;
}

export function createDataAdapter<T>(
  config: TreeDataAdapterConfig<T>,
): TreeDataAdapter<T> {
  const listeners = new Set<TreeListener>();
  const { getLabel, hasChildren, getAncestorKeys } = config;
  return {
    getRoots: () => config.getRoots(),
    getChildren: (item: T) => config.getChildren(item),
    getKey: (item: T) => config.getKey(item),
    ...(getLabel
      ? { getLabel: (item: T) => getLabel.call(config, item) }
      : {}),
    ...(hasChildren
      ? { hasChildren: (item: T) => hasChildren.call(config, item) }
      : {}),
    ...(getAncestorKeys
      ? {
          getAncestorKeys: (key: TreeKey) =>
            getAncestorKeys.call(config, key),
        }
      : {}),
    notify: (keys) => {
      for (const listener of [...listeners]) listener(keys);
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export interface FlatAdapterOptions<T extends object> {
  key: Accessor<T, TreeKey>;
  parentKey: Accessor<T, TreeKey | null | undefined>;
  label?: Accessor<T, string>;
  keyType?: KeyType;
  onDataError?: (error: TreeDataError) => void;
}

export interface FlatAdapter<T> extends TreeDataAdapter<T> {
  /** Rows whose parent key matches no row. They are listed as roots so they stay visible. */
  readonly orphans: readonly T[];
}

/** Reference adapter for a flat list linked by parent keys. Rows without a parent are roots. */
export function createFlatAdapter<T extends object>(
  rows: readonly T[],
  options: FlatAdapterOptions<T>,
): FlatAdapter<T> {
  const keyType = options.keyType ?? 'strict';
  const report = (error: TreeDataError): void => options.onDataError?.(error);
  const idOf = new Map<T, TreeKey>();
  const rowOf = new Map<TreeKey, T>();
  for (const row of rows) {
    const raw = read(options.key, row);
    const id = normalizeKey(raw, keyType);
    if (!id.ok) {
      report({ code: 'invalid-key', key: raw, message: id.reason });
      continue;
    }
    if (rowOf.has(id.key)) {
      report({
        code: 'duplicate-key',
        key: id.key,
        message: `Duplicate key ${String(id.key)}; the first row wins.`,
      });
      continue;
    }
    rowOf.set(id.key, row);
    idOf.set(row, id.key);
  }

  const roots: T[] = [];
  const orphans: T[] = [];
  const children = new Map<TreeKey, T[]>();
  const parents = new Map<TreeKey, TreeKey | null>();
  for (const [id, row] of rowOf) {
    const rawParent = read(options.parentKey, row);
    if (rawParent === null || rawParent === undefined) {
      roots.push(row);
      parents.set(id, null);
      continue;
    }
    const parent = normalizeKey(rawParent, keyType);
    if (!parent.ok) {
      report({ code: 'invalid-key', key: rawParent, message: parent.reason });
    }
    if (parent.ok && parent.key !== id && rowOf.has(parent.key)) {
      const list = children.get(parent.key);
      if (list) list.push(row);
      else children.set(parent.key, [row]);
      parents.set(id, parent.key);
    } else {
      orphans.push(row);
      roots.push(row);
      parents.set(id, null);
    }
  }

  const { label } = options;
  const keyOf = (item: T): TreeKey => idOf.get(item) ?? read(options.key, item);
  const adapter = createDataAdapter<T>({
    getRoots: () => [...roots],
    getChildren: (item) => children.get(keyOf(item)) ?? [],
    getKey: keyOf,
    hasChildren: (item) => (children.get(keyOf(item))?.length ?? 0) > 0,
    ...(label ? { getLabel: (item: T) => read(label, item) } : {}),
    getAncestorKeys: (key) => {
      const start = normalizeKey(key, keyType);
      if (!start.ok || !parents.has(start.key)) return undefined;
      const chain: TreeKey[] = [];
      const seen = new Set<TreeKey>([start.key]);
      for (
        let parent = parents.get(start.key) ?? null;
        parent !== null && !seen.has(parent);
        parent = parents.get(parent) ?? null
      ) {
        seen.add(parent);
        chain.unshift(parent);
      }
      return chain;
    },
  });
  return Object.assign(adapter, { orphans });
}

export interface HierarchicalAdapterOptions<T extends object> {
  key: Accessor<T, TreeKey>;
  label?: Accessor<T, string>;
  children: Accessor<T, readonly T[] | null | undefined>;
}

/** Reference adapter for nested items (each item lists its children). */
export function createHierarchicalAdapter<T extends object>(
  roots: readonly T[],
  options: HierarchicalAdapterOptions<T>,
): TreeDataAdapter<T> {
  const childrenOf = (item: T): readonly T[] =>
    read(options.children, item) ?? [];
  const { label } = options;
  return createDataAdapter<T>({
    getRoots: () => roots,
    getChildren: childrenOf,
    getKey: (item) => read(options.key, item),
    hasChildren: (item) => childrenOf(item).length > 0,
    ...(label ? { getLabel: (item: T) => read(label, item) } : {}),
  });
}

/** Options that select where the tree data comes from. */
export interface TreeDataSourceOptions<T extends object> {
  /** Takes precedence over `data` and `dataShape`. */
  dataAdapter?: TreeDataAdapter<T>;
  data?: readonly T[];
  /** Built-in shape of `data`. Default `'hierarchical'`. */
  dataShape?: 'hierarchical' | 'flat';
  /** Built-in shapes: key accessor. Default `'id'`. */
  key?: Accessor<T, TreeKey>;
  /** Built-in shapes: label accessor. Default `String(key)`. */
  label?: Accessor<T, string>;
  /** Hierarchical shape: children accessor. Default `'children'`. */
  children?: Accessor<T, readonly T[] | null | undefined>;
  /** Flat shape: parent key accessor. Default `'parentId'`. */
  parentKey?: Accessor<T, TreeKey | null | undefined>;
  keyType?: KeyType;
  onDataError?: (error: TreeDataError) => void;
  /** Receives warnings. Without it, warnings go to `console.warn` in development only. */
  onWarn?: (message: string) => void;
}

function warn(
  options: { onWarn?: (message: string) => void },
  message: string,
): void {
  if (options.onWarn) options.onWarn(message);
  else if (isDevelopment()) console.warn(`[warui] ${message}`);
}

/** Picks the adapter: `dataAdapter` wins over `data` and `dataShape`, with a warning if both are set. */
export function resolveDataAdapter<T extends object>(
  options: TreeDataSourceOptions<T>,
): TreeDataAdapter<T> {
  if (options.dataAdapter) {
    if (options.data !== undefined || options.dataShape !== undefined) {
      warn(
        options,
        'dataAdapter takes precedence over data and dataShape; the latter are ignored.',
      );
    }
    return options.dataAdapter;
  }
  const data = options.data ?? [];
  const key = options.key ?? ('id' as never);
  const label = options.label ? { label: options.label } : {};
  if (options.dataShape === 'flat') {
    return createFlatAdapter(data, {
      key,
      parentKey: options.parentKey ?? ('parentId' as never),
      keyType: options.keyType ?? 'strict',
      ...label,
      ...(options.onDataError ? { onDataError: options.onDataError } : {}),
    });
  }
  return createHierarchicalAdapter(data, {
    key,
    children: options.children ?? ('children' as never),
    ...label,
  });
}