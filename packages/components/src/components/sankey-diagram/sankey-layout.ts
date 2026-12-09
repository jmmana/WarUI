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

  const back = backLinks(order, links);
  const forward = new Map<string, SankeyLinkInput[]>();
  for (const l of links)
    forward.set(l.source, [...(forward.get(l.source) ?? []), l]);
  const flow = links.filter((l) => !back.has(l.id));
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
  const layers = Math.max(0, ...order.map((k) => depth.get(k)!)) + 1;
  for (const n of nodes.values()) {
    const d = depth.get(n.key)!;
    const h = height.get(n.key)!;
    n.layer =
      o.align === 'left'
        ? d
        : o.align === 'right'
          ? layers - 1 - h
          : o.align === 'center'
            ? (ins.get(n.key)?.length ?? 0)
              ? d
              : outs.get(n.key)?.length
                ? Math.min(...outs.get(n.key)!.map((t) => depth.get(t)!)) - 1
                : 0
            : (outs.get(n.key)?.length ?? 0)
              ? d
              : layers - 1;
  }
  const columns: SankeyNodeLayout[][] = Array.from(
    { length: layers },
    () => [],
  );
  for (const key of order)
    columns[nodes.get(key)!.layer]!.push(nodes.get(key)!);
  if (o.compare)
    for (const column of columns)
      column.sort((a, b) => o.compare!(a.key, b.key));
  const gap = layers > 1 ? (o.length - o.nodeWidth) / (layers - 1) : 0;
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
  const ky = Number.isFinite(scale) ? Math.max(0, scale) : 0;
  for (const column of columns) {
    let v = 0;
    for (const n of column) {
      n.u = n.layer * gap;
      n.size = n.value * ky;
      n.v = v;
      v += n.size + o.nodePadding;
    }
  }
  const settle = (column: SankeyNodeLayout[]) => {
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
  };
  const centre = (n: SankeyNodeLayout) => n.v + n.size / 2;
  const pull = (
    n: SankeyNodeLayout,
    rel: SankeyLinkInput[],
    side: 'source' | 'target',
    alpha: number,
  ) => {
    let sum = 0;
    let weight = 0;
    for (const l of rel) {
      const other = nodes.get(side === 'source' ? l.source : l.target)!;
      sum += centre(other) * l.value;
      weight += l.value;
    }
    if (weight) n.v += (sum / weight - centre(n)) * alpha;
  };
  const byTarget = new Map<string, SankeyLinkInput[]>();
  for (const l of flow)
    byTarget.set(l.target, [...(byTarget.get(l.target) ?? []), l]);
  for (const column of columns) settle(column);
  for (let i = 0; i < o.iterations; i++) {
    const alpha = 0.99 ** i;
    for (let c = layers - 2; c >= 0; c--) {
      for (const n of columns[c]!)
        pull(
          n,
          forward.get(n.key)?.filter((l) => !back.has(l.id)) ?? [],
          'target',
          alpha,
        );
      settle(columns[c]!);
    }
    for (let c = 1; c < layers; c++) {
      for (const n of columns[c]!)
        pull(n, byTarget.get(n.key) ?? [], 'source', alpha);
      settle(columns[c]!);
    }
  }
  for (const n of nodes.values()) {
    const manual = o.positions[n.key];
    if (manual !== undefined)
      n.v = Math.max(0, Math.min(o.breadth - n.size, manual));
  }
  // Ribbons leave and enter each node in the order of the node at the other end.
  const placed: SankeyLinkLayout[] = links.map((l) => ({
    ...l,
    v0: 0,
    v1: 0,
    width: l.value * ky,
    back: back.has(l.id),
  }));
  const cursorOut = new Map<string, number>();
  const cursorIn = new Map<string, number>();
  const by = (key: string, side: 'source' | 'target') =>
    placed
      .filter((l) => l[side] === key && !l.back)
      .sort(
        (a, b) =>
          centre(nodes.get(side === 'source' ? a.target : a.source)!) -
          centre(nodes.get(side === 'source' ? b.target : b.source)!),
      );
  for (const n of nodes.values()) {
    let at = n.v;
    for (const l of by(n.key, 'source')) {
      l.v0 = at + l.width / 2;
      at += l.width;
    }
    cursorOut.set(n.key, at);
    at = n.v;
    for (const l of by(n.key, 'target')) {
      l.v1 = at + l.width / 2;
      at += l.width;
    }
    cursorIn.set(n.key, at);
  }
  for (const l of placed.filter((p) => p.back)) {
    l.v0 = (cursorOut.get(l.source) ?? 0) + l.width / 2;
    cursorOut.set(l.source, cursorOut.get(l.source)! + l.width);
    l.v1 = (cursorIn.get(l.target) ?? 0) + l.width / 2;
    cursorIn.set(l.target, cursorIn.get(l.target)! + l.width);
  }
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
