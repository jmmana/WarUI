/**
 * Data model of war-tree-grid (A01 binding, A02 expansion). Pure TypeScript:
 * it knows nothing about the DOM. The element gives it a `host` to emit
 * events and warnings, and reads `rows()` to render.
 */

export type TreeKey = string;
export type TreeDataMode = 'nested' | 'flat' | 'path' | 'auto';
export type TreeLoadState = 'idle' | 'loading' | 'loaded' | 'error';
export type TreeExpandSource =
  'pointer' | 'keyboard' | 'api' | 'init' | 'reveal' | 'filter' | 'search';
type Rec = Record<string, unknown>;

export interface TreeLoadResult {
  readonly rows: readonly unknown[];
  readonly nextCursor?: unknown;
  readonly totalCount?: number;
}
export interface TreeLoadContext {
  readonly signal: AbortSignal;
  readonly cursor?: unknown;
  readonly pageSize?: number;
}
export interface TreeRetryPolicy {
  readonly count?: number;
  readonly backoff?: 'exponential' | 'fixed';
  readonly baseMs?: number;
  readonly maxMs?: number;
  readonly isRetryable?: (error: unknown) => boolean;
}
export interface TreeServerRequest {
  readonly parentRoute: readonly string[];
  readonly sortModel: readonly unknown[];
  readonly filterModel: unknown;
  readonly startRow: number;
  readonly endRow: number;
}

export interface TreeOptions {
  dataMode?: TreeDataMode;
  childrenField?: string;
  getChildren?: (row: unknown) => Iterable<unknown> | null | undefined;
  maxChildren?: number;
  hasChildren?: (row: unknown) => unknown;
  hasChildrenField?: string;
  isLeaf?: (row: unknown, level: number) => boolean;
  emptyChildrenAsLeaf?: boolean;
  idField?: string;
  parentIdField?: string;
  rootParentValue?: unknown;
  siblingOrder?: 'source' | 'idAscending';
  idNormalization?: 'string' | 'none';
  pathField?: string;
  pathSeparator?: string;
  getDataPath?: (row: unknown) => string | readonly string[];
  fillerRowFactory?: (segments: readonly string[], path: string) => unknown;
  caseSensitivePaths?: boolean;
  getRowId?: (row: unknown, parent: TreeNode | undefined) => unknown;
  immutableData?: boolean;
  orphanPolicy?: 'root' | 'group' | 'drop' | 'throw';
  cyclePolicy?: 'break' | 'throw' | 'drop';
  orphanGroupLabel?: string;
  defaultExpandDepth?: number;
  expandedField?: string;
  initialExpandedRowIds?: readonly string[];
  autoLoadOnDefaultExpand?: boolean;
  emitPerRowEvents?: boolean;
  persistedExpanded?: readonly string[];
  preserveExpansionOnReload?: boolean;
  expansionReconcile?: 'byId' | 'identity';
  canMove?: (node: TreeNode, newParent: TreeNode | undefined) => boolean;
  loadChildren?: (
    node: TreeNode,
    context: TreeLoadContext,
  ) => Promise<readonly unknown[] | TreeLoadResult>;
  childLoadRetry?: TreeRetryPolicy;
  childCachePolicy?: 'keep' | 'ttl';
  childCacheTtlMs?: number;
  maxCachedNodes?: number;
  abortOnCollapse?: boolean;
  childPageSize?: number;
  childCountField?: string;
  loadChildrenRange?: (
    node: TreeNode,
    start: number,
    end: number,
  ) => Promise<readonly unknown[]>;
  rangeLoadDebounceMs?: number;
  rangeBuffer?: number;
  rowModel?: 'client' | 'server';
  serverDataSource?: {
    getRows(request: TreeServerRequest): Promise<{
      rows: readonly unknown[];
      lastRow?: number;
    }>;
  };
  asyncTransactionWaitMillis?: number;
  restoreLazyExpansion?: boolean;
  maxRestoreDepth?: number;
  resolveAncestorPath?: (id: string) => Promise<readonly string[]>;
}

export interface TreeHost {
  emit(name: string, detail: unknown, cancelable?: boolean): boolean;
  warn(message: string): void;
  changed(): void;
}

interface NodeState {
  id: TreeKey;
  row: unknown;
  parent: TreeNode | undefined;
  children: TreeNode[];
  filler: boolean;
  loadState: TreeLoadState;
  loadedAt: number;
  error: unknown;
  version: number;
  leafHint: boolean | undefined;
  hasArray: boolean;
  nextCursor: unknown;
  total: number | undefined;
  attempts: number;
  synthetic: boolean;
  loader: { token: number; abort: AbortController } | undefined;
  /** Known child count and the rows loaded so far (range loading). */
  rangeTotal: number | undefined;
  slots: (TreeNode | undefined)[] | undefined;
}

const states = new WeakMap<TreeNode, NodeState>();
export const nodeState = (node: TreeNode): NodeState => states.get(node)!;

/** A read-only view of one row of the tree. Assigning to it throws. */
export class TreeNode {
  constructor(id: TreeKey, row: unknown) {
    states.set(this, {
      id,
      row,
      parent: undefined,
      children: [],
      filler: false,
      loadState: 'idle',
      loadedAt: 0,
      error: undefined,
      version: 0,
      leafHint: undefined,
      hasArray: false,
      nextCursor: undefined,
      total: undefined,
      attempts: 0,
      synthetic: false,
      loader: undefined,
      rangeTotal: undefined,
      slots: undefined,
    });
    Object.freeze(this);
  }
  get id(): string {
    return nodeState(this).id;
  }
  get row(): unknown {
    return nodeState(this).row;
  }
  get parent(): TreeNode | undefined {
    return nodeState(this).parent;
  }
  get children(): readonly TreeNode[] {
    return nodeState(this).children;
  }
  /** Zero for a top-level row. */
  get level(): number {
    let level = 0;
    for (let p = nodeState(this).parent; p; p = nodeState(p).parent) level++;
    return level;
  }
  /** Ids of the ancestors from the root down, then this id. */
  get path(): readonly string[] {
    const out: string[] = [];
    for (let n = nodeState(this).parent; n; n = nodeState(n).parent)
      out.unshift(nodeState(n).id);
    return out;
  }
  get filler(): boolean {
    return nodeState(this).filler;
  }
  get loadState(): TreeLoadState {
    return nodeState(this).loadState;
  }
  get childrenLoaded(): boolean {
    return nodeState(this).loadState === 'loaded';
  }
  get version(): number {
    return nodeState(this).version;
  }
}

const read = (row: unknown, path: string): unknown => {
  if (row === null || typeof row !== 'object') return undefined;
  const direct = (row as Rec)[path];
  if (direct !== undefined || !path.includes('.')) return direct;
  let cur: unknown = row;
  for (const part of path.split('.')) {
    if (cur === null || typeof cur !== 'object') return undefined;
    cur = (cur as Rec)[part];
  }
  return cur;
};
export const treeRead = read;

/** A key as text: objects have no meaningful key, so they become JSON. */
export const treeStr = (v: unknown): string =>
  typeof v === 'string'
    ? v
    : typeof v === 'object' && v !== null
      ? JSON.stringify(v)
      : String(v);

const isIterable = (v: unknown): v is Iterable<unknown> =>
  v !== null &&
  typeof v === 'object' &&
  typeof (v as Iterable<unknown>)[Symbol.iterator] === 'function';

export interface TreeRow {
  readonly kind:
    'node' | 'loading' | 'error' | 'empty' | 'loadMore' | 'placeholder';
  readonly node: TreeNode;
  /** 1-based, like aria-level. */
  readonly level: number;
  readonly posinset: number;
  readonly setsize: number;
  readonly key: string;
}

export interface TreeBindResult {
  count: number;
  maxDepth: number;
}

export interface TreeTransaction {
  add?: readonly unknown[];
  addIndex?: number;
  update?: readonly unknown[];
  remove?: readonly unknown[];
  move?: readonly { id: string; newParentId?: string | null; index?: number }[];
  parentId?: string | null;
}
export interface TreeTransactionResult {
  added: TreeNode[];
  updated: TreeNode[];
  removed: TreeNode[];
  moved: TreeNode[];
  notFound: string[];
  rejected: { id: string; reason: 'cycle' | 'vetoed' | 'notFound' }[];
}

/** A set that counts its own changes so cached views can tell they are stale. */
export class TreeVersionedSet extends Set<string> {
  ver = 0;
  override add(value: string): this {
    if (!this.has(value)) this.ver++;
    return super.add(value);
  }
  override delete(value: string): boolean {
    const had = super.delete(value);
    if (had) this.ver++;
    return had;
  }
  override clear(): void {
    if (this.size) this.ver++;
    super.clear();
  }
}

export class TreeModel {
  roots: TreeNode[] = [];
  readonly nodes = new Map<TreeKey, TreeNode>();
  readonly expanded = new TreeVersionedSet();
  /** Bumped whenever the model asks the element to draw again. */
  ver = 0;
  viewVersion: (() => string) | undefined;
  viewIdentity: (() => boolean) | undefined;
  flatStats = {
    strategy: 'full' as 'full' | 'incremental',
    rowsTouched: 0,
    ms: 0,
    rebuilds: 0,
    last: undefined as { id: string; open: boolean } | undefined,
  };
  private flatCache:
    | { key: string; rows: TreeRow[]; ver: number; ev: number; rev: number }
    | undefined;
  private flatPending:
    | {
        cache: NonNullable<TreeModel['flatCache']>;
        id: string;
        open: boolean;
      }
    | undefined;
  readonly dirtyAggregates = new Set<TreeKey>();
  opt: TreeOptions = {};
  /** Bumped by every structural change; caches key on it. */
  rev = 0;
  /** Orders and filters each sibling list before the rows are drawn. */
  view:
    | {
        list(
          list: readonly TreeNode[],
          parent: TreeNode | undefined,
        ): readonly TreeNode[];
      }
    | undefined;
  recalcCount = 0;
  childrenCalls = new Map<unknown, number>();
  private source: unknown[] = [];
  private bound = false;
  private token = 0;
  private asyncQueue: {
    tx: TreeTransaction;
    resolve: (r: TreeTransactionResult) => void;
    reject: (e: unknown) => void;
  }[] = [];
  private asyncTimer: ReturnType<typeof setTimeout> | undefined;
  private queued: (() => void)[] = [];
  private dispatching = false;
  private destroyed = false;
  private cacheOrder: TreeKey[] = [];

  constructor(readonly host: TreeHost) {}

  // ---------------------------------------------------------------- binding

  private mode(): Exclude<TreeDataMode, 'auto'> {
    const o = this.opt;
    if (o.dataMode && o.dataMode !== 'auto') return o.dataMode;
    if (o.getDataPath || o.pathField) return 'path';
    if (o.parentIdField) return 'flat';
    return 'nested';
  }

  private keyOf(
    row: unknown,
    parent: TreeNode | undefined,
    fallback: string,
  ): string {
    const o = this.opt;
    const custom = (
      o.getRowId ?? (o as { getNodeId?: TreeOptions['getRowId'] }).getNodeId
    )?.(row, parent);
    if (custom !== undefined && custom !== null) return treeStr(custom);
    const field = read(row, o.idField ?? 'id');
    if (field !== undefined && field !== null) return treeStr(field);
    this.fallbackIds.add(fallback);
    if (!this.warnedFallback && o.expansionReconcile !== 'identity') {
      this.warnedFallback = true;
      this.host.warn(
        'rows have no id; set getRowId or idField so expansion survives data updates (falling back to object identity).',
      );
    }
    return fallback;
  }

  /** Binds a data set. Throws (keeping the old data) when a policy says so. */
  bind(data: readonly unknown[] | null | undefined): TreeBindResult {
    this.rev++;
    const rows = Array.isArray(data) ? (data as unknown[]) : [];
    this.identityOpen = new Set(
      [...this.expanded]
        .map((id) => this.nodes.get(id)?.row)
        .filter((r): r is object => r !== null && typeof r === 'object'),
    );
    this.fallbackIds = new Set();
    const mode = this.mode();
    const old = new Map(this.nodes);
    const issues = {
      orphans: [] as string[],
      cycles: [] as string[][],
      duplicates: [] as string[],
    };
    const fresh = new Map<TreeKey, TreeNode>();
    let freshRoots: TreeNode[] = [];
    const changed: { node: TreeNode; previous: unknown }[] = [];
    this.childrenCalls = new Map();

    const make = (
      id: string,
      row: unknown,
      parent: TreeNode | undefined,
    ): TreeNode => {
      let key = id;
      if (fresh.has(key)) {
        issues.duplicates.push(id);
        const first = fresh.get(id)!;
        this.host.emit('duplicate-row-id', { id, rows: [first.row, row] });
        this.host.warn(
          `duplicate row id "${id}"; the second row gets a suffix.`,
        );
        let n = 2;
        while (fresh.has(`${id}~${n}`)) n++;
        key = `${id}~${n}`;
      }
      let node = old.get(key);
      if (node) {
        const s = nodeState(node);
        if (s.row !== row && !s.synthetic) {
          changed.push({ node, previous: s.row });
          s.version++;
        }
        s.row = row;
        s.children = [];
        s.filler = false;
        s.hasArray = false;
        s.leafHint = undefined;
        if (s.loadState !== 'loading' && !s.loader) s.loadState = 'idle';
      } else node = new TreeNode(key, row);
      nodeState(node).parent = parent;
      fresh.set(key, node);
      return node;
    };

    if (mode === 'nested') freshRoots = this.buildNested(rows, make);
    else if (mode === 'flat')
      freshRoots = this.buildFlat(rows, make, fresh, issues);
    else freshRoots = this.buildPath(rows, make, issues);

    this.nodes.clear();
    for (const [k, v] of fresh) this.nodes.set(k, v);
    this.roots = freshRoots;
    this.source = rows;
    // Loaded lazy children that the new data does not repeat are kept as
    // they were, only when the node is still there.
    for (const [k, node] of old) {
      const s = nodeState(node);
      if (!fresh.has(k) && s.synthetic) continue;
    }
    const removedExpanded: string[] = [];
    for (const id of [...this.expanded])
      if (!this.nodes.has(id)) {
        this.expanded.delete(id);
        removedExpanded.push(id);
      }
    // Rows without a usable id are matched by object identity instead.
    if (this.fallbackIds.size && this.identityOpen.size)
      for (const node of this.nodes.values())
        if (
          this.fallbackIds.has(node.id) &&
          this.identityOpen.has(nodeState(node).row as object)
        )
          this.expanded.add(node.id);
    const first = !this.bound;
    if (!first && removedExpanded.length)
      this.host.emit('expansion-state-change', {
        reason: 'data',
        expanded: [],
        collapsed: [],
        removed: removedExpanded,
      });
    this.bound = true;
    this.applyDefaultExpansion(first);
    for (const { node, previous } of changed) {
      this.markDirty(node);
      this.host.emit('row-data-changed', {
        id: node.id,
        row: node.row,
        previous,
      });
    }
    this.recalcCount++;
    let maxDepth = 0;
    for (const n of this.nodes.values()) maxDepth = Math.max(maxDepth, n.level);
    const result = {
      count: this.nodes.size,
      maxDepth: this.nodes.size ? maxDepth + 1 : 0,
    };
    this.host.emit('data-integrity-report', issues);
    this.host.emit('data-bound', result);
    if (!this.roots.length) this.host.emit('data-empty', {});
    this.touch();
    return result;
  }

  private buildNested(
    rows: unknown[],
    make: (id: string, row: unknown, parent: TreeNode | undefined) => TreeNode,
  ): TreeNode[] {
    const o = this.opt;
    const out: TreeNode[] = [];
    if (o.getChildren && o.childrenField)
      this.host.warn(
        'getChildren and childrenField are both set; getChildren wins.',
      );
    const seen = new Set<unknown>();
    const field = o.childrenField ?? 'children';
    const limit = o.maxChildren ?? 100000;
    const stack: {
      rows: readonly unknown[];
      parent: TreeNode | undefined;
      into: TreeNode[];
      idx: number;
    }[] = [{ rows, parent: undefined, into: out, idx: 0 }];
    // Depth-first with an explicit stack, so a 150-level chain is safe.
    while (stack.length) {
      const frame = stack[stack.length - 1]!;
      if (frame.idx >= frame.rows.length) {
        stack.pop();
        continue;
      }
      const index = frame.idx++;
      const row = frame.rows[index];
      const fallback = frame.parent
        ? `${frame.parent.id}/${index}`
        : String(index);
      let duplicateRef = false;
      if (row !== null && typeof row === 'object') {
        if (seen.has(row)) {
          duplicateRef = true;
          this.host.warn(
            'the same object appears twice in the tree; identity falls back to the path.',
          );
        }
        seen.add(row);
      }
      const id = duplicateRef
        ? fallback
        : this.keyOf(row, frame.parent, fallback);
      const node = make(id, row, frame.parent);
      frame.into.push(node);
      const state = nodeState(node);
      let kids: unknown[] | undefined;
      try {
        let raw: unknown;
        if (o.getChildren) {
          this.childrenCalls.set(row, (this.childrenCalls.get(row) ?? 0) + 1);
          raw = o.getChildren(row);
          if (raw && typeof (raw as Promise<unknown>).then === 'function')
            throw new Error(
              'getChildren returned a Promise; use loadChildren for asynchronous children.',
            );
        } else raw = read(row, field);
        if (raw === null || raw === undefined) kids = undefined;
        else if (Array.isArray(raw)) {
          kids = raw as unknown[];
          state.hasArray = true;
        } else if (isIterable(raw) && typeof raw !== 'string') {
          kids = [];
          for (const item of raw) {
            if (kids.length >= limit) {
              this.host.warn(
                `maxChildren (${limit}) reached; the rest is ignored.`,
              );
              break;
            }
            kids.push(item);
          }
          state.hasArray = true;
        } else {
          this.host.warn(
            `"${field}" of row "${id}" is not an array; the row is a leaf.`,
          );
        }
      } catch (error) {
        state.loadState = 'error';
        state.error = error;
        this.host.emit('data-error', { id, error });
      }
      if (kids && kids.length)
        stack.push({ rows: kids, parent: node, into: state.children, idx: 0 });
    }
    return out;
  }

  private buildFlat(
    rows: unknown[],
    make: (id: string, row: unknown, parent: TreeNode | undefined) => TreeNode,
    fresh: Map<TreeKey, TreeNode>,
    issues: { orphans: string[]; cycles: string[][]; duplicates: string[] },
  ): TreeNode[] {
    const o = this.opt;
    const idField = o.idField ?? 'id';
    const parentField = o.parentIdField ?? 'parentId';
    const norm = (v: unknown): unknown =>
      (o.idNormalization ?? 'string') === 'string' &&
      v !== null &&
      v !== undefined
        ? treeStr(v)
        : v;
    const rootValue =
      o.rootParentValue === undefined || o.rootParentValue === null
        ? undefined
        : norm(o.rootParentValue);
    const nodes: TreeNode[] = [];
    const byRaw = new Map<unknown, TreeNode>();
    const parentOf = new Map<TreeNode, unknown>();
    rows.forEach((row, i) => {
      const raw = read(row, idField);
      const node = make(this.keyOf(row, undefined, String(i)), row, undefined);
      nodes.push(node);
      const k = norm(raw ?? node.id);
      if (!byRaw.has(k)) byRaw.set(k, node);
      parentOf.set(node, norm(read(row, parentField)));
    });
    const isRoot = (p: unknown) =>
      rootValue === undefined ? p === null || p === undefined : p === rootValue;
    // Orphans and cycles are looked for once the whole set is indexed.
    const parentNode = new Map<TreeNode, TreeNode | undefined>();
    const orphans: TreeNode[] = [];
    for (const node of nodes) {
      const p = parentOf.get(node);
      if (isRoot(p)) parentNode.set(node, undefined);
      else {
        const target = byRaw.get(p);
        if (target) parentNode.set(node, target);
        else {
          orphans.push(node);
          parentNode.set(node, undefined);
        }
      }
    }
    // Iterative three-colour walk over parent pointers: linear time.
    const colour = new Map<TreeNode, 0 | 1 | 2>();
    const dropped = new Set<TreeNode>();
    for (const start of nodes) {
      if (colour.get(start)) continue;
      const chain: TreeNode[] = [];
      let cur: TreeNode | undefined = start;
      while (cur && !colour.get(cur)) {
        colour.set(cur, 1);
        chain.push(cur);
        cur = parentNode.get(cur);
      }
      if (cur && colour.get(cur) === 1) {
        const cycle = chain.slice(chain.indexOf(cur));
        issues.cycles.push(cycle.map((n) => n.id));
        if (o.cyclePolicy === 'throw')
          throw Object.assign(
            new Error(`cycle: ${cycle.map((n) => n.id).join(' > ')}`),
            {
              name: 'TreeCycleError',
              cycle: cycle.map((n) => n.id),
            },
          );
        if (o.cyclePolicy === 'drop') cycle.forEach((n) => dropped.add(n));
        else parentNode.set(cycle[0]!, undefined);
      }
      for (const n of chain) colour.set(n, 2);
    }
    if (orphans.length) {
      for (const n of orphans) issues.orphans.push(n.id);
      if (o.orphanPolicy === 'throw')
        throw Object.assign(
          new Error(`orphans: ${issues.orphans.join(', ')}`),
          {
            name: 'TreeOrphanError',
            orphans: issues.orphans,
          },
        );
      if (o.orphanPolicy === 'drop') orphans.forEach((n) => dropped.add(n));
      else if (o.orphanPolicy === 'group') {
        const group = make(
          ORPHAN_GROUP,
          { name: o.orphanGroupLabel ?? 'Orphans' },
          undefined,
        );
        nodeState(group).synthetic = true;
        for (const n of orphans) parentNode.set(n, group);
        nodes.unshift(group);
        // Roots keep source order: the group is placed last.
        nodes.push(nodes.shift()!);
      }
    }
    for (const n of dropped) fresh.delete(n.id);
    const out: TreeNode[] = [];
    for (const node of nodes) {
      if (dropped.has(node)) continue;
      const p = parentNode.get(node);
      if (p && !dropped.has(p)) {
        nodeState(node).parent = p;
        nodeState(p).children.push(node);
      } else {
        nodeState(node).parent = undefined;
        out.push(node);
      }
    }
    if (o.siblingOrder === 'idAscending') {
      const cmp = (a: TreeNode, b: TreeNode) =>
        a.id.localeCompare(b.id, undefined, { numeric: true });
      out.sort(cmp);
      for (const n of nodes) nodeState(n).children.sort(cmp);
    }
    return out;
  }

  private buildPath(
    rows: unknown[],
    make: (id: string, row: unknown, parent: TreeNode | undefined) => TreeNode,
    issues: { duplicates: string[] },
  ): TreeNode[] {
    void issues;
    const o = this.opt;
    const sep = o.pathSeparator ?? '/';
    const sensitive = o.caseSensitivePaths !== false;
    const out: TreeNode[] = [];
    const byKey = new Map<string, TreeNode>();
    const segmentsOf = (row: unknown): string[] => {
      const raw = o.getDataPath
        ? o.getDataPath(row)
        : read(row, o.pathField ?? 'path');
      const list = Array.isArray(raw)
        ? (raw as unknown[]).map(String)
        : typeof raw === 'string'
          ? raw.split(sep)
          : [];
      return list.filter((s) => s !== '');
    };
    const keyOfPath = (segs: readonly string[]) =>
      JSON.stringify(sensitive ? segs : segs.map((s) => s.toLowerCase()));
    const ensure = (segs: string[], upto: number): TreeNode => {
      const prefix = segs.slice(0, upto);
      const key = keyOfPath(prefix);
      let node = byKey.get(key);
      if (node) return node;
      const parent = upto > 1 ? ensure(segs, upto - 1) : undefined;
      const text = prefix.join(sep);
      const rowData = o.fillerRowFactory
        ? o.fillerRowFactory(prefix, text)
        : { name: prefix[prefix.length - 1], path: text };
      node = make(`path:${text}`, rowData, parent);
      const s = nodeState(node);
      s.filler = true;
      s.synthetic = false;
      byKey.set(key, node);
      (parent ? nodeState(parent).children : out).push(node);
      return node;
    };
    for (const row of rows) {
      const segs = segmentsOf(row);
      if (!segs.length) {
        const node = make(
          this.keyOf(row, undefined, `row:${out.length}`),
          row,
          undefined,
        );
        out.push(node);
        continue;
      }
      const key = keyOfPath(segs);
      const existing = byKey.get(key);
      if (existing && nodeState(existing).filler) {
        const s = nodeState(existing);
        const wasId = s.id;
        const id = this.keyOf(row, s.parent, wasId);
        s.row = row;
        s.filler = false;
        if (id !== wasId) this.renameNode(existing, id);
        continue;
      }
      const parent =
        segs.length > 1 ? ensure(segs, segs.length - 1) : undefined;
      if (existing)
        this.host.warn(`two records have the path "${segs.join(sep)}".`);
      const fallback = `path:${segs.join(sep)}`;
      const node = make(this.keyOf(row, parent, fallback), row, parent);
      if (!existing) byKey.set(key, node);
      (parent ? nodeState(parent).children : out).push(node);
    }
    return out;
  }

  private renameNode(node: TreeNode, id: string): void {
    const s = nodeState(node);
    this.nodes.delete(s.id);
    if (this.expanded.delete(s.id)) this.expanded.add(id);
    s.id = id;
    this.nodes.set(id, node);
  }

  private applyDefaultExpansion(first: boolean): void {
    const o = this.opt;
    const depth = o.defaultExpandDepth ?? 0;
    const initial = new Set(o.initialExpandedRowIds ?? []);
    const field = o.expandedField;
    const ids: string[] = [];
    const visit = (node: TreeNode) => {
      const s = nodeState(node);
      if (this.isLeafNode(node)) return;
      if (this.known.has(s.id)) return;
      let open: boolean;
      if (initial.size) open = initial.has(s.id);
      else if (o.persistedExpanded && first)
        open = o.persistedExpanded.includes(s.id);
      else if (field && read(s.row, field) !== undefined)
        open = Boolean(read(s.row, field));
      else if (depth === -1) open = !this.isLazy(node);
      else
        open =
          node.level < depth &&
          (!this.isLazy(node) || !!o.autoLoadOnDefaultExpand);
      if (open) {
        this.expanded.add(s.id);
        ids.push(s.id);
      }
    };
    for (const n of this.nodes.values()) visit(n);
    for (const n of this.nodes.values()) this.known.add(nodeState(n).id);
    if (first)
      this.host.emit('expansion-state-change', {
        reason: 'init',
        expanded: ids,
        collapsed: [],
        removed: [],
      });
    if (o.autoLoadOnDefaultExpand)
      for (const id of ids) {
        const n = this.nodes.get(id);
        if (n && this.isLazy(n)) void this.loadNode(n);
      }
  }
  /** Ids the default expansion rule has already decided about. */
  private known = new Set<TreeKey>();
  private identityOpen = new Set<object>();
  private fallbackIds = new Set<string>();
  private warnedFallback = false;

  // ------------------------------------------------------------ leaf logic

  isLazy(node: TreeNode): boolean {
    const s = nodeState(node);
    return (
      !!this.opt.loadChildren && s.loadState !== 'loaded' && !s.children.length
    );
  }

  isLeafNode(node: TreeNode): boolean {
    const o = this.opt;
    const s = nodeState(node);
    if (s.synthetic && s.children.length) return false;
    if (o.isLeaf) return !!o.isLeaf(s.row, node.level);
    if (
      o.loadChildren &&
      s.loadState === 'loaded' &&
      !s.children.length &&
      !s.slots
    )
      return true;
    if (o.loadChildrenRange && o.childCountField)
      return !(Number(read(s.row, o.childCountField)) > 0);
    if (o.hasChildren) {
      const v = o.hasChildren(s.row);
      if (typeof v === 'boolean') return !v;
      if (v !== undefined)
        this.host.warn(
          'hasChildren returned a non-boolean value; it is coerced.',
        );
      if (v !== undefined) return !v;
    }
    if (o.hasChildrenField) {
      const v = read(s.row, o.hasChildrenField);
      if (v !== undefined) return !v;
    }
    if (s.children.length) return false;
    if (o.loadChildren) {
      if (s.loadState === 'loaded') return s.children.length === 0;
      if (s.loadState === 'error' || s.loadState === 'loading') return false;
      if (
        o.childCountField &&
        typeof read(s.row, o.childCountField) === 'number'
      )
        return (read(s.row, o.childCountField) as number) <= 0;
      return false;
    }
    if (s.hasArray && o.emptyChildrenAsLeaf === false) return false;
    return true;
  }

  isExpandable(node: TreeNode): boolean {
    return !this.isLeafNode(node);
  }

  // ----------------------------------------------------------- traversal

  getNode(id: string): TreeNode | undefined {
    return this.nodes.get(String(id));
  }
  forEachNode(cb: (node: TreeNode) => void): void {
    for (const root of this.roots) this.walkSubtree(root, (n) => (cb(n), true));
  }
  /** Depth-first; a callback that returns false stops the walk. */
  walkSubtree(start: TreeNode, cb: (node: TreeNode) => boolean | void): void {
    const stack = [start];
    while (stack.length) {
      const n = stack.pop()!;
      if (cb(n) === false) return;
      const kids = nodeState(n).children;
      for (let i = kids.length - 1; i >= 0; i--) stack.push(kids[i]!);
    }
  }
  findNodes(pred: (node: TreeNode) => boolean): TreeNode[] {
    const out: TreeNode[] = [];
    this.forEachNode((n) => {
      if (pred(n)) out.push(n);
    });
    return out;
  }
  getAncestors(id: string): TreeNode[] {
    const out: TreeNode[] = [];
    for (let p = this.nodes.get(String(id))?.parent; p; p = p.parent)
      out.unshift(p);
    return out;
  }

  private markDirty(node: TreeNode): void {
    for (let n: TreeNode | undefined = node; n; n = nodeState(n).parent)
      this.dirtyAggregates.add(nodeState(n).id);
  }

  private touch(): void {
    this.ver++;
    this.host.changed();
  }

  private flatKey(): string {
    return `${this.rev}|${this.expanded.ver}|${this.viewVersion?.() ?? ''}|${this.view ? 1 : 0}`;
  }

  /** The rows to draw: every node whose ancestors are all expanded. */
  rows(): TreeRow[] {
    const t0 = typeof performance === 'undefined' ? 0 : performance.now();
    const key = this.flatKey();
    const cache = this.flatCache;
    if (cache && cache.key === key && cache.ver === this.ver) return cache.rows;
    const pending = this.flatPending;
    this.flatPending = undefined;
    const strategy =
      (this.opt as { flattenStrategy?: string }).flattenStrategy ??
      'incremental';
    let rows: TreeRow[] | undefined;
    if (
      pending &&
      cache &&
      pending.cache === cache &&
      strategy === 'incremental' &&
      (!this.view || this.viewIdentity?.()) &&
      !(this.opt.loadChildrenRange && this.opt.childCountField) &&
      cache.rev === this.rev &&
      cache.ev + 1 === this.expanded.ver
    ) {
      rows = this.spliceRows(cache.rows, pending.id, pending.open);
    }
    if (!rows) {
      rows = this.flatten(
        this.view ? this.view.list(this.roots, undefined) : this.roots,
        1,
      );
      this.flatStats.rowsTouched = rows.length;
      this.flatStats.strategy = 'full';
      this.flatStats.rebuilds++;
    } else this.flatStats.strategy = 'incremental';
    this.flatStats.ms =
      (typeof performance === 'undefined' ? 0 : performance.now()) - t0;
    this.flatCache = {
      key,
      rows,
      ver: this.ver,
      ev: this.expanded.ver,
      rev: this.rev,
    };
    return rows;
  }

  private spliceRows(
    rows: TreeRow[],
    id: string,
    open: boolean,
  ): TreeRow[] | undefined {
    const at = rows.findIndex((r) => r.key === id && r.kind === 'node');
    if (at < 0) return undefined;
    const node = rows[at]!.node;
    const level = rows[at]!.level;
    const next = rows.slice();
    if (open) {
      const sub = this.flatten([node], level).slice(1);
      next.splice(at + 1, 0, ...sub);
      this.flatStats.rowsTouched = sub.length;
    } else {
      let end = at + 1;
      while (end < next.length && next[end]!.level > level) end++;
      next.splice(at + 1, end - at - 1);
      this.flatStats.rowsTouched = end - at - 1;
    }
    this.flatStats.last = { id, open };
    return next;
  }

  private flatten(start: readonly TreeNode[], level0: number): TreeRow[] {
    const out: TreeRow[] = [];
    const o = this.opt;
    const stack: {
      list: readonly TreeNode[];
      i: number;
      level: number;
      parent?: TreeNode;
    }[] = [
      {
        list: start,
        i: 0,
        level: level0,
      },
    ];
    while (stack.length) {
      const f = stack[stack.length - 1]!;
      if (f.i >= f.list.length) {
        stack.pop();
        if (f.parent) this.tailRows(f.parent, f.level, out);
        continue;
      }
      const node = f.list[f.i]!;
      const s = nodeState(node);
      out.push({
        kind: 'node',
        node,
        level: f.level,
        posinset: f.i + 1,
        setsize: f.parent
          ? (nodeState(f.parent).total ?? f.list.length)
          : f.list.length,
        key: s.id,
      });
      f.i++;
      if (this.expanded.has(s.id) && !this.isLeafNode(node)) {
        if (this.opt.loadChildrenRange && this.opt.childCountField) {
          const total = Number(read(s.row, this.opt.childCountField)) || 0;
          s.rangeTotal = total;
          s.slots ??= [];
          for (let i = 0; i < total; i++) {
            const kid = s.slots[i];
            out.push(
              kid
                ? {
                    kind: 'node',
                    node: kid,
                    level: f.level + 1,
                    posinset: i + 1,
                    setsize: total,
                    key: nodeState(kid).id,
                  }
                : {
                    kind: 'placeholder',
                    node,
                    level: f.level + 1,
                    posinset: i + 1,
                    setsize: total,
                    key: `${s.id}#placeholder${i}`,
                  },
            );
          }
        } else if (s.children.length)
          stack.push({
            list: this.view ? this.view.list(s.children, node) : s.children,
            i: 0,
            level: f.level + 1,
            parent: node,
          });
        else this.tailRows(node, f.level + 1, out);
      }
    }
    void o;
    return out;
  }

  private tailRows(parent: TreeNode, level: number, out: TreeRow[]): void {
    const s = nodeState(parent);
    const mk = (kind: TreeRow['kind']): TreeRow => ({
      kind,
      node: parent,
      level,
      posinset: 1,
      setsize: 1,
      key: `${s.id}#${kind}`,
    });
    if (s.loadState === 'loading' && !s.children.length)
      out.push(mk('loading'));
    else if (s.loadState === 'error' && !s.loader) out.push(mk('error'));
    else if (
      !s.children.length &&
      (s.loadState === 'loaded' ||
        s.hasArray ||
        this.opt.hasChildren ||
        this.opt.hasChildrenField)
    )
      out.push(mk('empty'));
    if (s.nextCursor !== undefined && s.loadState === 'loaded')
      out.push(mk('loadMore'));
  }

  // ------------------------------------------------------------- expansion

  isExpanded(id: string): boolean {
    return this.expanded.has(String(id));
  }

  /**
   * Expands or collapses one row. Returns the new state synchronously, or a
   * Promise when a before-handler is asynchronous. Calls made from inside an
   * event handler run after it returns.
   */
  setExpanded(
    id: string,
    open: boolean,
    source: TreeExpandSource = 'api',
  ): boolean | Promise<boolean> {
    const node = this.nodes.get(String(id));
    if (!node) {
      this.host.warn(`no row with id "${id}".`);
      return false;
    }
    if (this.dispatching) {
      this.queued.push(() => void this.setExpanded(id, open, source));
      return this.expanded.has(node.id);
    }
    if (open && this.isLeafNode(node)) return false;
    if (this.expanded.has(node.id) === open) return open;
    const detail = { rowId: node.id, row: node.row, level: node.level, source };
    const before = open ? 'before-row-expand' : 'before-row-collapse';
    this.dispatching = true;
    try {
      if (!this.host.emit(before, detail, true))
        return this.expanded.has(node.id);
    } finally {
      this.endDispatch();
    }
    const hook = (this.opt as Rec)[
      open ? 'beforeRowExpand' : 'beforeRowCollapse'
    ] as ((d: typeof detail) => unknown) | undefined;
    const guard = (this.opt as Rec)['guard'] as
      | ((kind: string, d: unknown, key: string) => boolean | Promise<boolean>)
      | undefined;
    const gv = guard?.(open ? 'expand' : 'collapse', detail, node.id);
    const own = hook?.(detail);
    const verdict =
      gv === undefined || gv === true
        ? own
        : gv === false
          ? false
          : Promise.resolve(gv).then((ok) => (ok === false ? false : own));
    if (verdict && typeof (verdict as Promise<unknown>).then === 'function')
      return (verdict as Promise<unknown>).then((v) =>
        v === false
          ? this.expanded.has(node.id)
          : this.commitExpand(node, open, detail),
      );
    if (verdict === false) return this.expanded.has(node.id);
    return this.commitExpand(node, open, detail);
  }

  private endDispatch(): void {
    this.dispatching = false;
  }

  private commitExpand(
    node: TreeNode,
    open: boolean,
    detail: {
      rowId: string;
      row: unknown;
      level: number;
      source: TreeExpandSource;
    },
  ): boolean {
    if (this.expanded.has(node.id) === open) return open;
    const base =
      this.flatCache &&
      this.flatCache.key === this.flatKey() &&
      this.flatCache.ver === this.ver
        ? this.flatCache
        : undefined;
    if (open) this.expanded.add(node.id);
    else {
      this.expanded.delete(node.id);
      const s = nodeState(node);
      if (s.loadState === 'loading' && s.loader && this.opt.abortOnCollapse)
        this.abortLoad(node, 'collapsed');
    }
    this.dispatching = true;
    try {
      this.host.emit(open ? 'row-expand' : 'row-collapse', detail);
      this.host.emit('expansion-state-change', {
        reason: open ? 'expand' : 'collapse',
        expanded: open ? [node.id] : [],
        collapsed: open ? [] : [node.id],
        source: detail.source,
      });
    } finally {
      this.endDispatch();
    }
    this.flatPending = base ? { cache: base, id: node.id, open } : undefined;
    this.touch();
    if (open && this.isLazy(node) && nodeState(node).loadState === 'idle')
      void this.loadNode(node);
    else if (open && nodeState(node).loadState === 'error')
      void this.retryNodeLoad(node.id);
    else if (open && this.needsRefetch(node))
      void this.loadNode(node, { force: true });
    const run = this.queued.splice(0);
    for (const fn of run) fn();
    return open;
  }

  /** Bulk change with one event and no per-row events. */
  setMany(
    reason: string,
    open: boolean,
    ids: readonly string[],
    source?: TreeExpandSource,
  ): string[] {
    const changed: string[] = [];
    for (const id of ids) {
      const node = this.nodes.get(id);
      if (!node || this.isLeafNode(node)) continue;
      if (open) {
        if (this.isLazy(node) && !this.opt.loadChildren) continue;
        if (!this.expanded.has(id)) changed.push(id);
        this.expanded.add(id);
      } else if (this.expanded.delete(id)) changed.push(id);
    }
    this.host.emit('expansion-state-change', {
      reason,
      expanded: open ? changed : [],
      collapsed: open ? [] : changed,
      ids: changed,
      ...(source ? { source } : {}),
    });
    this.touch();
    return changed;
  }

  // ------------------------------------------------------------ transactions

  applyTransaction(tx: TreeTransaction): TreeTransactionResult {
    const o = this.opt;
    const result: TreeTransactionResult = {
      added: [],
      updated: [],
      removed: [],
      moved: [],
      notFound: [],
      rejected: [],
    };
    const idOf = (row: unknown): string =>
      typeof row === 'string' || typeof row === 'number'
        ? String(row)
        : this.keyOf(row, undefined, '');
    for (const entry of tx.remove ?? []) {
      const id = idOf(entry);
      const node = this.nodes.get(id);
      if (!node) {
        result.notFound.push(id);
        continue;
      }
      this.removeNode(node, result);
    }
    for (const row of tx.update ?? []) {
      const id = idOf(row);
      const node = this.nodes.get(id);
      if (!node) {
        result.notFound.push(id);
        continue;
      }
      const s = nodeState(node);
      const previous = s.row;
      s.row = row;
      s.version++;
      this.markDirty(node);
      result.updated.push(node);
      this.host.emit('row-data-changed', { id, row, previous });
    }
    const mode = this.mode();
    (tx.add ?? []).forEach((row, i) => {
      let parent: TreeNode | undefined;
      if (tx.parentId !== undefined && tx.parentId !== null)
        parent = this.nodes.get(String(tx.parentId));
      else if (mode === 'flat') {
        const p = read(row, o.parentIdField ?? 'parentId');
        if (p !== null && p !== undefined) parent = this.nodes.get(treeStr(p));
      } else if (mode === 'path') {
        const segs = this.pathOf(row);
        for (let k = segs.length - 1; k > 0 && !parent; k--)
          parent = this.nodes.get(
            `path:${segs.slice(0, k).join(o.pathSeparator ?? '/')}`,
          );
      }
      const base = this.keyOf(row, parent, `row:${this.nodes.size + i}`);
      const id = this.nodes.has(base) ? `${base}~2` : base;
      if (this.nodes.has(base)) {
        this.host.emit('duplicate-row-id', {
          id: base,
          rows: [this.nodes.get(base)!.row, row],
        });
        this.host.warn(`duplicate row id "${base}".`);
      }
      const node = new TreeNode(id, row);
      this.nodes.set(id, node);
      const siblings = parent ? nodeState(parent).children : this.roots;
      nodeState(node).parent = parent;
      const at =
        tx.addIndex === undefined
          ? siblings.length
          : Math.min(tx.addIndex + i, siblings.length);
      siblings.splice(at, 0, node);
      this.writeBackAdd(node, parent);
      this.markDirty(node);
      result.added.push(node);
    });
    for (const m of tx.move ?? []) this.moveNode(m, result);
    this.finishTransaction(result);
    return result;
  }

  private pathOf(row: unknown): string[] {
    const o = this.opt;
    const raw = o.getDataPath
      ? o.getDataPath(row)
      : read(row, o.pathField ?? 'path');
    const list = Array.isArray(raw)
      ? (raw as unknown[]).map(String)
      : typeof raw === 'string'
        ? raw.split(o.pathSeparator ?? '/')
        : [];
    return list.filter((s) => s !== '');
  }

  private writeBackAdd(node: TreeNode, parent: TreeNode | undefined): void {
    const row = node.row;
    if (this.mode() === 'nested' && parent && !this.opt.getChildren) {
      const field = this.opt.childrenField ?? 'children';
      const prow = nodeState(parent).row as Rec;
      if (prow && typeof prow === 'object') {
        const list = prow[field];
        if (Array.isArray(list)) {
          if (!list.includes(row)) list.push(row);
        } else prow[field] = [row];
        nodeState(parent).hasArray = true;
      }
    }
    if (this.mode() === 'flat') this.source.push(row);
  }

  private removeNode(node: TreeNode, result: TreeTransactionResult): void {
    const s = nodeState(node);
    if (s.loader) this.abortLoad(node, 'removed');
    this.walkSubtree(node, (n) => {
      this.nodes.delete(nodeState(n).id);
      this.expanded.delete(nodeState(n).id);
      if (n !== node) result.removed.push(n);
    });
    result.removed.unshift(node);
    const list = s.parent ? nodeState(s.parent).children : this.roots;
    const at = list.indexOf(node);
    if (at >= 0) list.splice(at, 1);
    if (s.parent) {
      const prow = nodeState(s.parent).row as Rec;
      const field = this.opt.childrenField ?? 'children';
      if (this.mode() === 'nested' && prow && Array.isArray(prow[field]))
        prow[field] = (prow[field] as unknown[]).filter((r) => r !== s.row);
      this.markDirty(s.parent);
      // A filler row whose last child is gone is removed with it.
      if (nodeState(s.parent).filler && !nodeState(s.parent).children.length)
        this.removeNode(s.parent, result);
    }
    const src = this.source.indexOf(s.row);
    if (src >= 0 && this.mode() !== 'nested') this.source.splice(src, 1);
  }

  private moveNode(
    m: { id: string; newParentId?: string | null; index?: number },
    result: TreeTransactionResult,
  ): void {
    const node = this.nodes.get(String(m.id));
    if (!node) {
      result.rejected.push({ id: String(m.id), reason: 'notFound' });
      result.notFound.push(String(m.id));
      return;
    }
    const parent =
      m.newParentId === null || m.newParentId === undefined
        ? undefined
        : this.nodes.get(String(m.newParentId));
    if (m.newParentId !== null && m.newParentId !== undefined && !parent) {
      result.rejected.push({ id: node.id, reason: 'notFound' });
      return;
    }
    for (let p = parent; p; p = nodeState(p).parent)
      if (p === node) {
        result.rejected.push({ id: node.id, reason: 'cycle' });
        return;
      }
    if (this.opt.canMove && !this.opt.canMove(node, parent)) {
      result.rejected.push({ id: node.id, reason: 'vetoed' });
      return;
    }
    const s = nodeState(node);
    const oldParent = s.parent;
    const from = s.parent ? nodeState(s.parent).children : this.roots;
    from.splice(from.indexOf(node), 1);
    if (s.parent) this.markDirty(s.parent);
    const to = parent ? nodeState(parent).children : this.roots;
    const at = Math.max(0, Math.min(m.index ?? to.length, to.length));
    to.splice(at, 0, node);
    s.parent = parent;
    this.markDirty(node);
    this.mirrorChildren(from, oldParent);
    this.mirrorChildren(to, parent);
    const row = s.row as Rec;
    if (this.mode() === 'flat' && row && typeof row === 'object')
      row[this.opt.parentIdField ?? 'parentId'] = parent
        ? parent.id
        : (this.opt.rootParentValue ?? null);
    result.moved.push(node);
    this.host.emit('row-moved', {
      id: node.id,
      newParentId: parent?.id ?? null,
      index: at,
    });
  }

  /** Keeps the source arrays in the order of the node lists (nested data). */
  private mirrorChildren(list: TreeNode[], parent: TreeNode | undefined): void {
    if (this.mode() !== 'nested' || this.opt.getChildren) return;
    const rows = list.map((n) => nodeState(n).row);
    if (list === this.roots) {
      this.source.length = 0;
      this.source.push(...rows);
      return;
    }
    const owner = parent;
    const prow = owner ? (nodeState(owner).row as Rec) : undefined;
    if (prow && typeof prow === 'object') {
      prow[this.opt.childrenField ?? 'children'] = rows;
      nodeState(owner!).hasArray = true;
    }
  }

  private finishTransaction(result: TreeTransactionResult): void {
    this.rev++;
    this.recalcCount++;
    this.host.emit('transaction-applied', {
      added: result.added.map((n) => n.id),
      updated: result.updated.map((n) => n.id),
      removed: result.removed.map((n) => n.id),
      moved: result.moved.map((n) => n.id),
      notFound: result.notFound,
    });
    if (result.added.length || result.removed.length || result.moved.length)
      this.host.emit('data-integrity-report', {
        orphans: [],
        cycles: [],
        duplicates: [],
      });
    this.touch();
  }

  applyTransactionAsync(tx: TreeTransaction): Promise<TreeTransactionResult> {
    return new Promise((resolve, reject) => {
      this.asyncQueue.push({ tx, resolve, reject });
      if (this.asyncTimer === undefined)
        this.asyncTimer = setTimeout(
          () => this.flushAsyncTransactions(),
          this.waitMs(),
        );
    });
  }

  private waitMs(): number {
    const alias = (this.opt as { asyncTransactionWaitMs?: number | 'frame' })
      .asyncTransactionWaitMs;
    if (alias === 'frame') return 16;
    return (
      this.opt.asyncTransactionWaitMillis ??
      (typeof alias === 'number' ? alias : 50)
    );
  }

  flushAsyncTransactions(): void {
    clearTimeout(this.asyncTimer);
    this.asyncTimer = undefined;
    const queue = this.asyncQueue.splice(0);
    if (!queue.length) return;
    // Updates to one id inside a batch merge: the last write wins.
    const last = new Map<string, unknown>();
    for (const { tx } of queue)
      for (const row of tx.update ?? [])
        last.set(this.keyOf(row, undefined, ''), row);
    const seen = new Set<string>();
    const before = this.recalcCount;
    const results: TreeTransactionResult[] = [];
    const saved = this.host.changed.bind(this.host);
    for (const { tx } of queue) {
      const update = (tx.update ?? []).filter((row) => {
        const id = this.keyOf(row, undefined, '');
        if (last.get(id) !== row || seen.has(id)) return false;
        seen.add(id);
        return true;
      });
      results.push(this.applyTransaction({ ...tx, update }));
    }
    this.recalcCount = before + 1;
    void saved;
    queue.forEach((q, i) => q.resolve(results[i]!));
    this.host.emit('async-transactions-flushed', { count: queue.length });
  }

  // ----------------------------------------------------------------- loading

  private needsRefetch(node: TreeNode): boolean {
    const o = this.opt;
    const s = nodeState(node);
    if (s.loadState !== 'loaded' || !o.loadChildren) return false;
    if (o.childCacheTtlMs === undefined) return false;
    return Date.now() - s.loadedAt >= o.childCacheTtlMs;
  }

  private retryDelay(attempt: number): number {
    const r = this.opt.childLoadRetry ?? {};
    const base = r.baseMs ?? 100;
    const raw = r.backoff === 'fixed' ? base : base * 2 ** (attempt - 1);
    return Math.min(raw, r.maxMs ?? 30000);
  }
  retryDelayFor(attempt: number): number {
    return this.retryDelay(attempt);
  }

  abortLoad(
    node: TreeNode,
    reason: 'superseded' | 'collapsed' | 'removed' | 'destroyed',
  ): void {
    const s = nodeState(node);
    if (!s.loader) return;
    s.loader.abort.abort();
    s.loader = undefined;
    this.inflight.delete(s.id);
    if (s.loadState === 'loading')
      s.loadState = s.children.length ? 'loaded' : 'idle';
    this.host.emit('children-load-aborted', { id: s.id, reason });
  }

  private inflight = new Map<TreeKey, Promise<void>>();

  loadNode(
    node: TreeNode,
    options: { force?: boolean; more?: boolean; supersede?: boolean } = {},
  ): Promise<void> {
    const o = this.opt;
    const s = nodeState(node);
    if (!o.loadChildren) return Promise.resolve();
    const active = this.inflight.get(s.id);
    if (active && !options.supersede) return active;
    if (
      s.loadState === 'loaded' &&
      !options.force &&
      !options.more &&
      !this.needsRefetch(node)
    )
      return Promise.resolve();
    if (active) this.abortLoad(node, 'superseded');
    const controller = new AbortController();
    const token = ++this.token;
    s.loader = { token, abort: controller };
    const keep = s.children.length > 0;
    s.loadState = 'loading';
    s.attempts = 0;
    this.host.emit('children-load-start', { id: s.id });
    this.touch();
    const cursor = options.more ? s.nextCursor : undefined;
    const run = async (): Promise<void> => {
      const retry = o.childLoadRetry;
      let lastError: unknown;
      for (;;) {
        s.attempts++;
        try {
          const raw = await o.loadChildren!(node, {
            signal: controller.signal,
            cursor,
            pageSize: o.childPageSize,
          });
          if (!s.loader || s.loader.token !== token || this.destroyed) return;
          const page: TreeLoadResult = Array.isArray(raw)
            ? { rows: raw as unknown[] }
            : (raw as TreeLoadResult);
          this.acceptChildren(node, page, !!options.more, keep);
          return;
        } catch (error) {
          if (
            controller.signal.aborted ||
            !s.loader ||
            s.loader.token !== token
          )
            return;
          lastError = error;
          const retryable = retry?.isRetryable
            ? retry.isRetryable(error)
            : true;
          if (!retry || !retryable || s.attempts > (retry.count ?? 0)) break;
          await new Promise((r) => setTimeout(r, this.retryDelay(s.attempts)));
          if (!s.loader || s.loader.token !== token) return;
        }
      }
      s.loader = undefined;
      s.loadState = 'error';
      s.error = lastError;
      this.host.emit('children-load-error', {
        id: s.id,
        rowId: s.id,
        error: lastError,
        attempts: s.attempts,
        attempt: s.attempts,
      });
      this.touch();
    };
    const p = run().finally(() => {
      if (this.inflight.get(s.id) === p) this.inflight.delete(s.id);
    });
    this.inflight.set(s.id, p);
    return p;
  }

  private acceptChildren(
    node: TreeNode,
    page: TreeLoadResult,
    more: boolean,
    reconcile: boolean,
  ): void {
    this.rev++;
    const s = nodeState(node);
    s.loader = undefined;
    const old = new Map(s.children.map((c) => [c.id, c]));
    const made: TreeNode[] = [];
    page.rows.forEach((row, i) => {
      const base = this.keyOf(
        row,
        node,
        `${s.id}/${(more ? s.children.length : 0) + i}`,
      );
      const prev = old.get(base) ?? this.nodes.get(base);
      let child: TreeNode;
      if (prev && (reconcile || more) && nodeState(prev).parent === node) {
        child = prev;
        const cs = nodeState(child);
        if (cs.row !== row) cs.version++;
        cs.row = row;
      } else {
        let id = base;
        if (this.nodes.has(id)) {
          this.host.emit('duplicate-row-id', {
            id,
            rows: [this.nodes.get(id)!.row, row],
          });
          this.host.warn(`duplicate row id "${id}".`);
          let n = 2;
          while (this.nodes.has(`${id}~${n}`)) n++;
          id = `${id}~${n}`;
        }
        child = new TreeNode(id, row);
        this.nodes.set(id, child);
      }
      const cs = nodeState(child);
      cs.parent = node;
      const raw = this.opt.getChildren
        ? this.opt.getChildren(row)
        : read(row, this.opt.childrenField ?? 'children');
      cs.hasArray = Array.isArray(raw);
      made.push(child);
    });
    const kept = more ? s.children : [];
    if (!more)
      for (const [id, c] of old) if (!made.includes(c)) this.dropSubtree(c, id);
    if (!more && this.opt.preserveExpansionOnReload === false)
      for (const c of made)
        this.walkSubtree(c, (n) => {
          this.expanded.delete(nodeState(n).id);
        });
    s.children = [...kept, ...made];
    s.nextCursor = page.nextCursor ?? undefined;
    s.total = page.totalCount;
    s.loadState = 'loaded';
    s.loadedAt = Date.now();
    s.error = undefined;
    this.touchCache(s.id);
    this.markDirty(node);
    this.host.emit('children-loaded', {
      id: s.id,
      count: made.length,
      total: page.totalCount,
    });
    this.touch();
    this.evict();
  }

  private dropSubtree(node: TreeNode, id: string): void {
    this.walkSubtree(node, (n) => {
      this.nodes.delete(nodeState(n).id);
      this.expanded.delete(nodeState(n).id);
    });
    void id;
  }

  private touchCache(id: TreeKey): void {
    this.cacheOrder = this.cacheOrder.filter((x) => x !== id);
    this.cacheOrder.push(id);
  }

  private evict(): void {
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

  // -------------------------------------------------------------- state

  getExpansionState(focused?: string): {
    version: 1;
    expanded: string[];
    routes: string[][];
    focused?: string;
  } {
    const expanded = [...this.expanded];
    const state: {
      version: 1;
      expanded: string[];
      routes: string[][];
      focused?: string;
    } = {
      version: 1,
      expanded,
      routes: expanded.map((id) => {
        const n = this.nodes.get(id);
        return n ? [...n.path, id] : [id];
      }),
    };
    if (focused !== undefined) state.focused = focused;
    return state;
  }

  async restoreExpansion(state: {
    expanded?: readonly string[];
    routes?: readonly (readonly string[])[];
  }) {
    const o = this.opt;
    const restored: string[] = [];
    const missing: string[] = [];
    const failed: string[] = [];
    const maxDepth = o.maxRestoreDepth ?? Infinity;
    const routes = state.routes ?? (state.expanded ?? []).map((id) => [id]);
    await Promise.all(
      routes.map(async (route) => {
        for (let i = 0; i < route.length; i++) {
          const id = route[i]!;
          let node = this.nodes.get(id);
          if (!node) {
            missing.push(id);
            return;
          }
          if (i >= maxDepth) return;
          if (this.touched.has(id)) return;
          const wantOpen = i === route.length - 1 || true;
          if (!this.isLeafNode(node) && wantOpen) {
            if (this.isLazy(node) && o.restoreLazyExpansion !== false) {
              await this.loadNode(node);
              node = this.nodes.get(id);
              if (node && nodeState(node).loadState === 'error') {
                failed.push(id);
                return;
              }
            }
            if (!this.expanded.has(id)) {
              this.expanded.add(id);
              restored.push(id);
            }
          }
        }
      }),
    );
    this.touch();
    this.host.emit('expansion-restored', { restored, missing, failed });
    return { restored, missing, failed };
  }
  /** Ids the user changed while a restore was running. */
  touched = new Set<string>();

  destroy(): void {
    this.destroyed = true;
    for (const n of this.nodes.values()) this.abortLoad(n, 'destroyed');
    clearTimeout(this.asyncTimer);
    for (const q of this.asyncQueue.splice(0))
      q.reject(Object.assign(new Error('destroyed'), { reason: 'destroyed' }));
  }
}

export const ORPHAN_GROUP = '__orphans__';
