import {
  assignSankeyLayers,
  computeSankeyFlow,
  createSankeyColumns,
  createSankeyNodes,
} from './sankey-layers.js';
import { applySankeyRelaxation } from './sankey-iterate.js';
import { computeSankeyScale, updateSankeyPositions } from './sankey-relax.js';
import { createSankeyRibbons } from './sankey-ribbons.js';

export type WarSankeyDiagramAlign = 'justify' | 'left' | 'right' | 'center';

export interface SankeyLinkInput {
  id: string;
  source: string;
  target: string;
  value: number;
}

export interface SankeyNodeLayout {
  key: string;
  layer: number;
  /** Position along the flow. */
  u: number;
  /** Position across the flow. */
  v: number;
  /** Extent across the flow. */
  size: number;
  value: number;
  incoming: number;
  outgoing: number;
}

export interface SankeyLinkLayout extends SankeyLinkInput {
  /** Centre across the flow at each end. */
  v0: number;
  v1: number;
  width: number;
  back: boolean;
}

export interface SankeyOptions {
  length: number;
  breadth: number;
  nodeWidth: number;
  nodePadding: number;
  align: WarSankeyDiagramAlign;
  iterations: number;
  compare: ((a: string, b: string) => number) | undefined;
  positions: Record<string, number>;
}

export interface SankeyLayout {
  nodes: SankeyNodeLayout[];
  links: SankeyLinkLayout[];
  layers: number;
  scale: number;
}

/** Layered flow layout: columns by depth, heights by value, relaxed to cut crossings. */
export function layoutSankey(
  order: string[],
  links: SankeyLinkInput[],
  o: SankeyOptions,
): SankeyLayout {
  const nodes = createSankeyNodes(order, links);
  const back = backLinks(order, links);
  const forward = new Map<string, SankeyLinkInput[]>();
  for (const l of links)
    forward.set(l.source, [...(forward.get(l.source) ?? []), l]);
  const flow = links.filter((l) => !back.has(l.id));
  const graph = computeSankeyFlow(order, flow);
  const layers = assignSankeyLayers(nodes, graph, order, o.align);
  const columns = createSankeyColumns(nodes, order, layers, o.compare);
  const ky = computeSankeyScale(columns, o);
  updateSankeyPositions(columns, layers, ky, o);
  applySankeyRelaxation({ nodes, columns, forward, flow, back, layers, o });
  for (const n of nodes.values()) {
    const manual = o.positions[n.key];
    if (manual !== undefined)
      n.v = Math.max(0, Math.min(o.breadth - n.size, manual));
  }
  const placed = createSankeyRibbons(nodes, links, back, ky);
  return { nodes: [...nodes.values()], links: placed, layers, scale: ky };
}

/** Pairs of ribbons between the same two columns that cross. */
export function countCrossings(layout: SankeyLayout): number {
  const column = new Map(layout.nodes.map((n) => [n.key, n.layer]));
  const list = layout.links.filter((l) => !l.back).slice(0, 700);
  let crossings = 0;
  for (let i = 0; i < list.length; i++)
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i]!;
      const b = list[j]!;
      if (
        column.get(a.source) !== column.get(b.source) ||
        column.get(a.target) !== column.get(b.target)
      )
        continue;
      if ((a.v0 - b.v0) * (a.v1 - b.v1) < 0) crossings++;
    }
  return crossings;
}

/** Ids of the links that close a loop when the nodes are visited in order. */
export function backLinks(
  order: string[],
  links: SankeyLinkInput[],
): Set<string> {
  const forward = new Map<string, SankeyLinkInput[]>();
  for (const l of links)
    forward.set(l.source, [...(forward.get(l.source) ?? []), l]);
  const state = new Map<string, 1 | 2>();
  const back = new Set<string>();
  const visit = (key: string): void => {
    state.set(key, 1);
    for (const l of forward.get(key) ?? []) {
      if (state.get(l.target) === 1) back.add(l.id);
      else if (!state.has(l.target)) visit(l.target);
    }
    state.set(key, 2);
  };
  for (const key of order) if (!state.has(key)) visit(key);
  return back;
}
