/** Grid, snapping, guides, rulers and alignment: pure helpers (DIAG-A10). */
export interface DiagramRectLike {
  id?: string;
  x: number;
  y: number;
  width: number;
  height: number;
}
type R = DiagramRectLike;

/** F01-F04 grid lines/dots for a viewport; levels adapt to zoom so the grid never becomes a solid mass. */
export function diagramGridLines(
  view: { x: number; y: number; width: number; height: number },
  opts: {
    spacing?: number;
    major?: number;
    zoom?: number;
    minPx?: number;
  } = {},
) {
  const spacing = opts.spacing ?? 20;
  const zoom = opts.zoom ?? 1;
  const major = opts.major ?? 5;
  const minPx = opts.minPx ?? 8;
  let step = spacing;
  while (step * zoom < minPx) step *= major || 2;
  const lines = (from: number, len: number) => {
    const out: { at: number; major: boolean }[] = [];
    for (let v = Math.ceil(from / step) * step; v <= from + len; v += step)
      out.push({
        at: v,
        major: major > 0 && Math.round(v / step) % major === 0,
      });
    return out;
  };
  const vertical = lines(view.x, view.width);
  const horizontal = lines(view.y, view.height);
  const dots = vertical.flatMap((v) =>
    horizontal.map((h) => ({ x: v.at, y: h.at })),
  );
  return { step, showMajorOnly: step !== spacing, vertical, horizontal, dots };
}

/** F05 snap a dragged node to the grid by its top-left or centre. */
export function diagramSnapToGrid(
  node: R,
  grid: number,
  anchor: 'top-left' | 'center' = 'top-left',
): R {
  const ox = anchor === 'center' ? node.width / 2 : 0;
  const oy = anchor === 'center' ? node.height / 2 : 0;
  return {
    ...node,
    x: Math.round((node.x + ox) / grid) * grid - ox,
    y: Math.round((node.y + oy) / grid) * grid - oy,
  };
}
/** F06 snap only the moving edges of a resize. */
export function diagramSnapResize(
  start: R,
  next: R,
  grid: number,
  handle: { left?: boolean; right?: boolean; top?: boolean; bottom?: boolean },
): R {
  const s = (v: number) => Math.round(v / grid) * grid;
  let { x, y, width, height } = next;
  const r = x + width,
    b = y + height;
  if (handle.left) x = s(x);
  if (handle.right) width = s(r) - x;
  if (handle.left && !handle.right) width = start.x + start.width - x;
  if (handle.top) y = s(y);
  if (handle.bottom) height = s(b) - y;
  if (handle.top && !handle.bottom) height = start.y + start.height - y;
  return { ...next, x, y, width, height };
}
/** F07 modifier disables snapping. */
export const diagramSnapEnabled = (enabled: boolean, modifierHeld: boolean) =>
  enabled && !modifierHeld;

/** F08-F09 snap to edges and centres of nearby nodes; report guides. */
export function diagramObjectSnap(
  dragged: R,
  others: readonly R[],
  threshold = 6,
) {
  const xs = (r: R) => [r.x, r.x + r.width / 2, r.x + r.width];
  const ys = (r: R) => [r.y, r.y + r.height / 2, r.y + r.height];
  const best = (mine: number[], theirs: (r: R) => number[], key: 'x' | 'y') => {
    let res: { d: number; at: number; id?: string } | null = null;
    for (const o of others)
      for (const t of theirs(o))
        for (const m of mine) {
          const d = t - m;
          if (
            Math.abs(d) <= threshold &&
            (!res || Math.abs(d) < Math.abs(res.d))
          )
            res = { d, at: t, id: o.id };
        }
    return res && { ...res, key };
  };
  const bx = best(xs(dragged), xs, 'x');
  const by = best(ys(dragged), ys, 'y');
  const snapped = {
    ...dragged,
    x: dragged.x + (bx?.d ?? 0),
    y: dragged.y + (by?.d ?? 0),
  };
  const guides: { axis: 'x' | 'y'; at: number; with: string[] }[] = [];
  if (bx)
    guides.push({
      axis: 'x',
      at: bx.at,
      with: others.filter((o) => xs(o).includes(bx.at)).map((o) => o.id ?? ''),
    });
  if (by)
    guides.push({
      axis: 'y',
      at: by.at,
      with: others.filter((o) => ys(o).includes(by.at)).map((o) => o.id ?? ''),
    });
  return { snapped, guides };
}
/** F10 gaps to the nearest neighbour on each side. */
export function diagramNeighborGaps(node: R, others: readonly R[]) {
  const res: Record<
    'left' | 'right' | 'top' | 'bottom',
    { id?: string; gap: number } | null
  > = { left: null, right: null, top: null, bottom: null };
  const overlapY = (o: R) =>
    o.y < node.y + node.height && o.y + o.height > node.y;
  const overlapX = (o: R) =>
    o.x < node.x + node.width && o.x + o.width > node.x;
  for (const o of others) {
    const cand: [keyof typeof res, number, boolean][] = [
      ['left', node.x - (o.x + o.width), overlapY(o)],
      ['right', o.x - (node.x + node.width), overlapY(o)],
      ['top', node.y - (o.y + o.height), overlapX(o)],
      ['bottom', o.y - (node.y + node.height), overlapX(o)],
    ];
    for (const [k, gap, ok] of cand)
      if (ok && gap >= 0 && (!res[k] || gap < res[k].gap))
        res[k] = { id: o.id, gap };
  }
  return res;
}
/** F11 snap to equal spacing with a row of neighbours (horizontal). */
export function diagramEqualGapSnap(
  dragged: R,
  row: readonly R[],
  threshold = 6,
) {
  const sorted = [...row].sort((a, b) => a.x - b.x);
  for (let i = 0; i + 1 < sorted.length; i++) {
    const a = sorted[i]!,
      b = sorted[i + 1]!;
    const gap = b.x - (a.x + a.width);
    const after = b.x + b.width + gap;
    if (Math.abs(dragged.x - after) <= threshold)
      return { snapped: { ...dragged, x: after }, gap };
    const before = a.x - gap - dragged.width;
    if (Math.abs(dragged.x - before) <= threshold)
      return { snapped: { ...dragged, x: before }, gap };
  }
  return null;
}

/** F12 ruler ticks that follow pan and zoom; selection range highlight. */
export function diagramRulerTicks(
  from: number,
  length: number,
  zoom: number,
  selection?: [number, number],
) {
  const targets = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
  const step = targets.find((t) => t * zoom >= 40) ?? 1000;
  const ticks: { at: number; screen: number; label: string }[] = [];
  for (let v = Math.ceil(from / step) * step; v <= from + length; v += step)
    ticks.push({ at: v, screen: (v - from) * zoom, label: String(v) });
  return {
    step,
    ticks,
    highlight: selection
      ? [(selection[0] - from) * zoom, (selection[1] - from) * zoom]
      : null,
  };
}
/** F13 user guides: create, move, lock, delete, serialize. */
export interface DiagramGuide {
  id: string;
  axis: 'x' | 'y';
  at: number;
  locked?: boolean;
}
export const diagramGuides = {
  add: (
    g: readonly DiagramGuide[],
    axis: 'x' | 'y',
    at: number,
  ): DiagramGuide[] => [...g, { id: `g${g.length + 1}`, axis, at }],
  move: (g: readonly DiagramGuide[], id: string, at: number) =>
    g.map((x) => (x.id === id && !x.locked ? { ...x, at } : x)),
  lock: (g: readonly DiagramGuide[], id: string, locked = true) =>
    g.map((x) => (x.id === id ? { ...x, locked } : x)),
  remove: (g: readonly DiagramGuide[], id: string) =>
    g.filter((x) => x.id !== id || x.locked),
  serialize: (g: readonly DiagramGuide[]) => JSON.stringify(g),
  parse: (s: string): DiagramGuide[] => {
    try {
      const v: unknown = JSON.parse(s);
      return Array.isArray(v) ? (v as DiagramGuide[]) : [];
    } catch {
      return [];
    }
  },
};
/** F14 snap a node edge or centre to user guides. */
export function diagramSnapToGuides(
  node: R,
  guides: readonly DiagramGuide[],
  threshold = 6,
): R {
  let { x, y } = node;
  const fit = (mine: number[], axis: 'x' | 'y') => {
    let best: number | null = null;
    for (const g of guides)
      if (g.axis === axis)
        for (const m of mine) {
          const d = g.at - m;
          if (
            Math.abs(d) <= threshold &&
            (best === null || Math.abs(d) < Math.abs(best))
          )
            best = d;
        }
    return best ?? 0;
  };
  x += fit([node.x, node.x + node.width / 2, node.x + node.width], 'x');
  y += fit([node.y, node.y + node.height / 2, node.y + node.height], 'y');
  return { ...node, x, y };
}

/** F15-F16 align commands with selectable reference. */
export type DiagramAlign =
  'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom';
export function diagramAlign(
  nodes: readonly R[],
  cmd: DiagramAlign,
  ref: 'selection' | 'key' | 'first' | 'last' | 'page' = 'selection',
  opts: { keyId?: string; page?: R } = {},
): R[] {
  const box = (): R => {
    if (ref === 'key')
      return nodes.find((n) => n.id === opts.keyId) ?? nodes[0]!;
    if (ref === 'first') return nodes[0]!;
    if (ref === 'last') return nodes[nodes.length - 1]!;
    if (ref === 'page' && opts.page) return opts.page;
    const x = Math.min(...nodes.map((n) => n.x)),
      y = Math.min(...nodes.map((n) => n.y));
    return {
      x,
      y,
      width: Math.max(...nodes.map((n) => n.x + n.width)) - x,
      height: Math.max(...nodes.map((n) => n.y + n.height)) - y,
    };
  };
  if (!nodes.length) return [];
  const b = box();
  return nodes.map((n) => {
    switch (cmd) {
      case 'left':
        return { ...n, x: b.x };
      case 'center':
        return { ...n, x: b.x + b.width / 2 - n.width / 2 };
      case 'right':
        return { ...n, x: b.x + b.width - n.width };
      case 'top':
        return { ...n, y: b.y };
      case 'middle':
        return { ...n, y: b.y + b.height / 2 - n.height / 2 };
      case 'bottom':
        return { ...n, y: b.y + b.height - n.height };
    }
  });
}
/** F17 distribute edges, centres or gaps between the outermost nodes. */
export function diagramDistribute(
  nodes: readonly R[],
  axis: 'x' | 'y',
  mode: 'start' | 'center' | 'end' | 'gap' = 'gap',
): R[] {
  if (nodes.length < 3) return [...nodes];
  const pos = axis === 'x' ? 'x' : 'y',
    size = axis === 'x' ? 'width' : 'height';
  const order = [...nodes].sort((a, b) => a[pos] - b[pos]);
  const first = order[0]!,
    last = order[order.length - 1]!;
  const out = new Map<R, number>();
  if (mode === 'gap') {
    const total = last[pos] + last[size] - first[pos];
    const gap =
      (total - order.reduce((a, n) => a + n[size], 0)) / (order.length - 1);
    let at = first[pos];
    for (const n of order) {
      out.set(n, at);
      at += n[size] + gap;
    }
  } else {
    const off = (n: R) =>
      mode === 'start' ? 0 : mode === 'center' ? n[size] / 2 : n[size];
    const a = first[pos] + off(first),
      z = last[pos] + off(last);
    order.forEach((n, i) =>
      out.set(n, a + ((z - a) * i) / (order.length - 1) - off(n)),
    );
  }
  return nodes.map((n) => ({ ...n, [pos]: out.get(n) ?? n[pos] }));
}
/** F18 fixed gap anchored at the first node. */
export function diagramSetGap(
  nodes: readonly R[],
  axis: 'x' | 'y',
  gap: number,
): R[] {
  const pos = axis,
    size = axis === 'x' ? 'width' : 'height';
  const order = [...nodes].sort((a, b) => a[pos] - b[pos]);
  const out = new Map<R, number>();
  let at = order[0]?.[pos] ?? 0;
  for (const n of order) {
    out.set(n, at);
    at += n[size] + gap;
  }
  return nodes.map((n) => ({ ...n, [pos]: out.get(n) ?? n[pos] }));
}
/** F19 match sizes, respecting min/max. */
export function diagramMatchSize(
  nodes: readonly (R & {
    minWidth?: number;
    maxWidth?: number;
    minHeight?: number;
    maxHeight?: number;
  })[],
  dim: 'width' | 'height' | 'both',
  ref: 'largest' | 'smallest' | 'key' = 'largest',
  keyId?: string,
) {
  const pick = (d: 'width' | 'height') => {
    const v = nodes.map((n) => n[d]);
    return ref === 'key'
      ? (nodes.find((n) => n.id === keyId) ?? nodes[0]!)[d]
      : ref === 'largest'
        ? Math.max(...v)
        : Math.min(...v);
  };
  const clamp = (v: number, lo?: number, hi?: number) =>
    Math.min(hi ?? Infinity, Math.max(lo ?? 0, v));
  return nodes.map((n) => ({
    ...n,
    width:
      dim === 'height' ? n.width : clamp(pick('width'), n.minWidth, n.maxWidth),
    height:
      dim === 'width'
        ? n.height
        : clamp(pick('height'), n.minHeight, n.maxHeight),
  }));
}
/** F20 keyboard nudge: grid step, fine 1px with Alt, coarse major step with Shift. */
export function diagramNudge(
  key: string,
  opts: {
    grid?: number;
    snap?: boolean;
    fine?: boolean;
    coarse?: boolean;
    major?: number;
  } = {},
) {
  const base = opts.fine
    ? 1
    : opts.coarse
      ? (opts.grid ?? 10) * (opts.major ?? 5)
      : opts.snap
        ? (opts.grid ?? 10)
        : 1;
  const d: Record<string, [number, number]> = {
    ArrowLeft: [-base, 0],
    ArrowRight: [base, 0],
    ArrowUp: [0, -base],
    ArrowDown: [0, base],
  };
  const [dx, dy] = d[key] ?? [0, 0];
  return { dx, dy };
}
/** F21 snap edge bend points to the grid and guides. */
export function diagramSnapEdgePoints(
  points: readonly { x: number; y: number }[],
  grid: number,
  guides: readonly DiagramGuide[] = [],
  threshold = 6,
) {
  return points.map((p, i) => {
    if (i === 0 || i === points.length - 1) return p;
    const s = diagramSnapToGuides(
      {
        x: Math.round(p.x / grid) * grid,
        y: Math.round(p.y / grid) * grid,
        width: 0,
        height: 0,
      },
      guides,
      threshold,
    );
    return { x: s.x, y: s.y };
  });
}
/** F22 rotation snapping to increments and neighbour angles. */
export function diagramSnapRotation(
  angle: number,
  opts: {
    step?: number;
    neighbors?: readonly number[];
    threshold?: number;
  } = {},
) {
  const th = opts.threshold ?? 3;
  const near = (opts.neighbors ?? []).find(
    (a) => Math.abs(((angle - a + 540) % 360) - 180) <= th,
  );
  const snapped =
    near ?? Math.round(angle / (opts.step ?? 15)) * (opts.step ?? 15);
  return {
    angle: ((snapped % 360) + 360) % 360,
    indicator: `${Math.round(((snapped % 360) + 360) % 360)}°`,
  };
}

/** F23-F24 central snap configuration with ordered priority and custom providers. */
export interface DiagramSnapCandidate {
  axis: 'x' | 'y';
  at: number;
  source: string;
}
export interface DiagramSnapConfig {
  enabled: boolean;
  sources: Record<string, boolean>;
  threshold: number;
  unit: 'screen' | 'world';
  priority: string[];
}
export type DiagramSnapProvider = (node: R) => DiagramSnapCandidate[];
export function diagramSnapResolve(
  node: R,
  cfg: DiagramSnapConfig,
  providers: Record<string, DiagramSnapProvider>,
  zoom = 1,
): { x: number; y: number; hits: DiagramSnapCandidate[] } {
  if (!cfg.enabled) return { x: node.x, y: node.y, hits: [] };
  const th = cfg.unit === 'screen' ? cfg.threshold / zoom : cfg.threshold;
  const hits: DiagramSnapCandidate[] = [];
  let x = node.x,
    y = node.y;
  const done = { x: false, y: false };
  for (const name of cfg.priority) {
    if (cfg.sources[name] === false || !providers[name]) continue;
    for (const c of providers[name](node)) {
      const cur = c.axis === 'x' ? node.x : node.y;
      const mine = [
        cur,
        cur + (c.axis === 'x' ? node.width : node.height) / 2,
        cur + (c.axis === 'x' ? node.width : node.height),
      ];
      const d = mine
        .map((m) => c.at - m)
        .sort((a, b) => Math.abs(a) - Math.abs(b))[0]!;
      if (!done[c.axis] && Math.abs(d) <= th) {
        done[c.axis] = true;
        hits.push(c);
        if (c.axis === 'x') x = node.x + d;
        else y = node.y + d;
      }
    }
  }
  return { x, y, hits };
}
/** F25 spatial hash for candidate search near a point. */
export class DiagramSnapIndex {
  private cells = new Map<string, R[]>();
  constructor(
    nodes: readonly R[],
    private cell = 200,
  ) {
    for (const n of nodes)
      for (
        let cx = Math.floor(n.x / cell);
        cx <= Math.floor((n.x + n.width) / cell);
        cx++
      )
        for (
          let cy = Math.floor(n.y / cell);
          cy <= Math.floor((n.y + n.height) / cell);
          cy++
        ) {
          const k = `${cx},${cy}`;
          (this.cells.get(k) ?? this.cells.set(k, []).get(k)!).push(n);
        }
  }
  near(r: R, margin = 20): R[] {
    const seen = new Set<R>();
    for (
      let cx = Math.floor((r.x - margin) / this.cell);
      cx <= Math.floor((r.x + r.width + margin) / this.cell);
      cx++
    )
      for (
        let cy = Math.floor((r.y - margin) / this.cell);
        cy <= Math.floor((r.y + r.height + margin) / this.cell);
        cy++
      )
        for (const n of this.cells.get(`${cx},${cy}`) ?? []) seen.add(n);
    return [...seen];
  }
}
/** F26 screen-reader announcements and alignment info. */
export function diagramAlignmentAnnounce(
  kind: 'snap' | 'align' | 'distribute' | 'size',
  detail: string,
  messages: Partial<Record<typeof kind, (d: string) => string>> = {},
) {
  const def = {
    snap: (d: string) => `Snapped to ${d}`,
    align: (d: string) => `Aligned ${d}`,
    distribute: (d: string) => `Distributed ${d}`,
    size: (d: string) => `Resized to ${d}`,
  };
  return (messages[kind] ?? def[kind])(detail);
}
export function diagramAlignmentInfo(
  node: R,
  others: readonly R[],
  tolerance = 0.5,
): string[] {
  const out: string[] = [];
  for (const o of others) {
    if (Math.abs(o.x - node.x) <= tolerance)
      out.push(`left aligned with ${o.id ?? 'node'}`);
    if (Math.abs(o.x + o.width / 2 - (node.x + node.width / 2)) <= tolerance)
      out.push(`centre aligned with ${o.id ?? 'node'}`);
    if (Math.abs(o.y - node.y) <= tolerance)
      out.push(`top aligned with ${o.id ?? 'node'}`);
  }
  return out;
}
