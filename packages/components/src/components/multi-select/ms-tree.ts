/** Group and tree selection logic for WarMultiSelect (pure). */

export interface MultiSelectNode {
  id: unknown;
  label?: string;
  disabled?: boolean;
  children?: readonly MultiSelectNode[];
}

export type MultiSelectTriState = 'all' | 'some' | 'none';
export type MultiSelectTreeStrategy = 'leaves' | 'top' | 'all';

/** Tri-state of a set of values against the selection. */
export function multiSelectTriState(
  members: readonly unknown[],
  selected: readonly unknown[],
): MultiSelectTriState {
  if (members.length === 0) return 'none';
  const n = members.filter((m) => selected.includes(m)).length;
  return n === 0 ? 'none' : n === members.length ? 'all' : 'some';
}

/** Leaf ids under a node (the node itself when it has no children). */
export function multiSelectLeaves(node: MultiSelectNode): readonly unknown[] {
  if (!node.children || node.children.length === 0) return [node.id];
  return node.children.flatMap((c) => multiSelectLeaves(c));
}

function enabledLeaves(node: MultiSelectNode): unknown[] {
  if (node.disabled) return [];
  if (!node.children || node.children.length === 0) return [node.id];
  return node.children.flatMap((c) => enabledLeaves(c));
}

function allLeaves(nodes: readonly MultiSelectNode[]): unknown[] {
  return nodes.flatMap((n) => [...multiSelectLeaves(n)]);
}

/** Toggles a node. With cascade, all enabled descendant leaves follow; disabled leaves keep their state. Selection holds leaves only. */
export function multiSelectToggleNode(
  tree: readonly MultiSelectNode[],
  id: unknown,
  selected: readonly unknown[],
  cascade = true,
): readonly unknown[] {
  const node = multiSelectFindNode(tree, id);
  if (!node || node.disabled) return selected;
  const targets = cascade ? enabledLeaves(node) : [id];
  if (targets.length === 0) return selected;
  const on = targets.every((t) => selected.includes(t));
  return on
    ? selected.filter((s) => !targets.includes(s))
    : [...selected, ...targets.filter((t) => !selected.includes(t))];
}

export function multiSelectFindNode(
  tree: readonly MultiSelectNode[],
  id: unknown,
): MultiSelectNode | undefined {
  for (const n of tree) {
    if (Object.is(n.id, id)) return n;
    const hit = n.children ? multiSelectFindNode(n.children, id) : undefined;
    if (hit) return hit;
  }
  return undefined;
}

/** Tri-state of a node from its leaves. */
export function multiSelectNodeState(
  node: MultiSelectNode,
  selected: readonly unknown[],
): MultiSelectTriState {
  return multiSelectTriState(multiSelectLeaves(node), selected);
}

/** Output values for a leaf selection: leaves, highest fully selected ancestors, or every checked node. */
export function multiSelectTreeOutput(
  tree: readonly MultiSelectNode[],
  selected: readonly unknown[],
  strategy: MultiSelectTreeStrategy = 'leaves',
): readonly unknown[] {
  if (strategy === 'leaves')
    return allLeaves(tree).filter((l) => selected.includes(l));
  const out: unknown[] = [];
  const walk = (n: MultiSelectNode, parentFull: boolean): void => {
    const full = multiSelectNodeState(n, selected) === 'all';
    const isLeaf = !n.children || n.children.length === 0;
    if (full && (strategy === 'all' || !parentFull)) out.push(n.id);
    if (!isLeaf) for (const c of n.children ?? []) walk(c, full || parentFull);
  };
  for (const n of tree) walk(n, false);
  return out;
}

/** Applies per-group caps; returns `previous` when the proposal breaks one. */
export function multiSelectEnforceGroupLimits<T>(
  previous: readonly T[],
  next: readonly T[],
  groupOf: (v: T) => string | null | undefined,
  limits: Readonly<Record<string, number>>,
): readonly T[] {
  const counts = new Map<string, number>();
  for (const v of next) {
    const g = groupOf(v);
    if (g != null) counts.set(g, (counts.get(g) ?? 0) + 1);
  }
  for (const [g, n] of counts) {
    const cap = limits[g];
    if (cap !== undefined && n > cap) return previous;
  }
  return next;
}

/** One summary entry per fully selected group (size > 1), the rest stay individual. */
export function multiSelectGroupSummary<T>(
  selected: readonly T[],
  groups: ReadonlyMap<string, readonly T[]>,
): {
  summaries: readonly { group: string; count: number }[];
  singles: readonly T[];
} {
  const covered = new Set<T>();
  const summaries: { group: string; count: number }[] = [];
  for (const [group, members] of groups) {
    if (members.length > 1 && members.every((m) => selected.includes(m))) {
      summaries.push({ group, count: members.length });
      for (const m of members) covered.add(m);
    }
  }
  return { summaries, singles: selected.filter((s) => !covered.has(s)) };
}

export type MultiSelectGroupOrder =
  'source' | 'alpha' | readonly string[] | ((a: string, b: string) => number);

/** Orders group keys by source order, alphabet, explicit list or comparator. */
export function multiSelectOrderGroups(
  keys: readonly string[],
  order: MultiSelectGroupOrder = 'source',
): readonly string[] {
  if (order === 'source') return keys;
  if (order === 'alpha') return [...keys].sort((a, b) => a.localeCompare(b));
  if (typeof order === 'function') return [...keys].sort(order);
  const list = order;
  const rank = (k: string): number => {
    const i = list.indexOf(k);
    return i < 0 ? Infinity : i;
  };
  return [...keys]
    .map((k, i) => ({ k, i }))
    .sort((a, b) => rank(a.k) - rank(b.k) || a.i - b.i)
    .map((e) => e.k);
}
