/**
 * Pure grouping, tree and index helpers for WarDataList (area A05).
 * No DOM access: everything here is deterministic and unit-testable.
 */

export type WarDataListGroupKey = string | number | boolean;

export type WarDataListGroupResult =
  | WarDataListGroupKey
  | { key: WarDataListGroupKey; label?: string }
  | null
  | undefined;

export type WarDataListGroupFn = (
  item: unknown,
  index: number,
) => WarDataListGroupResult;

export type WarDataListGroupSpec = string | WarDataListGroupFn;

export interface WarDataListGroup {
  /** Stable id, unique across the whole tree of groups (path of keys). */
  id: string;
  key: unknown;
  label: string;
  level: number;
  /** True for the bucket collecting null, undefined and empty-string keys. */
  empty: boolean;
  /** Direct item indexes (only for leaf groups). */
  indexes: number[];
  /** Number of items in this group including nested groups. */
  count: number;
  children: WarDataListGroup[];
}

export interface WarDataListGroupOptions {
  groupBy: WarDataListGroupSpec | WarDataListGroupSpec[] | null | undefined;
  field: (item: unknown, name: string, index: number) => unknown;
  emptyLabel?: string;
  order?: 'asc' | 'desc' | 'none';
  comparator?: (
    a: { key: unknown; label: string },
    b: { key: unknown; label: string },
  ) => number;
  itemComparator?: (a: unknown, b: unknown) => number;
  emptyPosition?: 'first' | 'last' | 'sorted';
  locale?: string;
  collation?: Intl.CollatorOptions;
  labelFor?: (key: unknown, field: string | undefined) => string | undefined;
  warn?: (message: string) => void;
}

const SEP = '\u001f';

export function isEmptyKey(value: unknown): boolean {
  return value === null || value === undefined || value === '';
}

export function makeCollator(
  locale?: string,
  options?: Intl.CollatorOptions,
): Intl.Collator {
  return new Intl.Collator(locale, {
    numeric: true,
    sensitivity: 'base',
    ...options,
  });
}

interface Bucket {
  key: unknown;
  label: string;
  empty: boolean;
  entries: { item: unknown; index: number }[];
}

function resolveKey(
  spec: WarDataListGroupSpec,
  item: unknown,
  index: number,
  opts: WarDataListGroupOptions,
): { key: unknown; label?: string; empty: boolean } {
  let result: unknown;
  try {
    result =
      typeof spec === 'function'
        ? spec(item, index)
        : opts.field(item, spec, index);
  } catch (error) {
    opts.warn?.(`groupBy function threw: ${String(error)}`);
    return { key: undefined, empty: true };
  }
  let label: string | undefined;
  if (
    result !== null &&
    typeof result === 'object' &&
    'key' in (result as object)
  ) {
    const shaped = result as { key: unknown; label?: unknown };
    result = shaped.key;
    if (typeof shaped.label === 'string' && shaped.label !== '')
      label = shaped.label;
  }
  if (isEmptyKey(result)) return { key: undefined, empty: true };
  return { key: result, label, empty: false };
}

function sortBuckets(
  buckets: Bucket[],
  opts: WarDataListGroupOptions,
  collator: Intl.Collator,
): Bucket[] {
  const real = buckets.filter((b) => !b.empty);
  const empties = buckets.filter((b) => b.empty);
  const comparator = opts.comparator;
  const order = opts.order ?? 'none';
  const compare = (a: Bucket, b: Bucket): number => {
    if (comparator) {
      const value = comparator(
        { key: a.key, label: a.label },
        { key: b.key, label: b.label },
      );
      if (Number.isNaN(value)) {
        opts.warn?.('groupComparator returned NaN; treated as 0');
        return 0;
      }
      return value;
    }
    const x = a.key;
    const y = b.key;
    if (typeof x === 'number' && typeof y === 'number') return x - y;
    return collator.compare(String(x), String(y));
  };
  if (comparator || order !== 'none') {
    const sign = !comparator && order === 'desc' ? -1 : 1;
    real.sort((a, b) => sign * compare(a, b));
  }
  const position = opts.emptyPosition ?? 'last';
  if (position === 'first') return [...empties, ...real];
  if (position === 'sorted' && empties.length) {
    const merged = [...real];
    for (const empty of empties) {
      const at = merged.findIndex(
        (b) => collator.compare(b.label, empty.label) > 0,
      );
      merged.splice(at === -1 ? merged.length : at, 0, empty);
    }
    return merged;
  }
  return [...real, ...empties];
}

/** Builds the (possibly multi-level) group tree. Source order is preserved inside groups. */
export function buildGroups(
  items: readonly unknown[],
  opts: WarDataListGroupOptions,
): WarDataListGroup[] {
  const specs = (
    Array.isArray(opts.groupBy)
      ? opts.groupBy
      : opts.groupBy === null || opts.groupBy === undefined
        ? []
        : [opts.groupBy]
  ).filter((spec) => spec !== '' && spec !== undefined && spec !== null);
  if (!specs.length) return [];
  const emptyLabel = opts.emptyLabel ?? 'Ungrouped';
  const collator = makeCollator(opts.locale, opts.collation);
  const objectIds = new Map<object, number>();
  let warnedObject = false;
  const build = (
    entries: { item: unknown; index: number }[],
    level: number,
    parent: string,
  ): WarDataListGroup[] => {
    const spec = specs[level]!;
    const buckets = new Map<unknown, Bucket>();
    let emptyBucket: Bucket | undefined;
    for (const entry of entries) {
      const resolved = resolveKey(spec, entry.item, entry.index, opts);
      if (
        resolved.key !== null &&
        typeof resolved.key === 'object' &&
        !warnedObject
      ) {
        warnedObject = true;
        opts.warn?.(
          'groupBy returned an object key; groups compare by reference',
        );
      }
      if (resolved.empty) {
        emptyBucket ??= {
          key: undefined,
          label: emptyLabel,
          empty: true,
          entries: [],
        };
        emptyBucket.entries.push(entry);
        continue;
      }
      let bucket = buckets.get(resolved.key);
      if (!bucket) {
        const fieldName = typeof spec === 'string' ? spec : undefined;
        const label =
          resolved.label ??
          opts.labelFor?.(resolved.key, fieldName) ??
          String(resolved.key);
        bucket = { key: resolved.key, label, empty: false, entries: [] };
        buckets.set(resolved.key, bucket);
      }
      bucket.entries.push(entry);
    }
    const all = [...buckets.values()];
    if (emptyBucket) all.push(emptyBucket);
    return sortBuckets(all, opts, collator).map((bucket) => {
      let token: string;
      if (bucket.empty) token = '\u0000empty';
      else if (bucket.key !== null && typeof bucket.key === 'object') {
        const object = bucket.key as object;
        if (!objectIds.has(object)) objectIds.set(object, objectIds.size);
        token = `obj#${objectIds.get(object)}`;
      } else token = `${typeof bucket.key}:${String(bucket.key)}`;
      const id = parent ? `${parent}${SEP}${token}` : token;
      const last = level === specs.length - 1;
      let list = bucket.entries;
      if (last && opts.itemComparator) {
        const compare = opts.itemComparator;
        list = [...list].sort((a, b) => {
          const value = compare(a.item, b.item);
          return Number.isNaN(value) ? 0 : value;
        });
      }
      return {
        id,
        key: bucket.key,
        label: bucket.label === '' ? emptyLabel : bucket.label,
        level,
        empty: bucket.empty,
        indexes: last ? list.map((entry) => entry.index) : [],
        count: bucket.entries.length,
        children: last ? [] : build(bucket.entries, level + 1, id),
      };
    });
  };
  return build(
    items.map((item, index) => ({ item, index })),
    0,
    '',
  );
}

export type WarDataListPlanEntry =
  | { type: 'header'; group: WarDataListGroup; collapsed: boolean }
  | { type: 'item'; index: number; level: number };

/** Flattens groups into an ordered display plan; collapsed groups hide their items. */
export function planGroups(
  groups: readonly WarDataListGroup[],
  collapsed: ReadonlySet<string>,
): WarDataListPlanEntry[] {
  const plan: WarDataListPlanEntry[] = [];
  const walk = (list: readonly WarDataListGroup[]) => {
    for (const group of list) {
      const isCollapsed = collapsed.has(group.id);
      plan.push({ type: 'header', group, collapsed: isCollapsed });
      if (isCollapsed) continue;
      for (const index of group.indexes)
        plan.push({ type: 'item', index, level: group.level + 1 });
      walk(group.children);
    }
  };
  walk(groups);
  return plan;
}

export function flatGroups(
  groups: readonly WarDataListGroup[],
): WarDataListGroup[] {
  const out: WarDataListGroup[] = [];
  const walk = (list: readonly WarDataListGroup[]) => {
    for (const group of list) {
      out.push(group);
      walk(group.children);
    }
  };
  walk(groups);
  return out;
}

/** Ids of every group that should start collapsed according to a rule. */
export function initialCollapsed(
  groups: readonly WarDataListGroup[],
  rule:
    | 'none'
    | 'all'
    | 'except-first'
    | ((group: WarDataListGroup) => boolean)
    | undefined,
): Set<string> {
  const result = new Set<string>();
  const all = flatGroups(groups);
  if (!rule || rule === 'none') return result;
  if (rule === 'all') all.forEach((g) => result.add(g.id));
  else if (rule === 'except-first')
    all.forEach((g, i) => {
      if (g !== all[0]) result.add(g.id);
      void i;
    });
  else
    for (const group of all) {
      try {
        if (rule(group)) result.add(group.id);
      } catch {
        /* a throwing rule leaves the group expanded */
      }
    }
  return result;
}

/** Drops ids that no longer exist so state does not leak across data refreshes. */
export function pruneIds(
  ids: ReadonlySet<string>,
  groups: readonly WarDataListGroup[],
): Set<string> {
  const known = new Set(flatGroups(groups).map((g) => g.id));
  return new Set([...ids].filter((id) => known.has(id)));
}

// ---------------------------------------------------------------- index bar

/** First letter for the index bar: diacritics stripped, uppercase, '#' for non-letters. */
export function indexLetter(label: string, locale?: string): string {
  const trimmed = label.trim();
  if (!trimmed) return '#';
  const first = [...trimmed.normalize('NFD')][0]!;
  const upper = first.toLocaleUpperCase(locale);
  return /\p{L}/u.test(upper) ? upper : '#';
}

export interface WarDataListIndexEntry {
  letter: string;
  groupId?: string;
  disabled: boolean;
}

/** Index entries for the alphabet; letters without a group are disabled. */
export function buildIndex(
  groups: readonly WarDataListGroup[],
  options: { alphabet?: string[]; locale?: string; showEmpty?: boolean } = {},
): WarDataListIndexEntry[] {
  const first = new Map<string, string>();
  for (const group of groups) {
    const letter = indexLetter(group.label, options.locale);
    if (!first.has(letter)) first.set(letter, group.id);
  }
  const letters = options.alphabet?.length
    ? options.alphabet
    : [...first.keys()].sort(makeCollator(options.locale).compare);
  const entries = letters.map((letter) => ({
    letter,
    groupId: first.get(letter),
    disabled: !first.has(letter),
  }));
  return options.showEmpty === false
    ? entries.filter((entry) => !entry.disabled)
    : entries;
}

export const LATIN_ALPHABET = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '#'];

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

/** Builds a tree from nested children or from flat parent ids. */
export function buildTree(
  items: readonly unknown[],
  opts: WarDataListTreeOptions,
): WarDataListTreeNode[] {
  const maxDepth = opts.maxDepth ?? 64;
  const make = (
    item: unknown,
    index: number,
    level: number,
    parentKey: string | number | undefined,
    seen: Set<string | number>,
  ): WarDataListTreeNode => {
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
        make(child, i, level + 1, key, nextSeen),
      );
    } else if (own && seen.has(key))
      opts.warn?.(`Tree cycle at key ${String(key)}`);
    node.hasChildren = node.children.length > 0;
    if (!node.hasChildren && !own && opts.hasChildren?.(item)) {
      node.hasChildren = true;
      node.lazy = true;
    }
    return node;
  };
  if (!opts.parentOf)
    return items.map((item, i) => make(item, i, 0, undefined, new Set()));
  const parentOf = opts.parentOf;
  const byKey = new Map<string | number, WarDataListTreeNode>();
  const nodes = items.map((item, i) => {
    const node = make(item, i, 0, undefined, new Set());
    byKey.set(node.key, node);
    return node;
  });
  const roots: WarDataListTreeNode[] = [];
  for (const node of nodes) {
    const parentKey = parentOf(node.item);
    const parent =
      parentKey === null || parentKey === undefined
        ? undefined
        : byKey.get(parentKey);
    if (parent && parent !== node) {
      // reject cycles: walk up from the candidate parent
      let cursor: WarDataListTreeNode | undefined = parent;
      let cyclic = false;
      while (cursor) {
        if (cursor === node) {
          cyclic = true;
          break;
        }
        const up: string | number | null | undefined = parentOf(cursor.item);
        cursor = up === null || up === undefined ? undefined : byKey.get(up);
      }
      if (cyclic) {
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
  const relevel = (list: WarDataListTreeNode[], level: number) => {
    for (const node of list) {
      node.level = level;
      relevel(node.children, level + 1);
    }
  };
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

// ------------------------------------------------------------ serialization

export interface WarDataListGroupingState {
  version: 1;
  groupBy?: string[];
  collapsed: string[];
  expanded: (string | number)[];
  groupOrder?: 'asc' | 'desc' | 'none';
}

export function serializeGrouping(
  state: Omit<WarDataListGroupingState, 'version'>,
): string {
  return JSON.stringify({ version: 1, ...state });
}

export function deserializeGrouping(
  text: string | null | undefined,
  warn?: (message: string) => void,
): WarDataListGroupingState | undefined {
  if (!text) return undefined;
  try {
    const parsed = JSON.parse(text) as Partial<WarDataListGroupingState>;
    if (!parsed || parsed.version !== 1) {
      warn?.('Unsupported grouping state version');
      return undefined;
    }
    return {
      version: 1,
      groupBy: Array.isArray(parsed.groupBy)
        ? parsed.groupBy.filter((v) => typeof v === 'string')
        : undefined,
      collapsed: Array.isArray(parsed.collapsed)
        ? parsed.collapsed.filter((v) => typeof v === 'string')
        : [],
      expanded: Array.isArray(parsed.expanded)
        ? parsed.expanded.filter(
            (v) => typeof v === 'string' || typeof v === 'number',
          )
        : [],
      groupOrder: parsed.groupOrder,
    };
  } catch {
    warn?.('Could not parse grouping state');
    return undefined;
  }
}
