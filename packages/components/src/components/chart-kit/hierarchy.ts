/** Tree model of the treemap and sunburst charts. */
import { field, toNumber } from './chart-element.js';

export interface WarHierarchyNode {
  key: string;
  label: string;
  value: number;
  depth: number;
  parent: string;
  /** Key of the top level branch this node belongs to. */
  branch: string;
  children: WarHierarchyNode[];
  raw: unknown;
}

export interface WarHierarchyFields {
  id: string;
  parent: string;
  label: string;
  value: string;
  children: string;
  groupBy?: string[] | undefined;
  /** `own` keeps a value written on a branch; `sum` adds its children. */
  branchValue: 'sum' | 'own';
}

type Row = Record<string, unknown>;
const name = (v: unknown): string => String(v);

/** Nests flat `id`/`parent` rows, or groups table rows by columns. */
/** Groups flat records hierarchically by a sequence of column keys. */
function groupRecordsByColumns(rows: unknown[], columns: string[], f: WarHierarchyFields): unknown[] {
  const [column, ...rest] = columns;
  if (!column) return rows;
  const groups = new Map<string, unknown[]>();
  for (const row of rows) {
    const key = name(field(row, column) ?? '(none)');
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  return [...groups].map(([label, own]) => ({
    [f.label]: label,
    [f.children]: groupRecordsByColumns(own, rest, f),
  }));
}

export function nestRecords(
  records: unknown[],
  f: WarHierarchyFields,
  warnings: string[],
): unknown[] {
  if (f.groupBy?.length) return groupRecordsByColumns(records, f.groupBy, f);
  if (!records.some((r) => field(r, f.parent) !== undefined)) return records;
  const nodes = new Map<string, Row>();
  for (const record of records) {
    const id = name(field(record, f.id) ?? field(record, f.label));
    if (nodes.has(id)) warnings.push(`${id}: duplicate id`);
    else nodes.set(id, { ...(record as Row), [f.children]: [] });
  }
  const roots: Row[] = [];
  for (const [id, node] of nodes) {
    const parent = field(node, f.parent) as string | null | undefined;
    if (parent === null || parent === undefined || parent === '') {
      roots.push(node);
      continue;
    }
    let up: string | undefined = name(parent);
    const seen = new Set([id]);
    while (up !== undefined && nodes.has(up) && !seen.has(up)) {
      seen.add(up);
      const next = field(nodes.get(up), f.parent) as string | undefined;
      up = next ? name(next) : undefined;
    }
    const owner = nodes.get(name(parent));
    if (up !== undefined && seen.has(up))
      warnings.push(`${id}: cycle in parents`);
    else if (!owner) warnings.push(`${id}: parent ${name(parent)} is missing`);
    else {
      (owner[f.children] as Row[]).push(node);
      continue;
    }
    roots.push(node);
  }
  return roots;
}

/** Resolves a hierarchy node's numeric value from own edits, children sum, and warnings. */
function resolveNodeValue(node: WarHierarchyNode, raw: unknown, f: WarHierarchyFields, edits: ReadonlyMap<string, number>, warnings: string[]): number {
  let own = edits.get(node.key) ?? toNumber(field(raw, f.value));
  const sum = node.children.reduce((acc, c) => acc + c.value, 0);
  if (own !== null && own < 0) {
    warnings.push(`${node.label}: negative value`);
    own = 0;
  }
  if (node.children.length) {
    if (f.branchValue === 'own' && own !== null) {
      if (own < sum) warnings.push(`${node.label}: smaller than the sum of its children`);
      return Math.max(own, sum);
    }
    return sum;
  }
  if (own === null) warnings.push(`${node.label}: no value`);
  return own ?? 0;
}

export function buildTree(
  records: unknown[],
  f: WarHierarchyFields,
  edits: ReadonlyMap<string, number>,
  warnings: string[],
): WarHierarchyNode[] {
  const keys = new Set<string>();
  const walk = (
    list: unknown[],
    depth: number,
    parent: WarHierarchyNode | null,
    seen: Set<unknown>,
  ): WarHierarchyNode[] =>
    list.flatMap((raw, index) => {
      if (seen.has(raw)) {
        warnings.push('A node contains itself');
        return [];
      }
      const label = name(field(raw, f.label) ?? index + 1);
      const id = field(raw, f.id) as string | undefined;
      let key = name(id ?? (parent ? `${parent.key}/${label}` : label));
      if (keys.has(key)) {
        warnings.push(`${key}: duplicate key`);
        key = `${key}#${keys.size}`;
      }
      keys.add(key);
      const node: WarHierarchyNode = {
        key,
        label,
        value: 0,
        depth,
        parent: parent?.key ?? '',
        branch: parent?.branch ?? key,
        children: [],
        raw,
      };
      const inner = field(raw, f.children);
      if (Array.isArray(inner) && inner.length)
        node.children = walk(inner, depth + 1, node, new Set([...seen, raw]));
      node.value = resolveNodeValue(node, raw, f, edits, warnings);
      return [node];
    });
  return walk(records, 1, null, new Set());
}

export const flatten = (nodes: WarHierarchyNode[]): WarHierarchyNode[] =>
  nodes.flatMap((n) => [n, ...flatten(n.children)]);

/** Siblings below `share` percent of their total, merged into one node. */
export function groupSmall(
  nodes: WarHierarchyNode[],
  share: number,
  label: string,
): WarHierarchyNode[] {
  const total = nodes.reduce((s, n) => s + n.value, 0);
  const small = nodes.filter((n) => n.value < (total * share) / 100);
  const keep = nodes
    .filter((n) => !small.includes(n))
    .map((n) => ({ ...n, children: groupSmall(n.children, share, label) }));
  if (small.length < 2) return [...keep, ...small];
  const first = small[0]!;
  return [
    ...keep,
    {
      ...first,
      key: `${first.parent}/${label}`,
      label: `${label} (${small.length})`,
      value: small.reduce((s, n) => s + n.value, 0),
      branch: first.depth === 1 ? `/${label}` : first.branch,
      children: [],
      raw: { grouped: small.map((n) => n.label) },
    },
  ];
}
