import { isThenable } from '../grid/data-source.js';

export type TreeKey = string | number;

/** A node as the app sees it. Fields other than `key` and `children` are free-form. */
export interface TreeItem {
  readonly key: TreeKey;
  readonly children?: readonly TreeItem[];
  readonly [field: string]: unknown;
}

/** Where to insert or move nodes. A missing `parentKey` means the root level. */
export interface TreePosition {
  readonly parentKey?: TreeKey;
  /** Index among the target's children. Out-of-range values clamp. Defaults to the end. */
  readonly index?: number;
}

export type TreeSourceMode = 'snapshot' | 'changeRecords';

/** Change records emitted by a stream in `changeRecords` mode. */
export type TreeChangeRecord =
  | {
      readonly op: 'add';
      readonly key: TreeKey;
      readonly parentKey?: TreeKey;
      readonly index?: number;
      readonly fields?: Readonly<Record<string, unknown>>;
      readonly children?: readonly TreeItem[];
    }
  | {
      readonly op: 'update';
      readonly key: TreeKey;
      readonly patch: Readonly<Record<string, unknown>>;
    }
  | { readonly op: 'remove'; readonly key: TreeKey }
  | {
      readonly op: 'move';
      readonly key: TreeKey;
      readonly parentKey?: TreeKey;
      readonly index?: number;
    };

/** What a source emits: a full snapshot, or one or more change records. */
export type TreeEmission =
  | readonly TreeItem[]
  | TreeChangeRecord
  | readonly TreeChangeRecord[];

/** The minimal observer protocol. RxJS observers and plain objects both fit. */
export interface TreeObserver<T> {
  next(value: T): void;
  error?(error: unknown): void;
  complete?(): void;
}

/**
 * The minimal subscribe protocol. `subscribe` may return an unsubscribe function,
 * an object with an `unsubscribe` method, or nothing.
 */
export interface TreeDataSource {
  subscribe(
    observer: TreeObserver<TreeEmission>,
  ): (() => void) | { unsubscribe(): void } | void;
}

export type TreeChangeOrigin = 'api' | 'observable';

/** The combined diff of one reconciliation pass. */
export interface TreeDataChange {
  readonly origin: TreeChangeOrigin;
  readonly added: readonly TreeKey[];
  readonly updated: readonly TreeKey[];
  readonly removed: readonly TreeKey[];
  /** Keys whose parent changed, or whose order among surviving siblings changed. */
  readonly moved: readonly TreeKey[];
  /** One combined announcement, for example `500 items added`. */
  readonly summary: string;
}

export interface TreeDataErrorEvent {
  readonly source: 'observable';
  readonly error: unknown;
}

export interface TreeDataEventMap {
  dataChange: TreeDataChange;
  dataError: TreeDataErrorEvent;
}

export type TreeDataErrorCode =
  | 'duplicate-key'
  | 'unknown-key'
  | 'invalid-move'
  | 'invalid-operation'
  | 'async-batch'
  | 'destroyed';

export class TreeDataError extends Error {
  override name = 'TreeDataError';

  constructor(
    readonly code: TreeDataErrorCode,
    message: string,
  ) {
    super(message);
  }
}

export interface TreeDataOptions {
  readonly data?: readonly TreeItem[];
  /**
   * When true the mutation methods and `batch` leave the store untouched and return the
   * new snapshot. The app feeds it back through `setData`.
   */
  readonly immutable?: boolean;
  /** Default for `batch`. A thrown error restores the pre-batch state. Defaults to true. */
  readonly rollbackOnError?: boolean;
  readonly dataSource?: TreeDataSource;
  readonly sourceMode?: TreeSourceMode;
  /** Receives errors thrown by event listeners. Defaults to rethrowing asynchronously. */
  readonly onListenerError?: (error: unknown) => void;
}

export interface TreeDataStore {
  getData(): readonly TreeItem[];
  has(key: TreeKey): boolean;
  /** Replaces the data. Nodes keep their identity by key. Applies even in immutable mode. */
  setData(items: readonly TreeItem[]): void;
  /** Replaces the source. The previous source is unsubscribed. `undefined` disconnects. */
  setDataSource(source: TreeDataSource | undefined): void;
  setSourceMode(mode: TreeSourceMode): void;
  getSourceMode(): TreeSourceMode;
  /** Mutation methods return the new snapshot in immutable mode, otherwise `undefined`. */
  addNodes(
    items: readonly TreeItem[],
    position?: TreePosition,
  ): readonly TreeItem[] | undefined;
  updateNode(
    key: TreeKey,
    patch: Readonly<Record<string, unknown>>,
  ): readonly TreeItem[] | undefined;
  removeNodes(keys: readonly TreeKey[]): readonly TreeItem[] | undefined;
  /** `index` is the position among the target's children after the node is lifted out. */
  moveNode(
    key: TreeKey,
    position?: TreePosition,
  ): readonly TreeItem[] | undefined;
  /**
   * Groups mutations into one reconciliation pass and one `dataChange`. Nested calls join
   * the outermost batch. The callback must be synchronous.
   */
  batch(
    fn: () => void,
    options?: { readonly rollbackOnError?: boolean },
  ): readonly TreeItem[] | undefined;
  on<K extends keyof TreeDataEventMap>(
    name: K,
    listener: (event: TreeDataEventMap[K]) => void,
  ): () => void;
  /** Unsubscribes from the source and ignores later emissions. */
  destroy(): void;
}

interface NodeRecord {
  readonly key: TreeKey;
  readonly fields: Readonly<Record<string, unknown>>;
  readonly parentKey: TreeKey | undefined;
  readonly children: readonly TreeKey[];
}

interface TreeState {
  readonly nodes: ReadonlyMap<TreeKey, NodeRecord>;
  readonly roots: readonly TreeKey[];
}

interface Working {
  nodes: Map<TreeKey, NodeRecord>;
  roots: readonly TreeKey[];
}

type Diff = Omit<TreeDataChange, 'origin' | 'summary'>;

/** Builds a one-line summary such as `500 items added, 30 items moved`. */
export function describeTreeChange(change: Diff): string {
  const groups = [
    ['added', change.added],
    ['updated', change.updated],
    ['removed', change.removed],
    ['moved', change.moved],
  ] as const;
  return groups
    .filter(([, keys]) => keys.length > 0)
    .map(
      ([verb, keys]) =>
        `${keys.length} ${keys.length === 1 ? 'item' : 'items'} ${verb}`,
    )
    .join(', ');
}

function childKeys(
  state: TreeState,
  parentKey: TreeKey | undefined,
): readonly TreeKey[] {
  return parentKey === undefined
    ? state.roots
    : (state.nodes.get(parentKey)?.children ?? []);
}

function setChildKeys(
  working: Working,
  parentKey: TreeKey | undefined,
  list: readonly TreeKey[],
): void {
  if (parentKey === undefined) {
    working.roots = list;
    return;
  }
  const node = requireNode(working, parentKey);
  working.nodes.set(parentKey, { ...node, children: list });
}

function requireNode(working: Working, key: TreeKey): NodeRecord {
  const node = working.nodes.get(key);
  if (!node)
    throw new TreeDataError('unknown-key', `Unknown tree key "${String(key)}".`);
  return node;
}

function clampIndex(index: number | undefined, length: number): number {
  if (index === undefined || Number.isNaN(index)) return length;
  return Math.max(0, Math.min(Math.trunc(index), length));
}

function shallowEqual(
  a: Readonly<Record<string, unknown>>,
  b: Readonly<Record<string, unknown>>,
): boolean {
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length &&
    keys.every((name) => name in b && Object.is(a[name], b[name]))
  );
}

function assertNewKeys(
  items: readonly TreeItem[],
  existing: ReadonlyMap<TreeKey, NodeRecord>,
  seen: Set<TreeKey>,
): void {
  for (const item of items) {
    if (existing.has(item.key) || seen.has(item.key))
      throw new TreeDataError(
        'duplicate-key',
        `Duplicate tree key "${String(item.key)}".`,
      );
    seen.add(item.key);
    if (item.children) assertNewKeys(item.children, existing, seen);
  }
}

function insertItem(
  working: Working,
  item: TreeItem,
  parentKey: TreeKey | undefined,
): void {
  const { key, children, ...rest } = item;
  const kids = (children ?? []).map((child) => {
    insertItem(working, child, key);
    return child.key;
  });
  working.nodes.set(key, {
    key,
    fields: Object.freeze(rest),
    parentKey,
    children: kids,
  });
}

function opAdd(
  working: Working,
  items: readonly TreeItem[],
  position: TreePosition,
): void {
  const { parentKey } = position;
  if (parentKey !== undefined) requireNode(working, parentKey);
  assertNewKeys(items, working.nodes, new Set());
  const list = childKeys(working, parentKey);
  const at = clampIndex(position.index, list.length);
  for (const item of items) insertItem(working, item, parentKey);
  setChildKeys(working, parentKey, [
    ...list.slice(0, at),
    ...items.map((item) => item.key),
    ...list.slice(at),
  ]);
}

function opUpdate(
  working: Working,
  key: TreeKey,
  patch: Readonly<Record<string, unknown>>,
): void {
  const node = requireNode(working, key);
  if ('key' in patch || 'children' in patch)
    throw new TreeDataError(
      'invalid-operation',
      'A patch cannot change "key" or "children".',
    );
  const merged = { ...node.fields, ...patch };
  if (shallowEqual(node.fields, merged)) return;
  working.nodes.set(key, { ...node, fields: Object.freeze(merged) });
}

function deleteSubtree(working: Working, key: TreeKey): void {
  const node = working.nodes.get(key);
  if (!node) return;
  working.nodes.delete(key);
  for (const child of node.children) deleteSubtree(working, child);
}

function opRemove(working: Working, keys: readonly TreeKey[]): void {
  for (const key of keys) {
    const node = working.nodes.get(key);
    if (!node) continue;
    setChildKeys(
      working,
      node.parentKey,
      childKeys(working, node.parentKey).filter((k) => k !== key),
    );
    deleteSubtree(working, key);
  }
}

function opMove(working: Working, key: TreeKey, position: TreePosition): void {
  const node = requireNode(working, key);
  const target = position.parentKey;
  if (target !== undefined) {
    requireNode(working, target);
    for (
      let p: TreeKey | undefined = target;
      p !== undefined;
      p = working.nodes.get(p)?.parentKey
    ) {
      if (p === key)
        throw new TreeDataError(
          'invalid-move',
          `Cannot move "${String(key)}" into itself or its own descendant.`,
        );
    }
  }
  setChildKeys(
    working,
    node.parentKey,
    childKeys(working, node.parentKey).filter((k) => k !== key),
  );
  const list = childKeys(working, target);
  const at = clampIndex(position.index, list.length);
  setChildKeys(working, target, [...list.slice(0, at), key, ...list.slice(at)]);
  working.nodes.set(key, { ...requireNode(working, key), parentKey: target });
}

function loadItems(
  items: readonly TreeItem[],
  parentKey: TreeKey | undefined,
  nodes: Map<TreeKey, NodeRecord>,
  previous: ReadonlyMap<TreeKey, NodeRecord>,
  seen: Set<TreeKey>,
): TreeKey[] {
  return items.map((item) => {
    const { key, children, ...rest } = item;
    if (seen.has(key))
      throw new TreeDataError(
        'duplicate-key',
        `Duplicate tree key "${String(key)}".`,
      );
    seen.add(key);
    const kids = loadItems(children ?? [], key, nodes, previous, seen);
    const before = previous.get(key);
    nodes.set(key, {
      key,
      fields:
        before && shallowEqual(before.fields, rest)
          ? before.fields
          : Object.freeze(rest),
      parentKey,
      children: kids,
    });
    return key;
  });
}

function replaceAll(working: Working, items: readonly TreeItem[]): void {
  const nodes = new Map<TreeKey, NodeRecord>();
  const roots = loadItems(items, undefined, nodes, working.nodes, new Set());
  working.nodes = nodes;
  working.roots = roots;
}

function applyRecord(working: Working, record: TreeChangeRecord): void {
  switch (record.op) {
    case 'add': {
      const item: TreeItem = {
        ...record.fields,
        key: record.key,
        ...(record.children ? { children: record.children } : {}),
      };
      opAdd(working, [item], record);
      break;
    }
    case 'update':
      opUpdate(working, record.key, record.patch);
      break;
    case 'remove':
      opRemove(working, [record.key]);
      break;
    case 'move':
      opMove(working, record.key, record);
      break;
    default:
      throw new TreeDataError(
        'invalid-operation',
        `Unknown change operation "${String((record as { op?: unknown }).op)}".`,
      );
  }
}

function stays(
  state: TreeState,
  key: TreeKey,
  parent: TreeKey | undefined,
): boolean {
  const node = state.nodes.get(key);
  return node !== undefined && node.parentKey === parent;
}

function diffStates(before: TreeState, after: TreeState): Diff {
  const added: TreeKey[] = [];
  const updated: TreeKey[] = [];
  const removed: TreeKey[] = [];
  const moved = new Set<TreeKey>();
  for (const [key, node] of after.nodes) {
    const previous = before.nodes.get(key);
    if (!previous) {
      added.push(key);
      continue;
    }
    if (previous.fields !== node.fields) updated.push(key);
    if (previous.parentKey !== node.parentKey) moved.add(key);
  }
  for (const key of before.nodes.keys())
    if (!after.nodes.has(key)) removed.push(key);
  for (const parent of [undefined, ...after.nodes.keys()]) {
    const was = childKeys(before, parent);
    const now = childKeys(after, parent);
    if (was === now) continue;
    const keptNow = now.filter((k) => stays(before, k, parent));
    const keptWas = was.filter((k) => stays(after, k, parent));
    keptNow.forEach((k, i) => {
      if (k !== keptWas[i]) moved.add(k);
    });
  }
  return { added, updated, removed, moved: [...moved] };
}

function toItems(state: TreeState): readonly TreeItem[] {
  const build = (key: TreeKey): TreeItem => {
    const node = state.nodes.get(key);
    if (!node) return { key };
    return node.children.length
      ? { ...node.fields, key, children: node.children.map(build) }
      : { ...node.fields, key };
  };
  return state.roots.map(build);
}

function toTeardown(
  result: ReturnType<TreeDataSource['subscribe']>,
): (() => void) | undefined {
  if (typeof result === 'function') return result;
  if (
    typeof result === 'object' &&
    result !== null &&
    typeof result.unsubscribe === 'function'
  )
    return () => result.unsubscribe();
  return undefined;
}

interface Subscription {
  closed: boolean;
  teardown: (() => void) | undefined;
}

/** Creates a framework-free tree data store with reconciliation, mutations and batching. */
export function createTreeData(options: TreeDataOptions = {}): TreeDataStore {
  const immutable = options.immutable ?? false;
  const rollbackDefault = options.rollbackOnError ?? true;
  const reportListener =
    options.onListenerError ??
    ((error: unknown) =>
      queueMicrotask(() => {
        throw error;
      }));
  let state: TreeState = { nodes: new Map(), roots: [] };
  let cache: { state: TreeState; items: readonly TreeItem[] } | undefined;
  let working: Working | undefined;
  let mode: TreeSourceMode = options.sourceMode ?? 'snapshot';
  let subscription: Subscription | undefined;
  let destroyed = false;

  type Listener<K extends keyof TreeDataEventMap> = (
    event: TreeDataEventMap[K],
  ) => void;
  const listeners: { [K in keyof TreeDataEventMap]: Set<Listener<K>> } = {
    dataChange: new Set(),
    dataError: new Set(),
  };

  function emit<K extends keyof TreeDataEventMap>(
    name: K,
    event: TreeDataEventMap[K],
  ): void {
    for (const listener of [...listeners[name]]) {
      try {
        listener(event);
      } catch (error) {
        reportListener(error);
      }
    }
  }

  function assertAlive(): void {
    if (destroyed)
      throw new TreeDataError('destroyed', 'The tree data store was destroyed.');
  }

  function publish(before: TreeState, origin: TreeChangeOrigin): void {
    const diff = diffStates(before, state);
    if (
      !diff.added.length &&
      !diff.updated.length &&
      !diff.removed.length &&
      !diff.moved.length
    )
      return;
    emit('dataChange', { origin, ...diff, summary: describeTreeChange(diff) });
  }

  function transact(
    work: (working: Working) => unknown,
    origin: TreeChangeOrigin,
    rollback: boolean,
    dry: boolean,
  ): readonly TreeItem[] | undefined {
    assertAlive();
    if (working) {
      work(working);
      return undefined;
    }
    const before = state;
    const draft: Working = {
      nodes: new Map(before.nodes),
      roots: before.roots,
    };
    working = draft;
    let failed = false;
    let failure: unknown;
    let forceRollback = false;
    try {
      const result = work(draft);
      if (isThenable(result)) {
        result.then(undefined, () => undefined);
        forceRollback = true;
        throw new TreeDataError(
          'async-batch',
          'batch() expected a synchronous callback.',
        );
      }
    } catch (error) {
      failed = true;
      failure = error;
    } finally {
      working = undefined;
    }
    if (failed && (rollback || dry || forceRollback)) throw failure;
    if (dry) return toItems({ nodes: draft.nodes, roots: draft.roots });
    state = { nodes: draft.nodes, roots: draft.roots };
    publish(before, origin);
    if (failed) throw failure;
    return undefined;
  }

  function fail(error: unknown): void {
    emit('dataError', { source: 'observable', error });
  }

  function finish(sub: Subscription): void {
    sub.closed = true;
    const teardown = sub.teardown;
    sub.teardown = undefined;
    if (!teardown) return;
    try {
      teardown();
    } catch (error) {
      fail(error);
    }
  }

  function releaseSource(): void {
    const current = subscription;
    subscription = undefined;
    if (current) finish(current);
  }

  function applyEmission(value: TreeEmission): void {
    try {
      if (mode === 'snapshot') {
        if (!Array.isArray(value))
          throw new TreeDataError(
            'invalid-operation',
            'snapshot mode expects an array of items.',
          );
        const items = value as readonly TreeItem[];
        transact((w) => replaceAll(w, items), 'observable', true, false);
      } else {
        const records = (
          Array.isArray(value) ? value : [value]
        ) as readonly TreeChangeRecord[];
        transact(
          (w) => {
            for (const record of records) applyRecord(w, record);
          },
          'observable',
          true,
          false,
        );
      }
    } catch (error) {
      fail(error);
    }
  }

  function setDataSource(source: TreeDataSource | undefined): void {
    assertAlive();
    releaseSource();
    if (!source) return;
    const sub: Subscription = { closed: false, teardown: undefined };
    subscription = sub;
    const live = () => !destroyed && subscription === sub && !sub.closed;
    const observer: TreeObserver<TreeEmission> = {
      next: (value) => {
        if (live()) applyEmission(value);
      },
      error: (error) => {
        if (!live()) return;
        fail(error);
        finish(sub);
      },
      complete: () => {
        if (live()) finish(sub);
      },
    };
    try {
      sub.teardown = toTeardown(source.subscribe(observer));
    } catch (error) {
      if (live()) {
        fail(error);
        finish(sub);
      }
      return;
    }
    if (sub.closed) finish(sub);
  }

  const store: TreeDataStore = {
    getData() {
      if (cache?.state !== state) cache = { state, items: toItems(state) };
      return cache.items;
    },
    has: (key) => state.nodes.has(key),
    setData(items) {
      transact((w) => replaceAll(w, items), 'api', true, false);
    },
    setDataSource,
    setSourceMode(next) {
      mode = next;
    },
    getSourceMode: () => mode,
    addNodes: (items, position = {}) =>
      transact((w) => opAdd(w, items, position), 'api', true, immutable),
    updateNode: (key, patch) =>
      transact((w) => opUpdate(w, key, patch), 'api', true, immutable),
    removeNodes: (keys) =>
      transact((w) => opRemove(w, keys), 'api', true, immutable),
    moveNode: (key, position = {}) =>
      transact((w) => opMove(w, key, position), 'api', true, immutable),
    batch: (fn, batchOptions = {}) =>
      transact(
        () => fn(),
        'api',
        batchOptions.rollbackOnError ?? rollbackDefault,
        immutable,
      ),
    on(name, listener) {
      const set = listeners[name];
      set.add(listener);
      return () => {
        set.delete(listener);
      };
    },
    destroy() {
      if (destroyed) return;
      releaseSource();
      destroyed = true;
      listeners.dataChange.clear();
      listeners.dataError.clear();
    },
  };

  if (options.data) store.setData(options.data);
  if (options.dataSource) setDataSource(options.dataSource);
  return store;
}
