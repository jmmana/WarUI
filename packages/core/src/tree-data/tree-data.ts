/** Keys are normalized to strings. */
export type TreeKey = string;

export type TreeShape = 'hierarchical' | 'flat' | 'adjacency';

/** What to do when a node has several parents in an adjacency source. */
export type MultiParentPolicy = 'error' | 'firstEdge' | 'duplicate';

/** Whether selection is stored per placement (instance) or per data key. */
export type SelectionTracking = 'instance' | 'key';

export type Accessor<T> = string | ((item: T) => unknown);

export interface TreeAccessors<T> {
  /** Default `'id'`. */
  key?: Accessor<T>;
  /** Flat shape only. Default `'parentId'`. */
  parentId?: Accessor<T>;
  /** Hierarchical shape only. Default `'children'`. */
  children?: Accessor<T>;
  /** Marks a node whose children are not loaded. Default `'hasChildren'`. */
  hasChildren?: Accessor<T>;
}

export interface TreeEdge {
  parent: string | number;
  child: string | number;
}

export type TreeSource<T> =
  | { shape: 'hierarchical'; data: readonly T[] }
  | { shape: 'flat'; data: readonly T[] }
  | {
      shape: 'adjacency';
      data: { nodes: readonly T[]; edges: readonly TreeEdge[] };
    };

export interface TreeViewState {
  expanded: string[];
  selected: string[];
  focused?: string;
}

export type TreeExport = TreeSource<Record<string, unknown>> & {
  view?: TreeViewState;
};

export interface TreeDataOptions<T> {
  accessors?: TreeAccessors<T>;
  /** Default `'error'`. */
  multiParentPolicy?: MultiParentPolicy;
  /** Maximum number of instances (placements). Default 10000. */
  maxInstances?: number;
  /** Default `'instance'`. */
  selectionTracking?: SelectionTracking;
}

export type TreeFieldName = 'key' | 'parentId' | 'children' | 'hasChildren';

export interface TreeExportContext {
  key: string;
  parentKey: string | undefined;
  unloaded: boolean;
}

export interface TreeExportOptions<T> {
  /** Default: the shape the data was imported with. */
  shape?: TreeShape;
  includeViewState?: boolean;
  /** Overrides the written field names. */
  fields?: Partial<Record<TreeFieldName, string>>;
  /**
   * Produces the node's own fields. Required to export function accessors that have no field
   * name (unless `fields` names them). Structural fields are still added by the exporter.
   */
  mapper?: (item: T, context: TreeExportContext) => Record<string, unknown>;
  /**
   * Hierarchical and flat output cannot hold several parents. `'error'` (default) throws,
   * `'firstEdge'` keeps only the first parent of each node.
   */
  onMultiParent?: 'error' | 'firstEdge';
}

export interface TreeInstance {
  /** Deterministic key built from the data keys on the path from the root. */
  instanceKey: string;
  key: string;
  parentInstanceKey: string | undefined;
  path: readonly string[];
  depth: number;
}

export interface TreeRow<T> {
  instanceKey: string;
  /** Distinct DOM id for this placement. */
  id: string;
  key: string;
  item: T;
  depth: number;
  hasChildren: boolean;
  expanded: boolean;
  selected: boolean;
  focused: boolean;
  /** Number of other places where the same node appears. */
  alsoIn: number;
}

export interface TreeDataChange {
  added?: string[];
  removed?: string[];
  updated?: string[];
  remapped?: { from: string; to: string }[];
}

export type TreeDataErrorCode =
  | 'duplicateKey'
  | 'invalidKey'
  | 'unknownNode'
  | 'cycle'
  | 'multiParent'
  | 'instanceLimit'
  | 'keyConflict'
  | 'multiParentExport'
  | 'exportMapper';

export interface TreeDataErrorInfo {
  code: TreeDataErrorCode;
  message: string;
  key?: string;
}

export interface TreeDataEvents {
  dataChange: TreeDataChange;
  dataError: TreeDataErrorInfo;
}

export class TreeDataError extends Error {
  override name = 'TreeDataError';

  constructor(
    readonly code: TreeDataErrorCode,
    message: string,
    readonly key?: string,
  ) {
    super(message);
  }
}

const DEFAULT_FIELDS: Record<TreeFieldName, string> = {
  key: 'id',
  parentId: 'parentId',
  children: 'children',
  hasChildren: 'hasChildren',
};

/** Builds the instance key of a placement from its path of data keys. */
export function instanceKey(path: readonly string[]): string {
  return path.map((k) => k.replace(/[\\/]/g, '\\$&')).join('/');
}

/** A DOM-safe id that is distinct for every instance key. */
export function domId(key: string, prefix = 'war-tree-'): string {
  return (
    prefix +
    key.replace(
      /[^A-Za-z0-9-]/gu,
      (c) => `_${(c.codePointAt(0) ?? 0).toString(16)}_`,
    )
  );
}

interface Rec<T> {
  key: string;
  item: T;
  parents: string[];
  children: string[];
  unloaded: boolean;
}

interface Struct<T> {
  nodes: Map<string, Rec<T>>;
  roots: string[];
}

interface Index {
  list: TreeInstance[];
  byKey: Map<string, TreeInstance>;
  byData: Map<string, TreeInstance[]>;
}

function need<T>(s: Struct<T>, key: string): Rec<T> {
  const rec = s.nodes.get(key);
  if (!rec) throw new TreeDataError('unknownNode', `Unknown node "${key}".`, key);
  return rec;
}

function cloneStruct<T>(s: Struct<T>): Struct<T> {
  const nodes = new Map<string, Rec<T>>();
  for (const [k, r] of s.nodes)
    nodes.set(k, {
      ...r,
      parents: [...r.parents],
      children: [...r.children],
    });
  return { nodes, roots: [...s.roots] };
}

function assertAcyclic(edges: readonly (readonly [string, string])[]): void {
  const out = new Map<string, string[]>();
  for (const [p, c] of edges) {
    const next = out.get(p);
    if (next) next.push(c);
    else out.set(p, [c]);
  }
  const state = new Map<string, 1 | 2>();
  const visit = (key: string): void => {
    state.set(key, 1);
    for (const child of out.get(key) ?? []) {
      const s = state.get(child);
      if (s === 1)
        throw new TreeDataError('cycle', `Cycle through "${child}".`, child);
      if (s === undefined) visit(child);
    }
    state.set(key, 2);
  };
  for (const key of out.keys()) if (!state.has(key)) visit(key);
}

function buildIndex<T>(s: Struct<T>, cap: number): Index {
  const list: TreeInstance[] = [];
  const byKey = new Map<string, TreeInstance>();
  const byData = new Map<string, TreeInstance[]>();
  const visit = (key: string, parent: TreeInstance | undefined): void => {
    if (list.length >= cap)
      throw new TreeDataError(
        'instanceLimit',
        `The tree would exceed the maximum of ${cap} instances.`,
        key,
      );
    const path = parent ? [...parent.path, key] : [key];
    const inst: TreeInstance = {
      instanceKey: instanceKey(path),
      key,
      parentInstanceKey: parent?.instanceKey,
      path,
      depth: path.length - 1,
    };
    list.push(inst);
    byKey.set(inst.instanceKey, inst);
    const same = byData.get(key);
    if (same) same.push(inst);
    else byData.set(key, [inst]);
    for (const child of s.nodes.get(key)?.children ?? []) visit(child, inst);
  };
  for (const root of s.roots) visit(root, undefined);
  return { list, byKey, byData };
}

/**
 * Tree data model over hierarchical, flat (parentId) or adjacency-list sources, with
 * multi-parent handling, per-instance view state, optimistic key remapping and export.
 * Structure lives in the model; structural fields of the items are not kept in sync.
 */
export class TreeData<T extends object> {
  private readonly acc: Required<TreeAccessors<T>>;
  private readonly policy: MultiParentPolicy;
  private readonly cap: number;
  private readonly tracking: SelectionTracking;
  private readonly shape: TreeShape;
  private struct: Struct<T>;
  private cache: Index;
  private expanded = new Set<string>();
  private selected = new Set<string>();
  private focused: string | undefined;
  private readonly handlers: {
    [E in keyof TreeDataEvents]: Set<(payload: TreeDataEvents[E]) => void>;
  } = { dataChange: new Set(), dataError: new Set() };

  constructor(source: TreeSource<T>, options: TreeDataOptions<T> = {}) {
    const a = options.accessors ?? {};
    this.acc = {
      key: a.key ?? DEFAULT_FIELDS.key,
      parentId: a.parentId ?? DEFAULT_FIELDS.parentId,
      children: a.children ?? DEFAULT_FIELDS.children,
      hasChildren: a.hasChildren ?? DEFAULT_FIELDS.hasChildren,
    };
    this.policy = options.multiParentPolicy ?? 'error';
    this.cap = options.maxInstances ?? 10_000;
    this.tracking = options.selectionTracking ?? 'instance';
    this.shape = source.shape;
    this.struct = this.load(source);
    this.cache = buildIndex(this.struct, this.cap);
  }

  on<E extends keyof TreeDataEvents>(
    event: E,
    handler: (payload: TreeDataEvents[E]) => void,
  ): () => void {
    const set = this.handlers[event] as Set<
      (payload: TreeDataEvents[E]) => void
    >;
    set.add(handler);
    return () => {
      set.delete(handler);
    };
  }

  getItem(key: string): T | undefined {
    return this.struct.nodes.get(key)?.item;
  }

  /** Every placement, in tree order. */
  instances(): readonly TreeInstance[] {
    return this.cache.list;
  }

  getInstance(key: string): TreeInstance | undefined {
    return this.cache.byKey.get(key);
  }

  /** All placements of a data key. */
  getInstances(key: string): readonly TreeInstance[] {
    return this.cache.byData.get(key) ?? [];
  }

  /** Rows whose ancestors are all expanded. */
  rows(): TreeRow<T>[] {
    const open = new Set<string>();
    const out: TreeRow<T>[] = [];
    for (const inst of this.cache.list) {
      if (
        inst.parentInstanceKey !== undefined &&
        !open.has(inst.parentInstanceKey)
      )
        continue;
      const rec = this.struct.nodes.get(inst.key);
      if (!rec) continue;
      const expanded = this.expanded.has(inst.instanceKey);
      if (expanded) open.add(inst.instanceKey);
      out.push({
        instanceKey: inst.instanceKey,
        id: domId(inst.instanceKey),
        key: inst.key,
        item: rec.item,
        depth: inst.depth,
        hasChildren: rec.children.length > 0 || rec.unloaded,
        expanded,
        selected: this.isSelected(inst.instanceKey),
        focused: this.focused === inst.instanceKey,
        alsoIn: (this.cache.byData.get(inst.key)?.length ?? 1) - 1,
      });
    }
    return out;
  }

  select(instance: string, on = true): boolean {
    const inst = this.cache.byKey.get(instance);
    if (!inst) return false;
    const id = this.tracking === 'key' ? inst.key : instance;
    if (on) this.selected.add(id);
    else this.selected.delete(id);
    return true;
  }

  isSelected(instance: string): boolean {
    const inst = this.cache.byKey.get(instance);
    if (!inst) return false;
    return this.selected.has(this.tracking === 'key' ? inst.key : instance);
  }

  expand(instance: string, on = true): boolean {
    if (!this.cache.byKey.has(instance)) return false;
    if (on) this.expanded.add(instance);
    else this.expanded.delete(instance);
    return true;
  }

  focus(instance: string | undefined): boolean {
    if (instance !== undefined && !this.cache.byKey.has(instance)) return false;
    this.focused = instance;
    return true;
  }

  /** Instance keys, or data keys when selection is tracked per key. */
  getSelected(): string[] {
    return [...this.selected];
  }

  getExpanded(): string[] {
    return [...this.expanded];
  }

  getFocused(): string | undefined {
    return this.focused;
  }

  /** Replaces fields of an item. Every instance of the node shows the change. */
  updateItem(key: string, patch: Partial<T>): boolean {
    return this.mutate((s) => {
      const rec = need(s, key);
      const item = { ...rec.item, ...patch } as T;
      if (this.keyOf(item) !== key)
        throw new TreeDataError(
          'invalidKey',
          `A patch must not change the key of "${key}"; use remapKey.`,
          key,
        );
      rec.item = item;
      rec.unloaded = this.isUnloaded(rec);
      return { updated: [key] };
    });
  }

  /** Appends (or inserts at `index`) leaf nodes under a parent, or at the root. */
  addNodes(items: readonly T[], parentKey?: string, index?: number): boolean {
    return this.mutate((s) => {
      const parent = parentKey === undefined ? undefined : need(s, parentKey);
      const list = parent ? parent.children : s.roots;
      const added: string[] = [];
      for (const item of items) {
        const key = this.keyOf(item);
        if (s.nodes.has(key))
          throw new TreeDataError(
            'duplicateKey',
            `Duplicate node key "${key}".`,
            key,
          );
        const rec: Rec<T> = {
          key,
          item,
          parents: parent ? [parent.key] : [],
          children: [],
          unloaded: false,
        };
        rec.unloaded = this.isUnloaded(rec);
        s.nodes.set(key, rec);
        added.push(key);
      }
      list.splice(index ?? list.length, 0, ...added);
      if (parent) parent.unloaded = false;
      return { added };
    });
  }

  /** Removes a node and the descendants that no other parent keeps alive. */
  removeNode(key: string): boolean {
    return this.mutate((s) => {
      const target = need(s, key);
      const removed: string[] = [];
      for (const p of target.parents) {
        const parent = s.nodes.get(p);
        if (parent) parent.children = parent.children.filter((c) => c !== key);
      }
      s.roots = s.roots.filter((r) => r !== key);
      const drop = (rec: Rec<T>): void => {
        s.nodes.delete(rec.key);
        removed.push(rec.key);
        for (const c of rec.children) {
          const child = s.nodes.get(c);
          if (!child) continue;
          child.parents = child.parents.filter((p) => p !== rec.key);
          if (child.parents.length === 0) drop(child);
        }
      };
      drop(target);
      return { removed };
    });
  }

  /**
   * Replaces a temporary key with the real one. The index, the parent and child references
   * and all view state move together; on failure nothing changes and `dataError` is emitted.
   */
  remapKey(from: string, to: string): boolean {
    if (from === to && this.struct.nodes.has(from)) return true;
    return this.mutate(
      (s) => {
        const rec = need(s, from);
        if (s.nodes.has(to))
          throw new TreeDataError(
            'keyConflict',
            `Cannot remap "${from}" to "${to}": the key already exists.`,
            to,
          );
        s.nodes.delete(from);
        rec.key = to;
        if (typeof this.acc.key === 'string')
          rec.item = { ...rec.item, [this.acc.key]: to } as T;
        s.nodes.set(to, rec);
        const swap = (list: string[]): void => {
          const i = list.indexOf(from);
          if (i >= 0) list[i] = to;
        };
        swap(s.roots);
        for (const p of rec.parents) swap(need(s, p).children);
        for (const c of rec.children) swap(need(s, c).parents);
        return { remapped: [{ from, to }] };
      },
      { from, to },
    );
  }

  /**
   * Serializes the current model. Unloaded branches are written with `hasChildren: true`.
   * Feeding the result to a new `TreeData` gives the same structure and order.
   */
  exportData(options: TreeExportOptions<T> = {}): TreeExport {
    const shape = options.shape ?? this.shape;
    const { nodes, roots } = this.struct;
    const multi = [...nodes.values()].some((r) => r.parents.length > 1);
    const single = shape !== 'adjacency';
    if (single && multi && (options.onMultiParent ?? 'error') === 'error')
      throw new TreeDataError(
        'multiParentExport',
        `The ${shape} shape cannot hold several parents; export as adjacency or pass onMultiParent: 'firstEdge'.`,
      );
    const kidsOf = (rec: Rec<T>): string[] =>
      single && multi
        ? rec.children.filter((c) => nodes.get(c)?.parents[0] === rec.key)
        : rec.children;
    const fieldName = (n: TreeFieldName): string => {
      const accessor = this.acc[n];
      return (
        options.fields?.[n] ??
        (typeof accessor === 'string' ? accessor : DEFAULT_FIELDS[n])
      );
    };
    const write = (n: TreeFieldName): string => {
      if (
        options.fields?.[n] === undefined &&
        typeof this.acc[n] !== 'string' &&
        !options.mapper
      )
        throw new TreeDataError(
          'exportMapper',
          `The "${n}" accessor is a function; pass fields.${n} or a mapper to export.`,
        );
      return fieldName(n);
    };
    const base = (
      rec: Rec<T>,
      parentKey: string | undefined,
    ): Record<string, unknown> => {
      const out: Record<string, unknown> = options.mapper
        ? {
            ...options.mapper(rec.item, {
              key: rec.key,
              parentKey,
              unloaded: rec.unloaded,
            }),
          }
        : { ...(rec.item as Record<string, unknown>) };
      for (const n of ['children', 'parentId', 'hasChildren'] as const)
        Reflect.deleteProperty(out, fieldName(n));
      if (!options.mapper) out[write('key')] = rec.key;
      if (rec.unloaded) out[write('hasChildren')] = true;
      return out;
    };
    const rec = (key: string): Rec<T> => need(this.struct, key);

    let result: TreeExport;
    if (shape === 'hierarchical') {
      const nest = (
        r: Rec<T>,
        parent: string | undefined,
      ): Record<string, unknown> => {
        const out = base(r, parent);
        const kids = kidsOf(r);
        if (kids.length > 0)
          out[write('children')] = kids.map((k) => nest(rec(k), r.key));
        return out;
      };
      result = {
        shape,
        data: roots.map((k) => nest(rec(k), undefined)),
      };
    } else {
      const seen = new Set<string>();
      const items: Record<string, unknown>[] = [];
      const edges: TreeEdge[] = [];
      const walk = (r: Rec<T>, parent: string | undefined): void => {
        if (seen.has(r.key)) return;
        seen.add(r.key);
        const out = base(r, parent);
        if (shape === 'flat') out[write('parentId')] = parent ?? null;
        items.push(out);
        for (const k of kidsOf(r)) {
          if (shape === 'adjacency') edges.push({ parent: r.key, child: k });
          walk(rec(k), r.key);
        }
      };
      for (const k of roots) walk(rec(k), undefined);
      result =
        shape === 'flat'
          ? { shape, data: items }
          : { shape, data: { nodes: items, edges } };
    }
    return options.includeViewState
      ? {
          ...result,
          view: {
            expanded: [...this.expanded],
            selected: [...this.selected],
            ...(this.focused !== undefined ? { focused: this.focused } : {}),
          },
        }
      : result;
  }

  private read(item: T, accessor: Accessor<T>): unknown {
    return typeof accessor === 'function'
      ? accessor(item)
      : (item as Record<string, unknown>)[accessor];
  }

  private keyOf(item: T): string {
    const raw = this.read(item, this.acc.key);
    if (raw === undefined || raw === null || raw === '')
      throw new TreeDataError('invalidKey', 'A node has no key.');
    return String(raw);
  }

  private childrenOf(item: T): T[] {
    const value = this.read(item, this.acc.children);
    return Array.isArray(value) ? (value as T[]) : [];
  }

  private isUnloaded(rec: Rec<T>): boolean {
    return (
      rec.children.length === 0 &&
      this.read(rec.item, this.acc.hasChildren) === true
    );
  }

  private load(source: TreeSource<T>): Struct<T> {
    const nodes = new Map<string, Rec<T>>();
    const edges: [string, string][] = [];
    const add = (item: T): string => {
      const key = this.keyOf(item);
      if (nodes.has(key))
        throw new TreeDataError(
          'duplicateKey',
          `Duplicate node key "${key}".`,
          key,
        );
      nodes.set(key, { key, item, parents: [], children: [], unloaded: false });
      return key;
    };
    if (source.shape === 'hierarchical') {
      const visit = (item: T, parent: string | undefined): void => {
        const key = add(item);
        if (parent !== undefined) edges.push([parent, key]);
        for (const child of this.childrenOf(item)) visit(child, key);
      };
      for (const item of source.data) visit(item, undefined);
    } else if (source.shape === 'flat') {
      for (const item of source.data) {
        const key = add(item);
        const pid = this.read(item, this.acc.parentId);
        if (pid !== undefined && pid !== null && pid !== '')
          edges.push([String(pid), key]);
      }
    } else {
      for (const item of source.data.nodes) add(item);
      for (const e of source.data.edges)
        edges.push([String(e.parent), String(e.child)]);
    }

    const seen = new Set<string>();
    const unique = edges.filter(([p, c]) => {
      const id = JSON.stringify([p, c]);
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
    for (const [p, c] of unique)
      for (const k of [p, c])
        if (!nodes.has(k))
          throw new TreeDataError('unknownNode', `Unknown node "${k}".`, k);
    assertAcyclic(unique);
    for (const [p, c] of unique) {
      const parent = nodes.get(p);
      const child = nodes.get(c);
      if (!parent || !child) continue;
      if (child.parents.length > 0) {
        if (this.policy === 'error')
          throw new TreeDataError(
            'multiParent',
            `Node "${c}" has several parents.`,
            c,
          );
        if (this.policy === 'firstEdge') continue;
      }
      child.parents.push(p);
      parent.children.push(c);
    }
    const roots: string[] = [];
    for (const rec of nodes.values()) {
      if (rec.parents.length === 0) roots.push(rec.key);
      rec.unloaded = this.isUnloaded(rec);
    }
    return { nodes, roots };
  }

  /** Applies a change to a copy and commits it only when it is valid. */
  private mutate(
    fn: (s: Struct<T>) => TreeDataChange,
    remap?: { from: string; to: string },
  ): boolean {
    let change: TreeDataChange = {};
    try {
      const before = this.cache.list;
      const next = cloneStruct(this.struct);
      change = fn(next);
      const after = buildIndex(next, this.cap);
      this.struct = next;
      this.cache = after;
      this.reconcile(before, after.list, remap);
    } catch (error) {
      if (!(error instanceof TreeDataError)) throw error;
      this.emit('dataError', {
        code: error.code,
        message: error.message,
        ...(error.key !== undefined ? { key: error.key } : {}),
      });
      return false;
    }
    this.emit('dataChange', change);
    return true;
  }

  /** Moves view state across a remap and drops state of instances that no longer exist. */
  private reconcile(
    before: readonly TreeInstance[],
    after: readonly TreeInstance[],
    remap?: { from: string; to: string },
  ): void {
    const moved = new Map<string, string>();
    if (remap)
      before.forEach((inst, i) => {
        const next = after[i];
        if (next) moved.set(inst.instanceKey, next.instanceKey);
      });
    const instance = (k: string): string => moved.get(k) ?? k;
    const data = (k: string): string =>
      remap && k === remap.from ? remap.to : k;
    const known = new Set(after.map((i) => i.instanceKey));
    const knownData = new Set(after.map((i) => i.key));
    const perKey = this.tracking === 'key';
    this.expanded = new Set(
      [...this.expanded].map(instance).filter((k) => known.has(k)),
    );
    this.selected = new Set(
      [...this.selected]
        .map(perKey ? data : instance)
        .filter((k) => (perKey ? knownData : known).has(k)),
    );
    if (this.focused !== undefined) {
      const next = instance(this.focused);
      this.focused = known.has(next) ? next : undefined;
    }
  }

  private emit<E extends keyof TreeDataEvents>(
    event: E,
    payload: TreeDataEvents[E],
  ): void {
    const set = this.handlers[event] as Set<
      (payload: TreeDataEvents[E]) => void
    >;
    for (const handler of [...set]) handler(payload);
  }
}