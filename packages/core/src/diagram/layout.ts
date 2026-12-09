import type { DiagramConnector, DiagramNode, DiagramPoint } from './model.js';

export type DiagramLayoutType =
  | 'hierarchical'
  | 'tree'
  | 'radial'
  | 'force'
  | 'circular'
  | 'grid';
export type DiagramLayoutOrientation = 'TB' | 'BT' | 'LR' | 'RL';
export type DiagramRankAssignment = 'longestPath' | 'networkSimplex' | 'tightTree';
export type DiagramLayoutAlignment = 'start' | 'center' | 'end';
export type DiagramViewportAfter =
  | 'fitAll'
  | 'keepCurrent'
  | 'keepFocused'
  | 'centerFocused';

export interface DiagramLayoutOptions {
  type?: DiagramLayoutType;
  orientation?: DiagramLayoutOrientation;
  /** `networkSimplex` and `tightTree` currently rank like `longestPath`, then pull sources next to their targets. */
  rankAssignment?: DiagramRankAssignment;
  alignment?: DiagramLayoutAlignment;
  /** Gap between nodes of one layer and between layers. */
  gap?: { x: number; y: number };
  /** Run the layout whenever the data is replaced. */
  autoRun?: boolean;
  viewportAfter?: DiagramViewportAfter;
  fitPadding?: number;
  maxZoomOnFit?: number;
}

/** Splits the graph into components; cycles are broken by ignoring back edges found by DFS. */
function acyclicEdges(
  nodes: readonly DiagramNode[],
  connectors: readonly DiagramConnector[],
): Array<[string, string]> {
  const ids = new Set(nodes.map((n) => n.id));
  const out = new Map<string, string[]>();
  for (const n of nodes) out.set(n.id, []);
  for (const c of connectors) {
    const a = c.source.nodeId;
    const b = c.target.nodeId;
    if (a !== b && ids.has(a) && ids.has(b)) out.get(a)!.push(b);
  }
  const state = new Map<string, 0 | 1 | 2>();
  const kept: Array<[string, string]> = [];
  for (const root of nodes) {
    if (state.get(root.id)) continue;
    const stack: Array<{ id: string; i: number }> = [{ id: root.id, i: 0 }];
    state.set(root.id, 1);
    while (stack.length) {
      const top = stack[stack.length - 1]!;
      const next = out.get(top.id)![top.i++];
      if (next === undefined) {
        state.set(top.id, 2);
        stack.pop();
      } else if (state.get(next) === 1) {
        continue; // back edge: drop
      } else {
        kept.push([top.id, next]);
        if (!state.get(next)) {
          state.set(next, 1);
          stack.push({ id: next, i: 0 });
        }
      }
    }
  }
  return kept;
}

function hierarchical(
  nodes: readonly DiagramNode[],
  connectors: readonly DiagramConnector[],
  o: Required<Pick<DiagramLayoutOptions, 'orientation' | 'alignment' | 'rankAssignment'>> & { gap: { x: number; y: number } },
): Map<string, DiagramPoint> {
  const edges = acyclicEdges(nodes, connectors);
  const preds = new Map<string, string[]>();
  const succs = new Map<string, string[]>();
  for (const n of nodes) {
    preds.set(n.id, []);
    succs.set(n.id, []);
  }
  for (const [a, b] of edges) {
    succs.get(a)!.push(b);
    preds.get(b)!.push(a);
  }
  // Longest-path ranks via Kahn order.
  const rank = new Map<string, number>();
  const indeg = new Map(nodes.map((n) => [n.id, preds.get(n.id)!.length]));
  const queue = nodes.filter((n) => indeg.get(n.id) === 0).map((n) => n.id);
  for (const id of queue) rank.set(id, 0);
  for (let q = 0; q < queue.length; q += 1) {
    const id = queue[q]!;
    for (const s of succs.get(id)!) {
      rank.set(s, Math.max(rank.get(s) ?? 0, rank.get(id)! + 1));
      indeg.set(s, indeg.get(s)! - 1);
      if (indeg.get(s) === 0) queue.push(s);
    }
  }
  if (o.rankAssignment !== 'longestPath') {
    // Pull a node with only successors as close to them as possible.
    for (let i = queue.length - 1; i >= 0; i -= 1) {
      const id = queue[i]!;
      if (preds.get(id)!.length === 0 && succs.get(id)!.length)
        rank.set(id, Math.min(...succs.get(id)!.map((s) => rank.get(s)!)) - 1);
    }
    const min = Math.min(...rank.values());
    for (const [k, v] of rank) rank.set(k, v - min);
  }
  const layers: DiagramNode[][] = [];
  for (const n of nodes) {
    const r = rank.get(n.id) ?? 0;
    (layers[r] ??= []).push(n);
  }
  // Barycentre ordering sweeps to reduce crossings.
  const order = new Map<string, number>();
  layers.forEach((l) => l?.forEach((n, i) => order.set(n.id, i)));
  const sweep = (down: boolean) => {
    const seq = down ? layers.keys() : [...layers.keys()].reverse();
    for (const r of seq) {
      const layer = layers[r];
      if (!layer) continue;
      const bary = new Map<string, number>();
      for (const n of layer) {
        const nb = (down ? preds : succs).get(n.id)!;
        bary.set(n.id, nb.length ? nb.reduce((s, m) => s + order.get(m)!, 0) / nb.length : order.get(n.id)!);
      }
      layer.sort((a, b) => bary.get(a.id)! - bary.get(b.id)! || order.get(a.id)! - order.get(b.id)!);
      layer.forEach((n, i) => order.set(n.id, i));
    }
  };
  for (let i = 0; i < 4; i += 1) {
    sweep(true);
    sweep(false);
  }
  const horizontal = o.orientation === 'LR' || o.orientation === 'RL';
  const size = (n: DiagramNode) => (horizontal ? n.height : n.width);
  const depth = (n: DiagramNode) => (horizontal ? n.width : n.height);
  const gapAcross = horizontal ? o.gap.y : o.gap.x;
  const gapAlong = horizontal ? o.gap.x : o.gap.y;
  const extents = layers.map((l) =>
    (l ?? []).reduce((s, n) => s + size(n), 0) + Math.max(0, (l?.length ?? 1) - 1) * gapAcross,
  );
  const widest = Math.max(0, ...extents);
  const result = new Map<string, DiagramPoint>();
  let along = 0;
  layers.forEach((layer, r) => {
    if (!layer) return;
    let across =
      o.alignment === 'start' ? 0 : o.alignment === 'end' ? widest - extents[r]! : (widest - extents[r]!) / 2;
    const thickness = Math.max(...layer.map(depth));
    for (const n of layer) {
      const a = across;
      const b = along + (thickness - depth(n)) / 2;
      result.set(n.id, horizontal ? { x: b, y: a } : { x: a, y: b });
      across += size(n) + gapAcross;
    }
    along += thickness + gapAlong;
  });
  const total = along - gapAlong;
  if (o.orientation === 'BT' || o.orientation === 'RL') {
    for (const n of nodes) {
      const p = result.get(n.id)!;
      result.set(n.id, horizontal ? { x: total - p.x - n.width, y: p.y } : { x: p.x, y: total - p.y - n.height });
    }
  }
  return result;
}

function circular(nodes: readonly DiagramNode[], radius?: number): Map<string, DiagramPoint> {
  const r = radius ?? Math.max(120, nodes.length * 36);
  return new Map(
    nodes.map((n, i) => {
      const t = (2 * Math.PI * i) / Math.max(1, nodes.length) - Math.PI / 2;
      return [n.id, { x: r + r * Math.cos(t) - n.width / 2, y: r + r * Math.sin(t) - n.height / 2 }];
    }),
  );
}

function grid(nodes: readonly DiagramNode[], gap: { x: number; y: number }): Map<string, DiagramPoint> {
  const cols = Math.max(1, Math.ceil(Math.sqrt(nodes.length)));
  const cw = Math.max(0, ...nodes.map((n) => n.width)) + gap.x;
  const ch = Math.max(0, ...nodes.map((n) => n.height)) + gap.y;
  return new Map(nodes.map((n, i) => [n.id, { x: (i % cols) * cw, y: Math.floor(i / cols) * ch }]));
}

function radial(
  nodes: readonly DiagramNode[],
  connectors: readonly DiagramConnector[],
  gap: { x: number; y: number },
): Map<string, DiagramPoint> {
  const edges = acyclicEdges(nodes, connectors);
  const has = new Set(edges.map(([, b]) => b));
  const roots = nodes.filter((n) => !has.has(n.id));
  const depth = new Map<string, number>();
  const adj = new Map<string, string[]>(nodes.map((n) => [n.id, []]));
  for (const [a, b] of edges) adj.get(a)!.push(b);
  const queue = (roots.length ? roots : nodes.slice(0, 1)).map((n) => n.id);
  queue.forEach((id) => depth.set(id, 0));
  for (let q = 0; q < queue.length; q += 1)
    for (const s of adj.get(queue[q]!)!)
      if (!depth.has(s)) {
        depth.set(s, depth.get(queue[q]!)! + 1);
        queue.push(s);
      }
  const rings: DiagramNode[][] = [];
  for (const n of nodes) (rings[depth.get(n.id) ?? 0] ??= []).push(n);
  const step = Math.max(...nodes.map((n) => Math.max(n.width, n.height)), 0) + Math.max(gap.x, gap.y);
  const result = new Map<string, DiagramPoint>();
  rings.forEach((ring, d) => {
    if (!ring) return;
    const r = d * step * 1.2;
    ring.forEach((n, i) => {
      const t = (2 * Math.PI * i) / ring.length;
      result.set(n.id, { x: r * Math.cos(t) - n.width / 2, y: r * Math.sin(t) - n.height / 2 });
    });
  });
  return result;
}

function force(
  nodes: readonly DiagramNode[],
  connectors: readonly DiagramConnector[],
  gap: { x: number; y: number },
): Map<string, DiagramPoint> {
  const start = circular(nodes, Math.max(150, nodes.length * 20));
  const pos = new Map([...start].map(([k, v]) => [k, { ...v }]));
  const ideal = Math.max(...nodes.map((n) => n.width), 0) + gap.x;
  const links = connectors.filter((c) => pos.has(c.source.nodeId) && pos.has(c.target.nodeId) && c.source.nodeId !== c.target.nodeId);
  const iterations = nodes.length > 300 ? 40 : 150;
  for (let it = 0; it < iterations; it += 1) {
    const cool = 1 - it / iterations;
    const disp = new Map(nodes.map((n) => [n.id, { x: 0, y: 0 }]));
    for (let i = 0; i < nodes.length; i += 1)
      for (let j = i + 1; j < nodes.length; j += 1) {
        const a = pos.get(nodes[i]!.id)!;
        const b = pos.get(nodes[j]!.id)!;
        let dx = a.x - b.x;
        let dy = a.y - b.y;
        let d = Math.hypot(dx, dy);
        if (d < 0.01) {
          dx = 1 + ((i * 7) % 5);
          dy = 1 + ((j * 3) % 5);
          d = Math.hypot(dx, dy);
        }
        const f = (ideal * ideal) / d;
        disp.get(nodes[i]!.id)!.x += (dx / d) * f;
        disp.get(nodes[i]!.id)!.y += (dy / d) * f;
        disp.get(nodes[j]!.id)!.x -= (dx / d) * f;
        disp.get(nodes[j]!.id)!.y -= (dy / d) * f;
      }
    for (const c of links) {
      const a = pos.get(c.source.nodeId)!;
      const b = pos.get(c.target.nodeId)!;
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const d = Math.max(0.01, Math.hypot(dx, dy));
      const f = (d * d) / ideal;
      const da = disp.get(c.source.nodeId)!;
      const db = disp.get(c.target.nodeId)!;
      da.x -= (dx / d) * f;
      da.y -= (dy / d) * f;
      db.x += (dx / d) * f;
      db.y += (dy / d) * f;
    }
    for (const n of nodes) {
      const d = disp.get(n.id)!;
      const len = Math.max(0.01, Math.hypot(d.x, d.y));
      const cap = ideal * cool;
      const p = pos.get(n.id)!;
      p.x += (d.x / len) * Math.min(len, cap);
      p.y += (d.y / len) * Math.min(len, cap);
    }
  }
  return pos;
}

/** Computes new node positions (top-left corners) without changing the model. Deterministic. */
export function layoutDiagram(
  nodes: readonly DiagramNode[],
  connectors: readonly DiagramConnector[],
  options: DiagramLayoutOptions = {},
): Map<string, DiagramPoint> {
  const gap = options.gap ?? { x: 60, y: 48 };
  const type = options.type ?? 'hierarchical';
  const raw =
    type === 'circular'
      ? circular(nodes)
      : type === 'grid'
        ? grid(nodes, gap)
        : type === 'radial'
          ? radial(nodes, connectors, gap)
          : type === 'force'
            ? force(nodes, connectors, gap)
            : hierarchical(nodes, connectors, {
                orientation: options.orientation ?? (type === 'tree' ? 'TB' : 'TB'),
                alignment: options.alignment ?? 'center',
                rankAssignment: options.rankAssignment ?? 'longestPath',
                gap,
              });
  // Move the result so its top-left is at the origin: stable and independent of the algorithm.
  const xs = [...raw.values()].map((p) => p.x);
  const ys = [...raw.values()].map((p) => p.y);
  const ox = Math.min(0, ...xs) < 0 || xs.length ? Math.min(...xs, Infinity) : 0;
  const oy = ys.length ? Math.min(...ys) : 0;
  return new Map([...raw].map(([k, p]) => [k, { x: Math.round(p.x - (Number.isFinite(ox) ? ox : 0)), y: Math.round(p.y - oy) }]));
}
