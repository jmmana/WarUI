import { field } from '../chart-kit/chart-element.js';

/** One person, position or unit of the chart. */
export interface WarOrgChartNode {
  key: string;
  parent: string | undefined;
  raw: unknown;
  children: WarOrgChartNode[];
  /** Level below the root, from 0. */
  depth: number;
  /** Nodes in this subtree, itself included; vacant positions do not count. */
  count: number;
  vacant: boolean;
}

export interface WarOrgChartIssue {
  key: string;
  kind: 'duplicate' | 'missing-parent' | 'cycle' | 'self-parent' | 'invalid';
  message: string;
}

export interface OrgTreeOptions {
  idField: string;
  parentField: string;
  childrenField: string;
  labelField: string;
  vacantField: string;
  keyFn: ((record: unknown, index: number) => string) | undefined;
  virtualRoot: string;
  extra: Map<string, unknown[]>;
}

export interface OrgTree {
  roots: WarOrgChartNode[];
  nodes: Map<string, WarOrgChartNode>;
  issues: WarOrgChartIssue[];
}

/** Builds the forest from flat records with parent ids, nested records, or both. */
/** Inserts a raw record (and any nested children) into the flat node map and order list. */
function addOrgNode(raw: unknown, parent: string | undefined, o: OrgTreeOptions, nodes: Map<string, WarOrgChartNode>, order: WarOrgChartNode[], issues: WarOrgChartIssue[], counter: { n: number }): void {
    const index = counter.n++;
    const id =
      o.keyFn?.(raw, index) ??
      (field(raw, o.idField) as string | number | undefined) ??
      (field(raw, o.labelField) as string | undefined);
    if (id === undefined || id === null || id === '') {
      issues.push({
        key: `#${index}`,
        kind: 'invalid',
        message: `Record ${index + 1} has no id and no name, it is ignored`,
      });
      return;
    }
    const key = String(id);
    if (nodes.has(key)) {
      issues.push({
        key,
        kind: 'duplicate',
        message: `${key}: id used twice, the second one is ignored`,
      });
      return;
    }
    const given = field(raw, o.parentField) as string | number | undefined;
    const node: WarOrgChartNode = {
      key,
      parent:
        parent ??
        (given === undefined || given === null || given === ''
          ? undefined
          : String(given)),
      raw,
      children: [],
      depth: 0,
      count: 1,
      vacant: !!field(raw, o.vacantField),
    };
    nodes.set(key, node);
    order.push(node);
    const nested = field(raw, o.childrenField);
    if (Array.isArray(nested)) for (const child of nested) addOrgNode(child, key, o, nodes, order, issues, counter);
}

/** Connects each node to its parent and records self-parent or missing-parent issues. */
function linkOrgParents(order: WarOrgChartNode[], nodes: Map<string, WarOrgChartNode>, issues: WarOrgChartIssue[]): WarOrgChartNode[] {
  const roots: WarOrgChartNode[] = [];
  for (const node of order) {
    if (node.parent === node.key) {
      issues.push({
        key: node.key,
        kind: 'self-parent',
        message: `${node.key}: reports to itself`,
      });
      node.parent = undefined;
    }
    const parent =
      node.parent === undefined ? undefined : nodes.get(node.parent);
    if (parent) parent.children.push(node);
    else {
      if (node.parent !== undefined)
        issues.push({
          key: node.key,
          kind: 'missing-parent',
          message: `${node.key}: manager "${node.parent}" does not exist`,
        });
      node.parent = undefined;
      roots.push(node);
    }
  }
  return roots;
}

/** Computes subtree depths and headcounts, pruning unreachable cyclic nodes. */
function measureOrgSubtrees(roots: WarOrgChartNode[], order: WarOrgChartNode[], nodes: Map<string, WarOrgChartNode>, issues: WarOrgChartIssue[]): void {
  const walk = (node: WarOrgChartNode, depth: number): void => {
    node.depth = depth;
    node.count = node.vacant ? 0 : 1;
    for (const child of node.children) {
      walk(child, depth + 1);
      node.count += child.count;
    }
  };
  const reached = new Set<string>();
  const mark = (node: WarOrgChartNode): void => {
    reached.add(node.key);
    node.children.forEach(mark);
  };
  for (const root of roots) {
    walk(root, 0);
    mark(root);
  }
  for (const node of order)
    if (!reached.has(node.key)) {
      issues.push({
        key: node.key,
        kind: 'cycle',
        message: `${node.key}: part of a reporting loop, not drawn`,
      });
      nodes.delete(node.key);
    }
}

/** Wraps forest roots under a synthetic `__root__` node when `virtualRoot` is enabled. */
function applyVirtualRoot(o: OrgTreeOptions, roots: WarOrgChartNode[], nodes: Map<string, WarOrgChartNode>, issues: WarOrgChartIssue[]): OrgTree {
  if (o.virtualRoot) {
    const top: WarOrgChartNode = {
      key: '__root__',
      parent: undefined,
      raw: { [o.labelField]: o.virtualRoot, [o.idField]: '__root__' },
      children: roots,
      depth: 0,
      count: 0,
      vacant: false,
    };
    const shift = (node: WarOrgChartNode): void => {
      node.depth += 1;
      node.children.forEach(shift);
    };
    roots.forEach(shift);
    top.count = roots.reduce((n, r) => n + r.count, 0);
    for (const root of roots) root.parent = top.key;
    nodes.set(top.key, top);
    return { roots: [top], nodes, issues };
  }
  return { roots, nodes, issues };
}


export function buildOrgTree(records: unknown[], o: OrgTreeOptions): OrgTree {
  const nodes = new Map<string, WarOrgChartNode>();
  const issues: WarOrgChartIssue[] = [];
  const order: WarOrgChartNode[] = [];
  const counter = { n: 0 };
  for (const record of records) addOrgNode(record, undefined, o, nodes, order, issues, counter);
  for (const [key, list] of o.extra) if (nodes.has(key)) for (const record of list) addOrgNode(record, key, o, nodes, order, issues, counter);
  const roots = linkOrgParents(order, nodes, issues);
  measureOrgSubtrees(roots, order, nodes, issues);
  return applyVirtualRoot(o, roots, nodes, issues);
}

/** Keys from a node up to its root. */
export function chainOf(tree: OrgTree, key: string): string[] {
  const chain: string[] = [];
  for (
    let node = tree.nodes.get(key);
    node;
    node = node.parent === undefined ? undefined : tree.nodes.get(node.parent)
  )
    chain.push(node.key);
  return chain;
}

/** Shortest path through the common manager of two nodes. */
export function pathBetween(tree: OrgTree, a: string, b: string): string[] {
  const up = chainOf(tree, a);
  const down = chainOf(tree, b);
  const common = up.find((key) => down.includes(key));
  if (common === undefined) return [];
  return [
    ...up.slice(0, up.indexOf(common) + 1),
    ...down.slice(0, down.indexOf(common)).reverse(),
  ];
}
