import { createEdgeOrder } from './edge-order.js';
import type { GanttModel, GanttNode } from './tree.js';
import type { GanttDependency, GanttLinkType } from './types.js';

export interface GanttLink {
  dependency: GanttDependency;
  from: GanttNode;
  to: GanttNode;
  type: GanttLinkType;
  lag: number;
  /** The lag counts calendar days, not working days. */
  elapsed?: true;
}

export interface GanttGraph {
  /** Accepted links by successor id. */
  incoming: Map<string, GanttLink[]>;
  /** Accepted links by predecessor id. */
  outgoing: Map<string, GanttLink[]>;
  links: GanttLink[];
  /** Links left out: unknown task, self link, parent to child, duplicate or circle. */
  rejected: GanttDependency[];
  /** Links drawn as `FS` because their `type` is not one of the four. */
  unknownTypes: GanttDependency[];
  /** Vertices in dependency order: a task is entered (`in`) before it is left (`out`). */
  order: { node: GanttNode; out: boolean }[];
}

const LINK_TYPES: readonly GanttLinkType[] = ['FS', 'SS', 'FF', 'SF'];

/** The link type a value stands for; `undefined` when it is none of the four. */
export function readLinkType(value: unknown): GanttLinkType | undefined {
  if (value === undefined || value === null || value === '') return 'FS';
  if (typeof value === 'number') return LINK_TYPES[value];
  if (typeof value !== 'string') return undefined;
  return LINK_TYPES.find((type) => type === value.toUpperCase());
}

// Vertex ids: 2i enters node i, 2i+1 leaves it. A parent is entered before its
// children and left after them, so links to summaries need no expansion.
type Edges = number[][];

/** The edges the outline itself makes. */
function treeEdges(model: GanttModel, index: Map<GanttNode, number>): Edges {
  const edges: Edges = model.nodes.flatMap(() => [[], []]);
  model.nodes.forEach((node, i) => {
    if (!node.children.length) edges[2 * i]!.push(2 * i + 1);
    for (const child of node.children) {
      const c = index.get(child)!;
      edges[2 * i]!.push(2 * c);
      edges[2 * c + 1]!.push(2 * i + 1);
    }
  });
  return edges;
}

/** Kahn's algorithm; returns fewer vertices than there are when there is a circle. */
function topological(edges: Edges): number[] {
  const pending = new Int32Array(edges.length);
  for (const list of edges) for (const to of list) pending[to]! += 1;
  const order: number[] = [];
  for (let v = 0; v < edges.length; v++) if (!pending[v]) order.push(v);
  for (let i = 0; i < order.length; i++)
    for (const to of edges[order[i]!]!)
      if (--pending[to]! === 0) order.push(to);
  return order;
}

/** The lag of a dependency in whole days, working or elapsed, as scheduled. */
function getLagDays(
  { lag, lagUnit }: GanttDependency,
  weekDays: number,
  isElapsed: boolean,
): number {
  const week = isElapsed ? 7 : weekDays;
  const hour = 1 / (isElapsed ? 24 : 8);
  const days = lagUnit === 'week' ? week : lagUnit === 'hour' ? hour : 1;
  return Math.round((Number(lag) || 0) * days);
}

/** Turns usable dependencies into links, listing the others. */
function readLinks(
  model: GanttModel,
  dependencies: readonly GanttDependency[],
  rejected: GanttDependency[],
  weekDays: number,
  lagMode: GanttDependency['lagMode'],
): GanttLink[] {
  const links: GanttLink[] = [];
  const seen = new Set<string>();
  for (const dependency of dependencies ?? []) {
    const from = model.byId.get(String(dependency.from));
    const to = model.byId.get(String(dependency.to));
    const key = JSON.stringify([from?.id, to?.id]);
    if (!from || !to || from === to || seen.has(key)) {
      rejected.push(dependency);
      continue;
    }
    seen.add(key);
    const type = readLinkType(dependency.type) ?? 'FS';
    const elapsed = (dependency.lagMode ?? lagMode) === 'elapsed';
    const lag = getLagDays(dependency, weekDays, elapsed);
    const link = { dependency, from, to, type, lag };
    links.push(elapsed ? { ...link, elapsed } : link);
  }
  return links;
}

/** Adds links one at a time, leaving out each one that would close a circle. */
function addWithoutCircles(
  model: GanttModel,
  index: Map<GanttNode, number>,
  links: GanttLink[],
  rejected: GanttDependency[],
  all: Edges,
  step?: () => void,
): { edges: Edges; links: GanttLink[] } {
  const sorted = createEdgeOrder(all, step);
  treeEdges(model, index).forEach((list, from) => {
    for (const to of list) sorted.add(from, to);
  });
  const kept = links.filter((link) => {
    const from = 2 * index.get(link.from)! + 1;
    if (sorted.add(from, 2 * index.get(link.to)!)) return true;
    rejected.push(link.dependency);
    return false;
  });
  return { edges: sorted.edges, links: kept };
}

/** Builds the dependency graph. Circular links are rejected, never followed. */
export function buildGanttGraph(
  model: GanttModel,
  dependencies: readonly GanttDependency[],
  /** Counts the work spent on circles, for tests. */
  step?: () => void,
  /** Working days in a week, for a lag in weeks. */
  weekDays = 5,
  /** For the dependencies that give no `lagMode`. */
  lagMode: GanttDependency['lagMode'] = 'working',
): GanttGraph {
  const index = new Map(model.nodes.map((node, i) => [node, i]));
  const vertex = (node: GanttNode) => 2 * index.get(node)!;
  const rejected: GanttDependency[] = [];
  let links = readLinks(model, dependencies, rejected, weekDays, lagMode);
  let edges = treeEdges(model, index);
  for (const link of links) edges[vertex(link.from) + 1]!.push(vertex(link.to));
  let order = topological(edges);
  // Only data with a circle pays for the link-by-link check.
  if (order.length < edges.length) {
    ({ edges, links } = addWithoutCircles(
      model,
      index,
      links,
      rejected,
      edges,
      step,
    ));
    order = topological(edges);
  }
  const incoming = new Map<string, GanttLink[]>();
  const outgoing = new Map<string, GanttLink[]>();
  for (const link of links) {
    (
      incoming.get(link.to.id) ?? incoming.set(link.to.id, []).get(link.to.id)!
    ).push(link);
    (
      outgoing.get(link.from.id) ??
      outgoing.set(link.from.id, []).get(link.from.id)!
    ).push(link);
  }
  return {
    incoming,
    outgoing,
    links,
    rejected,
    unknownTypes: dependencies.filter((item) => !readLinkType(item.type)),
    order: order.map((v) => ({ node: model.nodes[v >> 1]!, out: v % 2 === 1 })),
  };
}
