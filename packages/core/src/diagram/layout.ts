import type { DiagramConnector, DiagramNode, DiagramPoint } from './model.js';

export type DiagramLayoutType =
  | 'hierarchical'
  | 'tree'
  | 'radial'
  | 'force'
  | 'circular'
  | 'grid'
  | 'orgchart'
  | 'mindmap'
  | 'flowchart';
export type DiagramLayoutOrientation = 'TB' | 'BT' | 'LR' | 'RL';
export type DiagramRankAssignment = 'longestPath' | 'networkSimplex' | 'tightTree';
export type DiagramLayoutAlignment = 'start' | 'center' | 'end';
export type DiagramViewportAfter =
  | 'fitAll'
  | 'keepCurrent'
  | 'keepFocused'
  | 'centerFocused';

export interface DiagramLayoutOptions {
  type?: DiagramLayoutType | (string & {});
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
  /** One spacing for both axes or per axis; wins over `gap` (A06-F03). */
  spacing?: number | { x: number; y: number };
  /** Gap between siblings of a layer; wins over `spacing` on that axis. */
  nodeSpacing?: number;
  /** Gap between layers; wins over `spacing` on that axis. */
  layerSpacing?: number;
  /** Tree and org chart: stack parents' leaf children vertically (A06-F05). */
  compactLeaves?: boolean;
  /** Radial and circular layouts (A06-F06, F07). */
  radius?: number;
  radialStep?: number;
  /** Degrees, 0 is to the right; circular and radial start here. */
  startAngle?: number;
  clockwise?: boolean;
  /** Grid layout column count (A06-F08). */
  columns?: number;
  /** Force layout seed and iteration count (A06-F09). */
  seed?: number;
  iterations?: number;
  /** Root of the mind map; defaults to the first node without a parent (A06-F10). */
  root?: string;
  /** Called to size a node before layout, e.g. from its text (A06-F13). */
  nodeSize?: (node: DiagramNode) => { width: number; height: number };
  /** Widen nodes so their label fits, plus this padding (A06-F13). */
  labelPadding?: number;
  /** Lay out each connected component alone and pack them in rows (A06-F14). */
  packComponents?: boolean;
  /** 0 to 1: how far nodes stay at their current position (A06-F16). */
  stability?: number;
  /** Ids that keep their position, as do nodes with `data.pinned` (A06-F17). */
  pinned?: readonly string[];
  /** Only these nodes move; the result is anchored at their old top-left (A06-F18). */
  only?: readonly string[];
  /** Layout constraints (A06-F21). */
  constraints?: {
    /** Nodes of each list end up on one line along the layer axis. */
    sameRank?: readonly (readonly string[])[];
    /** Nodes of each list share the given coordinate (mean). */
    align?: readonly { ids: readonly string[]; axis: 'x' | 'y' }[];
  };
  /** Edge routing applied to the connectors by the component (A06-F12). */
  edgeRouting?: 'straight' | 'orthogonal' | 'bezier';
  /** Animate nodes to their new position (A06-F15), ms. */
  animate?: boolean | number;
}

export type DiagramLayoutPlugin = (
  nodes: readonly DiagramNode[],
  connectors: readonly DiagramConnector[],
  options: DiagramLayoutOptions,
) => Map<string, DiagramPoint>;

const plugins = new Map<string, DiagramLayoutPlugin>();

/** Registers a named layout usable as `layout.type` (A06-F26). Returns an unregister function. */
export function registerDiagramLayout(name: string, plugin: DiagramLayoutPlugin): () => void {
  if (!name.trim()) throw new Error('Layout name cannot be empty.');
  plugins.set(name, plugin);
  return () => void plugins.delete(name);
}

export function getDiagramLayoutNames(): string[] {
  return [...plugins.keys()];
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

function circular(
  nodes: readonly DiagramNode[],
  radius?: number,
  startAngle = -90,
  clockwise = true,
): Map<string, DiagramPoint> {
  const r = radius ?? Math.max(120, nodes.length * 36);
  const dir = clockwise ? 1 : -1;
  return new Map(
    nodes.map((n, i) => {
      const t = (dir * 2 * Math.PI * i) / Math.max(1, nodes.length) + (startAngle * Math.PI) / 180;
      return [n.id, { x: r + r * Math.cos(t) - n.width / 2, y: r + r * Math.sin(t) - n.height / 2 }];
    }),
  );
}

function grid(nodes: readonly DiagramNode[], gap: { x: number; y: number }, columns?: number): Map<string, DiagramPoint> {
  const cols = Math.max(1, Math.floor(columns ?? Math.ceil(Math.sqrt(nodes.length))));
  const cw = Math.max(0, ...nodes.map((n) => n.width)) + gap.x;
  const ch = Math.max(0, ...nodes.map((n) => n.height)) + gap.y;
  return new Map(nodes.map((n, i) => [n.id, { x: (i % cols) * cw, y: Math.floor(i / cols) * ch }]));
}

function radial(
  nodes: readonly DiagramNode[],
  connectors: readonly DiagramConnector[],
  gap: { x: number; y: number },
  extra: { step?: number; startAngle?: number; clockwise?: boolean } = {},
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
  const step =
    extra.step ?? (Math.max(...nodes.map((n) => Math.max(n.width, n.height)), 0) + Math.max(gap.x, gap.y)) * 1.2;
  const dir = extra.clockwise === false ? -1 : 1;
  const start = ((extra.startAngle ?? 0) * Math.PI) / 180;
  const result = new Map<string, DiagramPoint>();
  rings.forEach((ring, d) => {
    if (!ring) return;
    const r = d * step;
    ring.forEach((n, i) => {
      const t = (dir * 2 * Math.PI * i) / ring.length + start;
      result.set(n.id, { x: r * Math.cos(t) - n.width / 2, y: r * Math.sin(t) - n.height / 2 });
    });
  });
  return result;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function force(
  nodes: readonly DiagramNode[],
  connectors: readonly DiagramConnector[],
  gap: { x: number; y: number },
  seed = 0,
  iterationCount?: number,
): Map<string, DiagramPoint> {
  const start = circular(nodes, Math.max(150, nodes.length * 20));
  // Seed 0 keeps the historical layout; any other seed rotates and jitters the start deterministically.
  const rand = mulberry32(seed);
  if (seed !== 0)
    for (const p of start.values()) {
      p.x += (rand() - 0.5) * 40;
      p.y += (rand() - 0.5) * 40;
    }
  const pos = new Map([...start].map(([k, v]) => [k, { ...v }]));
  const ideal = Math.max(...nodes.map((n) => n.width), 0) + gap.x;
  const links = connectors.filter((c) => pos.has(c.source.nodeId) && pos.has(c.target.nodeId) && c.source.nodeId !== c.target.nodeId);
  const iterations = iterationCount ?? (nodes.length > 300 ? 40 : 150);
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

type Gap = { x: number; y: number };

function resolveGap(o: DiagramLayoutOptions): Gap {
  const base =
    typeof o.spacing === 'number' ? { x: o.spacing, y: o.spacing } : (o.spacing ?? o.gap ?? { x: 60, y: 48 });
  const horizontal = o.orientation === 'LR' || o.orientation === 'RL';
  const gap = { ...base };
  // nodeSpacing runs across a layer, layerSpacing along the flow.
  if (o.nodeSpacing !== undefined) gap[horizontal ? 'y' : 'x'] = o.nodeSpacing;
  if (o.layerSpacing !== undefined) gap[horizontal ? 'x' : 'y'] = o.layerSpacing;
  return gap;
}

/** Parent of each node in a spanning forest (first parent wins) and ordered children lists. */
function spanningForest(nodes: readonly DiagramNode[], connectors: readonly DiagramConnector[]) {
  const edges = acyclicEdges(nodes, connectors);
  const parent = new Map<string, string>();
  const children = new Map<string, string[]>(nodes.map((n) => [n.id, []]));
  for (const [a, b] of edges)
    if (!parent.has(b)) {
      parent.set(b, a);
      children.get(a)!.push(b);
    }
  const roots = nodes.filter((n) => !parent.has(n.id)).map((n) => n.id);
  return { parent, children, roots };
}

function treeLayout(
  nodes: readonly DiagramNode[],
  connectors: readonly DiagramConnector[],
  o: { orientation: DiagramLayoutOrientation; gap: Gap; compactLeaves: boolean; roots?: readonly string[] },
): Map<string, DiagramPoint> {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const { children, roots: found } = spanningForest(nodes, connectors);
  const roots = o.roots ?? found;
  const horizontal = o.orientation === 'LR' || o.orientation === 'RL';
  const across = (n: DiagramNode) => (horizontal ? n.height : n.width);
  const along = (n: DiagramNode) => (horizontal ? n.width : n.height);
  const gapAcross = horizontal ? o.gap.y : o.gap.x;
  const gapAlong = horizontal ? o.gap.x : o.gap.y;
  const pos = new Map<string, { a: number; level: number }>();
  const indent = 24;
  const place = (id: string, left: number, level: number): number => {
    const n = byId.get(id)!;
    const kids = children.get(id)!.filter((k) => byId.has(k));
    if (!kids.length) {
      pos.set(id, { a: left, level });
      return across(n);
    }
    if (o.compactLeaves && kids.every((k) => !children.get(k)!.length)) {
      pos.set(id, { a: left, level });
      let w = across(n);
      kids.forEach((k, i) => {
        pos.set(k, { a: left + indent, level: level + 1 + i });
        w = Math.max(w, indent + across(byId.get(k)!));
      });
      return w;
    }
    let cursor = left;
    const spans: number[] = [];
    for (const k of kids) {
      const w = place(k, cursor, level + 1);
      spans.push(w);
      cursor += w + gapAcross;
    }
    const span = cursor - gapAcross - left;
    const first = pos.get(kids[0]!)!;
    const last = pos.get(kids[kids.length - 1]!)!;
    const centre = (id: string, p: { a: number }) => p.a + across(byId.get(id)!) / 2;
    // Centre the parent over its first and last child; shift the children if it would stick out on the left.
    let parentAt = (centre(kids[0]!, first) + centre(kids[kids.length - 1]!, last)) / 2 - across(n) / 2;
    if (parentAt < left) {
      shiftSubtree(kids, left - parentAt);
      parentAt = left;
    }
    pos.set(id, { a: parentAt, level });
    return Math.max(parentAt + across(n) - left, span);
  };
  const shiftSubtree = (ids: readonly string[], d: number) => {
    for (const id of ids) {
      const p = pos.get(id)!;
      p.a += d;
      shiftSubtree(children.get(id)!.filter((k) => byId.has(k)), d);
    }
  };
  let cursor = 0;
  for (const r of roots) {
    const w = place(r, cursor, 0);
    cursor += w + gapAcross;
  }
  const levels = Math.max(0, ...[...pos.values()].map((p) => p.level)) + 1;
  const thickness = Array.from({ length: levels }, () => 0);
  for (const [id, p] of pos) thickness[p.level] = Math.max(thickness[p.level]!, along(byId.get(id)!));
  const offsets: number[] = [];
  let acc = 0;
  for (const t of thickness) {
    offsets.push(acc);
    acc += t + gapAlong;
  }
  const total = acc - gapAlong;
  const out = new Map<string, DiagramPoint>();
  for (const [id, p] of pos) {
    const n = byId.get(id)!;
    let d = offsets[p.level]! + (thickness[p.level]! - along(n)) / 2;
    if (o.orientation === 'BT' || o.orientation === 'RL') d = total - d - along(n);
    out.set(id, horizontal ? { x: d, y: p.a } : { x: p.a, y: d });
  }
  return out;
}

function mindmap(
  nodes: readonly DiagramNode[],
  connectors: readonly DiagramConnector[],
  gap: Gap,
  rootId?: string,
): Map<string, DiagramPoint> {
  const { children, roots } = spanningForest(nodes, connectors);
  const root = rootId && children.has(rootId) ? rootId : roots[0];
  if (!root) return new Map();
  const collect = (id: string, into: Set<string>) => {
    into.add(id);
    for (const k of children.get(id)!) collect(k, into);
    return into;
  };
  const kids = children.get(root)!;
  const right = new Set<string>([root]);
  const left = new Set<string>([root]);
  kids.forEach((k, i) => collect(k, i % 2 === 0 ? right : left));
  const pick = (set: Set<string>) => nodes.filter((n) => set.has(n.id));
  const run = (set: Set<string>, orientation: DiagramLayoutOrientation) =>
    treeLayout(pick(set), connectors, { orientation, gap, compactLeaves: false, roots: [root] });
  const r = run(right, 'LR');
  const l = run(left, 'RL');
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const rootNode = byId.get(root)!;
  const dx = r.get(root)!.x - l.get(root)!.x;
  const dy = r.get(root)!.y - l.get(root)!.y;
  const out = new Map(r);
  for (const [id, p] of l) if (id !== root) out.set(id, { x: p.x + dx, y: p.y + dy });
  // The right half grows down from the root's row; keep the root in the middle of both halves.
  void rootNode;
  const rest = nodes.filter((n) => !out.has(n.id));
  let y = Math.max(0, ...nodes.filter((n) => out.has(n.id)).map((n) => out.get(n.id)!.y + n.height)) + gap.y;
  for (const n of rest) {
    out.set(n.id, { x: 0, y });
    y += n.height + gap.y;
  }
  return out;
}

/** Orders decision branches: edges labelled yes/true first, no/false last, so a flowchart reads left to right. */
function flowchartOrder(nodes: readonly DiagramNode[], connectors: readonly DiagramConnector[]): DiagramNode[] {
  const weight = (c: DiagramConnector) => {
    const text = (c.labels?.[0]?.text ?? (typeof c.data?.label === 'string' ? c.data.label : '')).trim().toLowerCase();
    return ['yes', 'true', 'si', 'sí', 'ok'].includes(text) ? 0 : ['no', 'false'].includes(text) ? 2 : 1;
  };
  const rank = new Map<string, number>();
  for (const c of connectors) rank.set(c.target.nodeId, Math.min(rank.get(c.target.nodeId) ?? 9, weight(c)));
  return [...nodes].sort((a, b) => (rank.get(a.id) ?? 1) - (rank.get(b.id) ?? 1) || nodes.indexOf(a) - nodes.indexOf(b));
}

function labelWidth(node: DiagramNode): number {
  const text = [...(node.labels ?? []).map((l) => l.text), (typeof node.data?.label === 'string' ? node.data.label : '')].join(' ');
  return text.length * 7.5;
}

function sizeNodes(nodes: readonly DiagramNode[], o: DiagramLayoutOptions): DiagramNode[] {
  if (!o.nodeSize && o.labelPadding === undefined) return [...nodes];
  return nodes.map((n) => {
    const given = o.nodeSize?.(n);
    const width = Math.max(given?.width ?? n.width, o.labelPadding === undefined ? 0 : labelWidth(n) + 2 * o.labelPadding);
    return { ...n, width, height: given?.height ?? n.height };
  });
}

function components(nodes: readonly DiagramNode[], connectors: readonly DiagramConnector[]): DiagramNode[][] {
  const parent = new Map(nodes.map((n) => [n.id, n.id]));
  const find = (x: string): string => {
    while (parent.get(x) !== x) {
      parent.set(x, parent.get(parent.get(x)!)!);
      x = parent.get(x)!;
    }
    return x;
  };
  for (const c of connectors)
    if (parent.has(c.source.nodeId) && parent.has(c.target.nodeId))
      parent.set(find(c.source.nodeId), find(c.target.nodeId));
  const groups = new Map<string, DiagramNode[]>();
  for (const n of nodes) {
    const k = find(n.id);
    groups.set(k, [...(groups.get(k) ?? []), n]);
  }
  return [...groups.values()];
}

function normalize(raw: Map<string, DiagramPoint>): Map<string, DiagramPoint> {
  const xs = [...raw.values()].map((p) => p.x);
  const ys = [...raw.values()].map((p) => p.y);
  const ox = xs.length ? Math.min(...xs) : 0;
  const oy = ys.length ? Math.min(...ys) : 0;
  return new Map([...raw].map(([k, p]) => [k, { x: Math.round(p.x - ox), y: Math.round(p.y - oy) }]));
}

function runBase(
  nodes: readonly DiagramNode[],
  connectors: readonly DiagramConnector[],
  o: DiagramLayoutOptions,
  gap: Gap,
): Map<string, DiagramPoint> {
  const type = o.type ?? 'hierarchical';
  const plugin = plugins.get(type);
  if (plugin) return new Map(plugin(nodes, connectors, o));
  const orientation = o.orientation ?? 'TB';
  switch (type) {
    case 'circular':
      return circular(nodes, o.radius, o.startAngle ?? -90, o.clockwise ?? true);
    case 'grid':
      return grid(nodes, gap, o.columns);
    case 'radial':
      return radial(nodes, connectors, gap, { step: o.radialStep ?? o.radius, startAngle: o.startAngle, clockwise: o.clockwise });
    case 'force':
      return force(nodes, connectors, gap, o.seed ?? 0, o.iterations);
    case 'tree':
      return treeLayout(nodes, connectors, { orientation, gap, compactLeaves: o.compactLeaves ?? false });
    case 'orgchart':
      return treeLayout(nodes, connectors, { orientation, gap, compactLeaves: o.compactLeaves ?? true });
    case 'mindmap':
      return mindmap(nodes, connectors, gap, o.root);
    default:
      return hierarchical(type === 'flowchart' ? flowchartOrder(nodes, connectors) : nodes, connectors, {
        orientation,
        alignment: o.alignment ?? 'center',
        rankAssignment: o.rankAssignment ?? 'longestPath',
        gap,
      });
  }
}

function applyConstraints(
  result: Map<string, DiagramPoint>,
  o: DiagramLayoutOptions,
  nodes: readonly DiagramNode[],
): void {
  const horizontal = o.orientation === 'LR' || o.orientation === 'RL';
  const sizeOf = new Map(nodes.map((n) => [n.id, n]));
  for (const ids of o.constraints?.sameRank ?? []) {
    const known = ids.filter((id) => result.has(id));
    if (known.length < 2) continue;
    const axis = horizontal ? 'x' : 'y';
    // Centre on the mean of the node centres so every node stays in its layer band.
    const centre = (id: string) => result.get(id)![axis] + (horizontal ? sizeOf.get(id)!.width : sizeOf.get(id)!.height) / 2;
    const mean = known.reduce((s, id) => s + centre(id), 0) / known.length;
    for (const id of known) {
      const half = (horizontal ? sizeOf.get(id)!.width : sizeOf.get(id)!.height) / 2;
      result.set(id, { ...result.get(id)!, [axis]: Math.round(mean - half) });
    }
  }
  for (const { ids, axis } of o.constraints?.align ?? []) {
    const known = ids.filter((id) => result.has(id));
    if (known.length < 2) continue;
    const mean = known.reduce((s, id) => s + result.get(id)![axis], 0) / known.length;
    for (const id of known) result.set(id, { ...result.get(id)!, [axis]: Math.round(mean) });
  }
}

/** Computes new node positions (top-left corners) without changing the model. Deterministic. */
export function layoutDiagram(
  allNodes: readonly DiagramNode[],
  allConnectors: readonly DiagramConnector[],
  options: DiagramLayoutOptions = {},
): Map<string, DiagramPoint> {
  const o = { ...options };
  const gap = resolveGap(o);
  const original = new Map(allNodes.map((n) => [n.id, { x: n.x, y: n.y }]));
  const scope = o.only ? new Set(o.only) : undefined;
  const nodes = sizeNodes(scope ? allNodes.filter((n) => scope.has(n.id)) : allNodes, o);
  const ids = new Set(nodes.map((n) => n.id));
  const connectors = allConnectors.filter((c) => ids.has(c.source.nodeId) && ids.has(c.target.nodeId));
  let result: Map<string, DiagramPoint>;
  const type = o.type ?? 'hierarchical';
  if (o.packComponents && nodes.length && type !== 'grid' && type !== 'circular') {
    result = new Map();
    let x = 0;
    let y = 0;
    let rowHeight = 0;
    const parts = components(nodes, connectors)
      .map((part) => {
        const sub = normalize(runBase(part, connectors.filter((c) => part.some((n) => n.id === c.source.nodeId)), o, gap));
        const w = Math.max(...part.map((n) => sub.get(n.id)!.x + n.width));
        const h = Math.max(...part.map((n) => sub.get(n.id)!.y + n.height));
        return { part, sub, w, h };
      })
      .sort((a, b) => b.h - a.h || b.part.length - a.part.length);
    const total = parts.reduce((s, p) => s + p.w + gap.x, 0);
    const maxRow = Math.max(Math.sqrt(total * Math.max(...parts.map((p) => p.h)) * 2), ...parts.map((p) => p.w));
    for (const { part, sub, w, h } of parts) {
      if (x > 0 && x + w > maxRow) {
        x = 0;
        y += rowHeight + gap.y;
        rowHeight = 0;
      }
      for (const n of part) result.set(n.id, { x: sub.get(n.id)!.x + x, y: sub.get(n.id)!.y + y });
      x += w + gap.x;
      rowHeight = Math.max(rowHeight, h);
    }
  } else result = runBase(nodes, connectors, o, gap);
  // Move the result so its top-left is at the origin: stable and independent of the algorithm.
  result = normalize(result);
  applyConstraints(result, o, nodes);
  if (scope && scope.size) {
    const known = [...scope].filter((id) => original.has(id) && result.has(id));
    if (known.length) {
      const ax = Math.min(...known.map((id) => original.get(id)!.x));
      const ay = Math.min(...known.map((id) => original.get(id)!.y));
      for (const [id, p] of result) result.set(id, { x: p.x + ax, y: p.y + ay });
    }
  }
  const stay = Math.min(1, Math.max(0, o.stability ?? 0));
  if (stay > 0)
    for (const [id, p] of result) {
      const old = original.get(id);
      if (old) result.set(id, { x: Math.round(old.x + (p.x - old.x) * (1 - stay)), y: Math.round(old.y + (p.y - old.y) * (1 - stay)) });
    }
  const pinned = new Set(o.pinned ?? []);
  for (const n of allNodes) if (n.data?.pinned === true) pinned.add(n.id);
  for (const id of pinned) if (result.has(id)) result.set(id, original.get(id)!);
  return result;
}
