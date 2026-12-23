import type {
  SankeyLinkInput,
  SankeyNodeLayout,
  SankeyOptions,
} from './sankey-layout.js';

/** Returns the centre of a node across the flow. */
export function getNodeCentre(n: SankeyNodeLayout): number {
  return n.v + n.size / 2;
}

/** Computes the value-to-size scale that fits every column in the breadth. */
export function computeSankeyScale(
  columns: SankeyNodeLayout[][],
  o: SankeyOptions,
): number {
  const scale = Math.min(
    ...columns
      .filter((c) => c.length)
      .map(
        (c) =>
          (o.breadth - (c.length - 1) * o.nodePadding) /
          (c.reduce((s, n) => s + n.value, 0) || 1),
      ),
    Infinity,
  );
  return Number.isFinite(scale) ? Math.max(0, scale) : 0;
}

/** Sets the first position and size of every node, stacked in its column. */
export function updateSankeyPositions(
  columns: SankeyNodeLayout[][],
  layers: number,
  ky: number,
  o: SankeyOptions,
): void {
  const gap = layers > 1 ? (o.length - o.nodeWidth) / (layers - 1) : 0;
  for (const column of columns) {
    let v = 0;
    for (const n of column) {
      n.u = n.layer * gap;
      n.size = n.value * ky;
      n.v = v;
      v += n.size + o.nodePadding;
    }
  }
}

/** Resolves overlaps inside one column and keeps it within the breadth. */
export function updateColumnSpacing(
  column: SankeyNodeLayout[],
  o: SankeyOptions,
): void {
  column.sort((a, b) => a.v - b.v);
  let at = 0;
  for (const n of column) {
    n.v = Math.max(n.v, at);
    at = n.v + n.size + o.nodePadding;
  }
  let limit = o.breadth;
  for (const n of [...column].reverse()) {
    n.v = Math.min(n.v, limit - n.size);
    limit = n.v - o.nodePadding;
  }
  let floor = 0;
  for (const n of column) {
    n.v = Math.max(n.v, floor);
    floor = n.v + n.size + o.nodePadding;
  }
}

/** Moves a node towards the weighted centre of the nodes it links to. */
export function applyLinkPull(
  nodes: Map<string, SankeyNodeLayout>,
  n: SankeyNodeLayout,
  rel: SankeyLinkInput[],
  side: 'source' | 'target',
  alpha: number,
): void {
  let sum = 0;
  let weight = 0;
  for (const l of rel) {
    const other = nodes.get(side === 'source' ? l.source : l.target)!;
    sum += getNodeCentre(other) * l.value;
    weight += l.value;
  }
  if (weight) n.v += (sum / weight - getNodeCentre(n)) * alpha;
}
