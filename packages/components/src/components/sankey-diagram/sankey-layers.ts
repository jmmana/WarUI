import type {
  SankeyLinkInput,
  SankeyNodeLayout,
  WarSankeyDiagramAlign,
} from './sankey-layout.js';

/** Adjacency and depth tables of the forward flow of a sankey diagram. */
export interface SankeyFlow {
  outs: Map<string, string[]>;
  ins: Map<string, string[]>;
  depth: Map<string, number>;
  height: Map<string, number>;
}

/** Creates one layout node per key with its incoming, outgoing and total value. */
export function createSankeyNodes(
  order: string[],
  links: SankeyLinkInput[],
): Map<string, SankeyNodeLayout> {
  const nodes = new Map<string, SankeyNodeLayout>(
    order.map((key) => [
      key,
      {
        key,
        layer: 0,
        u: 0,
        v: 0,
        size: 0,
        value: 0,
        incoming: 0,
        outgoing: 0,
      },
    ]),
  );
  for (const l of links) {
    nodes.get(l.source)!.outgoing += l.value;
    nodes.get(l.target)!.incoming += l.value;
  }
  for (const n of nodes.values()) n.value = Math.max(n.incoming, n.outgoing);
  return nodes;
}

/** Computes the neighbours, depth and height of every node of the forward flow. */
export function computeSankeyFlow(
  order: string[],
  flow: SankeyLinkInput[],
): SankeyFlow {
  const outs = new Map<string, string[]>();
  const ins = new Map<string, string[]>();
  for (const l of flow) {
    outs.set(l.source, [...(outs.get(l.source) ?? []), l.target]);
    ins.set(l.target, [...(ins.get(l.target) ?? []), l.source]);
  }
  const depth = new Map<string, number>();
  const height = new Map<string, number>();
  const down = (key: string): number => {
    if (!depth.has(key))
      depth.set(key, Math.max(-1, ...(ins.get(key) ?? []).map(down)) + 1);
    return depth.get(key)!;
  };
  const up = (key: string): number => {
    if (!height.has(key))
      height.set(key, Math.max(-1, ...(outs.get(key) ?? []).map(up)) + 1);
    return height.get(key)!;
  };
  for (const key of order) {
    down(key);
    up(key);
  }
  return { outs, ins, depth, height };
}

/** Assigns the layer of every node by alignment and returns the layer count. */
export function assignSankeyLayers(
  nodes: Map<string, SankeyNodeLayout>,
  graph: SankeyFlow,
  order: string[],
  align: WarSankeyDiagramAlign,
): number {
  const { outs, ins, depth, height } = graph;
  const layers = Math.max(0, ...order.map((k) => depth.get(k)!)) + 1;
  for (const n of nodes.values()) {
    const d = depth.get(n.key)!;
    const h = height.get(n.key)!;
    n.layer =
      align === 'left'
        ? d
        : align === 'right'
          ? layers - 1 - h
          : align === 'center'
            ? (ins.get(n.key)?.length ?? 0)
              ? d
              : outs.get(n.key)?.length
                ? Math.min(...outs.get(n.key)!.map((t) => depth.get(t)!)) - 1
                : 0
            : (outs.get(n.key)?.length ?? 0)
              ? d
              : layers - 1;
  }
  return layers;
}

/** Creates the columns of nodes by layer, sorted when a comparer is given. */
export function createSankeyColumns(
  nodes: Map<string, SankeyNodeLayout>,
  order: string[],
  layers: number,
  compare: ((a: string, b: string) => number) | undefined,
): SankeyNodeLayout[][] {
  const columns: SankeyNodeLayout[][] = Array.from(
    { length: layers },
    () => [],
  );
  for (const key of order)
    columns[nodes.get(key)!.layer]!.push(nodes.get(key)!);
  if (compare)
    for (const column of columns)
      column.sort((a, b) => compare(a.key, b.key));
  return columns;
}
