/**
 * Data model for the TreeView: flat (parent key) and adjacency-list (nodes plus edges) sources,
 * structural validation (cycles, orphans, duplicate keys) and sibling ordering.
 *
 * The functions here are framework-free and always terminate, also for cyclic input.
 */

export type TreeDataKey = string | number;

/** Shapes handled by this module. The hierarchical shape needs no normalization. */
export type TreeDataShape = 'flat' | 'adjacency';

export type TreeDataDiagnosticCode =
  | 'DANGLING_EDGE'
  | 'DUPLICATE_EDGE'
  | 'MULTIPLE_PARENTS'
  | 'DUPLICATE_KEY'
  | 'ORPHAN'
  | 'CYCLE';

export type TreeDataSeverity = 'error' | 'warning';

export interface TreeDataDiagnostic {
  code: TreeDataDiagnosticCode;
  severity: TreeDataSeverity;
  keys: TreeDataKey[];
  message: string;
}

/** Payload of the `dataError` event. `fatal` means the data was rejected. */
export interface TreeDataError extends TreeDataDiagnostic {
  fatal: boolean;
}

/** A field name or a function that reads a value. */
export type TreeDataAccessor<I, R> = string | ((item: I) => R);

export interface TreeDataSourceOptions<T, E = unknown> {
  dataShape: TreeDataShape;
  nodes: readonly T[];
  /** Node key. Default field `'id'`. */
  key?: TreeDataAccessor<T, TreeDataKey> | undefined;
  /** Flat shape: key of the parent, empty for roots. Default field `'parentId'`. */
  parentKey?:
    | TreeDataAccessor<T, TreeDataKey | null | undefined>
    | undefined;
  /** Adjacency shape: the edge collection. */
  edges?: readonly E[] | undefined;
  /** Default field `'from'`. */
  edgeSource?: TreeDataAccessor<E, TreeDataKey> | undefined;
  /** Default field `'to'`. */
  edgeTarget?: TreeDataAccessor<E, TreeDataKey> | undefined;
  /** Sibling order of edges. Unset means edge array order. */
  edgeOrder?: TreeDataAccessor<E, unknown> | undefined;
  /** Display only these roots. Empty or unset means auto-detect. */
  rootKeys?: readonly TreeDataKey[] | undefined;
  /** Default `true`. `false` skips every check; invalid input is then undefined behaviour. */
  validate?: boolean | undefined;
  /** Default `'breakAtEntry'`: the first node of the cycle found becomes a root. */
  cyclePolicy?: 'breakAtEntry' | 'reject' | undefined;
  /** Default `'root'`. */
  orphanPolicy?: 'root' | 'drop' | 'reject' | undefined;
  /** Default `'first'`. */
  duplicateKeyPolicy?: 'first' | 'last' | 'reject' | undefined;
  /** A field name or a comparator. Orders siblings, independent of source order. */
  nodeOrder?: string | ((a: T, b: T) => number) | undefined;
  /** Default `'asc'`. Also negates a comparator function when `'desc'`. */
  nodeOrderDirection?: 'asc' | 'desc' | undefined;
}

export interface TreeDataNode<T> {
  key: TreeDataKey;
  item: T;
  parent: TreeDataNode<T> | undefined;
  children: TreeDataNode<T>[];
  /** Zero-based level. */
  depth: number;
  /** 1-based position among siblings, for `aria-posinset`. */
  posInSet: number;
  /** Number of siblings, for `aria-setsize`. */
  setSize: number;
}

export interface TreeDataResult<T> {
  roots: TreeDataNode<T>[];
  nodes: ReadonlyMap<TreeDataKey, TreeDataNode<T>>;
  diagnostics: TreeDataDiagnostic[];
  errors: TreeDataError[];
  /** A reject policy fired; `roots` is empty and the caller should keep its previous data. */
  rejected: boolean;
}

const SEVERITY: Record<TreeDataDiagnosticCode, TreeDataSeverity> = {
  DANGLING_EDGE: 'error',
  DUPLICATE_KEY: 'error',
  ORPHAN: 'error',
  CYCLE: 'error',
  DUPLICATE_EDGE: 'warning',
  MULTIPLE_PARENTS: 'warning',
};

interface Entry<T> {
  key: TreeDataKey;
  item: T;
  pos: number;
}

interface Link {
  parent: TreeDataKey;
  seq: number;
  ord: unknown;
}

interface Candidate<T> {
  entry: Entry<T>;
  seq: number;
  ord: unknown;
}

function read<I, R>(accessor: TreeDataAccessor<I, R>, item: I): R {
  if (typeof accessor === 'function') return accessor(item);
  const record = item as unknown as Record<string, unknown> | null | undefined;
  return record?.[accessor] as R;
}

/** 0 = number, 1 = text, 2 = missing (undefined, null, NaN). */
function kindOf(value: unknown): 0 | 1 | 2 {
  if (typeof value === 'number') return Number.isNaN(value) ? 2 : 0;
  return value === undefined || value === null ? 2 : 1;
}

/** Numbers sort before text, missing values last. */
function compareValues(a: unknown, b: unknown): number {
  const ka = kindOf(a);
  const kb = kindOf(b);
  if (ka !== kb) return ka - kb;
  if (ka === 2) return 0;
  if (ka === 0) {
    const x = a as number;
    const y = b as number;
    return x < y ? -1 : x > y ? 1 : 0;
  }
  return String(a).localeCompare(String(b));
}

function siblingComparator<T>(
  order: string | ((a: T, b: T) => number) | undefined,
  direction: 'asc' | 'desc' | undefined,
): ((a: T, b: T) => number) | undefined {
  if (order === undefined) return undefined;
  const sign = direction === 'desc' ? -1 : 1;
  if (typeof order === 'function') return (a, b) => sign * order(a, b);
  return (a, b) => {
    const va = read<T, unknown>(order, a);
    const vb = read<T, unknown>(order, b);
    const ka = kindOf(va);
    const kb = kindOf(vb);
    // Missing values sort last in both directions.
    if (ka === 2 || kb === 2) return ka === kb ? 0 : ka === 2 ? 1 : -1;
    return sign * compareValues(va, vb);
  };
}

/**
 * Builds a forest from a flat or adjacency source. Runs in linear time (plus sorting), uses no
 * recursion and always terminates. With a reject policy that fires, `rejected` is `true`.
 */
export function buildTreeData<T, E = unknown>(
  options: TreeDataSourceOptions<T, E>,
): TreeDataResult<T> {
  const check = options.validate !== false;
  const errors: TreeDataError[] = [];
  let rejected = false;
  const report = (
    code: TreeDataDiagnosticCode,
    keys: TreeDataKey[],
    message: string,
    fatal = false,
  ): void => {
    if (!check) return;
    errors.push({ code, severity: SEVERITY[code], keys, message, fatal });
    if (fatal) rejected = true;
  };

  // 1. Index the nodes.
  const duplicatePolicy = options.duplicateKeyPolicy ?? 'first';
  const entries = new Map<TreeDataKey, Entry<T>>();
  options.nodes.forEach((item, pos) => {
    const key = read<T, TreeDataKey>(options.key ?? 'id', item);
    if (entries.has(key)) {
      report(
        'DUPLICATE_KEY',
        [key],
        `Duplicate node key ${String(key)}.`,
        duplicatePolicy === 'reject',
      );
      if (!check || duplicatePolicy !== 'last') return;
    }
    entries.set(key, { key, item, pos });
  });

  // 2. Parent links (one per child).
  const links = new Map<TreeDataKey, Link>();
  const dropped = new Set<TreeDataKey>();
  const cycleReject = options.cyclePolicy === 'reject';
  if (options.dataShape === 'adjacency') {
    const source = options.edgeSource ?? 'from';
    const target = options.edgeTarget ?? 'to';
    const pairs = new Map<TreeDataKey, Set<TreeDataKey>>();
    (options.edges ?? []).forEach((edge, seq) => {
      const from = read<E, TreeDataKey>(source, edge);
      const to = read<E, TreeDataKey>(target, edge);
      if (!entries.has(from) || !entries.has(to)) {
        report(
          'DANGLING_EDGE',
          [from, to],
          `Edge ${String(from)} -> ${String(to)} references an unknown node and was ignored.`,
        );
        return;
      }
      if (from === to) {
        report(
          'CYCLE',
          [from],
          `Edge ${String(from)} -> ${String(to)} is a self-loop and was ignored.`,
          cycleReject,
        );
        return;
      }
      let targets = pairs.get(from);
      if (!targets) pairs.set(from, (targets = new Set()));
      if (targets.has(to)) {
        report(
          'DUPLICATE_EDGE',
          [from, to],
          `Edge ${String(from)} -> ${String(to)} is repeated; the repeat was ignored.`,
        );
        return;
      }
      targets.add(to);
      const previous = links.get(to);
      if (previous)
        report(
          'MULTIPLE_PARENTS',
          [to, previous.parent, from],
          `Node ${String(to)} has several incoming edges; the last one (from ${String(from)}) wins.`,
        );
      links.set(to, {
        parent: from,
        seq,
        ord:
          options.edgeOrder === undefined
            ? undefined
            : read<E, unknown>(options.edgeOrder, edge),
      });
    });
  } else {
    const parentOf = options.parentKey ?? 'parentId';
    const orphanPolicy = options.orphanPolicy ?? 'root';
    for (const entry of entries.values()) {
      const parent = read<T, TreeDataKey | null | undefined>(
        parentOf,
        entry.item,
      );
      if (parent === null || parent === undefined) continue;
      if (!entries.has(parent)) {
        report(
          'ORPHAN',
          [entry.key, parent],
          `Node ${String(entry.key)} references the unknown parent ${String(parent)}.`,
          orphanPolicy === 'reject',
        );
        if (check && orphanPolicy === 'drop') dropped.add(entry.key);
        continue;
      }
      links.set(entry.key, { parent, seq: entry.pos, ord: undefined });
    }
  }

  // 3. Cycle detection: every key is visited once, so it ends on any input.
  if (check) {
    const state = new Map<TreeDataKey, 1 | 2>();
    for (const start of entries.keys()) {
      if (state.has(start)) continue;
      const path: TreeDataKey[] = [];
      let current: TreeDataKey | undefined = start;
      while (current !== undefined && !state.has(current)) {
        state.set(current, 1);
        path.push(current);
        current = links.get(current)?.parent;
      }
      if (current !== undefined && state.get(current) === 1) {
        const cycle = path.slice(path.indexOf(current));
        report(
          'CYCLE',
          cycle,
          `Parent cycle: ${cycle.map(String).join(' -> ')}.`,
          cycleReject,
        );
        // The entry node loses its parent and becomes a root.
        links.delete(current);
      }
      for (const key of path) state.set(key, 2);
    }
  }

  const diagnostics = errors.map((e) => ({
    code: e.code,
    severity: e.severity,
    keys: e.keys,
    message: e.message,
  }));
  if (rejected)
    return { roots: [], nodes: new Map(), diagnostics, errors, rejected };

  // 4. Group the children and pick the roots.
  const children = new Map<TreeDataKey, Candidate<T>[]>();
  const autoRoots: Candidate<T>[] = [];
  for (const entry of entries.values()) {
    if (dropped.has(entry.key)) continue;
    const link = links.get(entry.key);
    if (!link) {
      autoRoots.push({ entry, seq: entry.pos, ord: undefined });
      continue;
    }
    const list = children.get(link.parent);
    const candidate = { entry, seq: link.seq, ord: link.ord };
    if (list) list.push(candidate);
    else children.set(link.parent, [candidate]);
  }
  let rootCandidates = autoRoots;
  if (options.rootKeys && options.rootKeys.length > 0) {
    rootCandidates = [];
    new Set(options.rootKeys).forEach((key) => {
      const entry = entries.get(key);
      if (entry && !dropped.has(key))
        rootCandidates.push({
          entry,
          seq: rootCandidates.length,
          ord: undefined,
        });
    });
  }

  // 5. Order siblings: edge order, then source order, then nodeOrder (stable sort).
  const useEdgeOrder =
    options.dataShape === 'adjacency' && options.edgeOrder !== undefined;
  const byNode = siblingComparator<T>(
    options.nodeOrder,
    options.nodeOrderDirection,
  );
  const ordered = (list: Candidate<T>[]): Candidate<T>[] => {
    list.sort(
      (a, b) =>
        (useEdgeOrder ? compareValues(a.ord, b.ord) : 0) || a.seq - b.seq,
    );
    if (byNode) list.sort((a, b) => byNode(a.entry.item, b.entry.item));
    return list;
  };

  // 6. Materialize without recursion; a key is built at most once.
  const nodes = new Map<TreeDataKey, TreeDataNode<T>>();
  const make = (
    list: Candidate<T>[],
    parent: TreeDataNode<T> | undefined,
  ): TreeDataNode<T>[] => {
    const fresh = ordered(list).filter((c) => !nodes.has(c.entry.key));
    return fresh.map((c, i) => {
      const node: TreeDataNode<T> = {
        key: c.entry.key,
        item: c.entry.item,
        parent,
        children: [],
        depth: parent ? parent.depth + 1 : 0,
        posInSet: i + 1,
        setSize: fresh.length,
      };
      nodes.set(node.key, node);
      return node;
    });
  };
  const roots = make(rootCandidates, undefined);
  const stack = [...roots];
  for (let node = stack.pop(); node; node = stack.pop()) {
    const kids = children.get(node.key);
    if (!kids) continue;
    node.children = make(kids, node);
    for (const child of node.children) stack.push(child);
  }
  return { roots, nodes, diagnostics, errors, rejected: false };
}

/**
 * Holds the current tree. When a reject policy fires the previous valid tree stays in place,
 * and `dataError` listeners receive the diagnostics with `fatal: true` where they caused it.
 */
export class TreeData<T, E = unknown> {
  private options: TreeDataSourceOptions<T, E>;
  private current: TreeDataResult<T> | undefined;
  private report: TreeDataDiagnostic[] = [];
  private readonly listeners = new Set<(error: TreeDataError) => void>();

  constructor(options: TreeDataSourceOptions<T, E>) {
    this.options = options;
    this.rebuild();
  }

  get roots(): readonly TreeDataNode<T>[] {
    return this.current?.roots ?? [];
  }

  get(key: TreeDataKey): TreeDataNode<T> | undefined {
    return this.current?.nodes.get(key);
  }

  /** Diagnostics of the latest source, including a rejected one. */
  getDiagnostics(): TreeDataDiagnostic[] {
    return this.report.map((d) => ({ ...d, keys: [...d.keys] }));
  }

  onDataError(listener: (error: TreeDataError) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** Merges the patch into the options and rebuilds the tree. */
  setOptions(patch: Partial<TreeDataSourceOptions<T, E>>): void {
    this.options = { ...this.options, ...patch };
    this.rebuild();
  }

  private rebuild(): void {
    const result = buildTreeData(this.options);
    this.report = result.diagnostics;
    if (!result.rejected || !this.current) this.current = result;
    for (const error of result.errors)
      for (const listener of [...this.listeners]) listener(error);
  }
}