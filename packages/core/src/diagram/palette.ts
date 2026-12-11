/** Symbol palette and drawing tools: pure state helpers (DIAG-A08). */

export interface DiagramPaletteSymbol {
  id: string;
  label: string;
  icon?: string;
  keywords?: string[];
  tags?: string[];
  description?: string;
  disabled?: boolean;
  /** Node template: default size and type. */
  template?: {
    type?: string;
    shape?: string;
    width: number;
    height: number;
    text?: string;
  };
  /** Snippet of several nodes and edges, positions relative to the drop point. */
  snippet?: {
    nodes: {
      id: string;
      x: number;
      y: number;
      width: number;
      height: number;
      text?: string;
    }[];
    edges: { from: string; to: string }[];
  };
}
export interface DiagramPaletteGroup {
  id: string;
  label: string;
  symbols: DiagramPaletteSymbol[];
  open?: boolean;
}
export type DiagramPalettePoint = { x: number; y: number };

/** F01 built-in basic shapes stencil. */
export const DIAGRAM_BASIC_STENCIL: DiagramPaletteGroup[] = [
  {
    id: 'basic',
    label: 'Basic shapes',
    open: true,
    symbols: [
      {
        id: 'rect',
        label: 'Rectangle',
        keywords: ['box', 'process'],
        template: { shape: 'rect', width: 120, height: 60 },
      },
      {
        id: 'ellipse',
        label: 'Ellipse',
        keywords: ['circle', 'start'],
        template: { shape: 'ellipse', width: 120, height: 60 },
      },
      {
        id: 'diamond',
        label: 'Diamond',
        keywords: ['decision'],
        template: { shape: 'diamond', width: 100, height: 100 },
      },
      {
        id: 'note',
        label: 'Note',
        tags: ['text'],
        template: { shape: 'rect', width: 140, height: 80, text: 'Note' },
      },
    ],
  },
];

/** F02 node created centered on the drop point. */
export function diagramPaletteNodeAt(
  symbol: DiagramPaletteSymbol,
  point: DiagramPalettePoint,
  id: string,
) {
  const t = symbol.template ?? { width: 120, height: 60 };
  return {
    id,
    type: t.type ?? 'default',
    shape: t.shape ?? null,
    text: t.text ?? symbol.label,
    x: point.x - t.width / 2,
    y: point.y - t.height / 2,
    width: t.width,
    height: t.height,
  };
}

/** F03 click/Enter insertion point: beside the selection, else the viewport centre. */
export function diagramPaletteInsertPoint(
  viewport: { x: number; y: number; width: number; height: number },
  selection?: { x: number; y: number; width: number; height: number },
  gap = 40,
): DiagramPalettePoint {
  if (selection)
    return {
      x: selection.x + selection.width + gap + 60,
      y: selection.y + selection.height / 2,
    };
  return {
    x: viewport.x + viewport.width / 2,
    y: viewport.y + viewport.height / 2,
  };
}

/** F04 accordion state: toggle a group, optionally single-open. */
export function diagramPaletteToggleGroup(
  open: readonly string[],
  id: string,
  mode: 'single' | 'multi' = 'multi',
): string[] {
  if (open.includes(id)) return open.filter((g) => g !== id);
  return mode === 'single' ? [id] : [...open, id];
}

/** F05 filter by label, keywords and tags; matching groups are expanded, others dropped. */
export function diagramPaletteFilter(
  groups: readonly DiagramPaletteGroup[],
  query: string,
): DiagramPaletteGroup[] {
  const q = query.trim().toLowerCase();
  if (!q) return groups.map((g) => ({ ...g }));
  const hit = (s: DiagramPaletteSymbol) =>
    [s.label, ...(s.keywords ?? []), ...(s.tags ?? [])].some((t) =>
      t.toLowerCase().includes(q),
    );
  return groups.flatMap((g) => {
    const symbols = g.symbols.filter(hit);
    return symbols.length ? [{ ...g, symbols, open: true }] : [];
  });
}

/** F06 layout metrics per display mode. */
export function diagramPaletteLayout(
  mode: 'grid' | 'list' | 'compact',
  iconSize = 32,
  width = 240,
) {
  const cell =
    mode === 'list' ? width : mode === 'compact' ? iconSize + 8 : iconSize + 32;
  const columns = mode === 'list' ? 1 : Math.max(1, Math.floor(width / cell));
  return { mode, iconSize, columns, showLabel: mode !== 'compact', cell };
}

/** F07 hover/focus preview content. */
export function diagramPaletteHoverPreview(
  symbol: DiagramPaletteSymbol,
  scale = 2,
) {
  const t = symbol.template ?? { width: 120, height: 60 };
  return {
    title: symbol.label,
    description: symbol.description ?? '',
    width: t.width * scale,
    height: t.height * scale,
  };
}

export type DiagramToolName =
  'pointer' | 'pan' | 'connector' | 'shape' | 'freehand';
export interface DiagramToolState {
  tool: DiagramToolName;
  previous: DiagramToolName | null;
  sticky: boolean;
  shapeType: string;
}
export const diagramToolInitial = (sticky = false): DiagramToolState => ({
  tool: 'pointer',
  previous: null,
  sticky,
  shapeType: 'rect',
});

/** F08 switch the active tool. */
export const diagramToolSet = (
  s: DiagramToolState,
  tool: DiagramToolName,
): DiagramToolState => ({ ...s, tool, previous: null });
/** F09 temporary pan (Space or middle button): hold returns the previous tool on release. */
export function diagramToolTemporaryPan(
  s: DiagramToolState,
  held: boolean,
): DiagramToolState {
  if (held)
    return s.tool === 'pan' ? s : { ...s, tool: 'pan', previous: s.tool };
  return s.previous ? { ...s, tool: s.previous, previous: null } : s;
}
/** F13 after one use a one-shot tool reverts to the pointer. */
export function diagramToolAfterUse(
  s: DiagramToolState,
  forceSticky = false,
): DiagramToolState {
  return s.sticky || forceSticky || s.tool === 'pointer'
    ? s
    : { ...s, tool: 'pointer' };
}
/** F11 set the shape type from a palette symbol while the shape tool is active. */
export const diagramToolPickSymbol = (
  s: DiagramToolState,
  symbolId: string,
): DiagramToolState => (s.tool === 'shape' ? { ...s, shapeType: symbolId } : s);

/** F10 connector draft: preview line and highlighted target. */
export function diagramConnectorDraft(
  nodes: readonly {
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }[],
  from: DiagramPalettePoint,
  to: DiagramPalettePoint,
  routing: 'straight' | 'orthogonal' | 'curved' = 'straight',
) {
  const target = nodes.find(
    (n) =>
      to.x >= n.x &&
      to.x <= n.x + n.width &&
      to.y >= n.y &&
      to.y <= n.y + n.height,
  );
  const points =
    routing === 'orthogonal' ? [from, { x: to.x, y: from.y }, to] : [from, to];
  return { routing, points, targetId: target?.id ?? null };
}

/** F11 + F14 rectangle from a drag with grid snap, Shift aspect lock and Alt centre-out. */
export function diagramShapeFromDrag(
  start: DiagramPalettePoint,
  end: DiagramPalettePoint,
  opts: { grid?: number; shift?: boolean; alt?: boolean } = {},
) {
  const snap = (v: number) =>
    opts.grid ? Math.round(v / opts.grid) * opts.grid : v;
  let dx = snap(end.x) - snap(start.x);
  let dy = snap(end.y) - snap(start.y);
  if (opts.shift) {
    const m = Math.max(Math.abs(dx), Math.abs(dy));
    dx = Math.sign(dx || 1) * m;
    dy = Math.sign(dy || 1) * m;
  }
  const sx = snap(start.x);
  const sy = snap(start.y);
  if (opts.alt)
    return {
      x: sx - Math.abs(dx),
      y: sy - Math.abs(dy),
      width: Math.abs(dx) * 2,
      height: Math.abs(dy) * 2,
    };
  return {
    x: Math.min(sx, sx + dx),
    y: Math.min(sy, sy + dy),
    width: Math.abs(dx),
    height: Math.abs(dy),
  };
}
/** F14 lock a drag angle to multiples of `step` degrees. */
export function diagramLockAngle(
  start: DiagramPalettePoint,
  end: DiagramPalettePoint,
  step = 45,
): DiagramPalettePoint {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const len = Math.hypot(dx, dy);
  const a =
    Math.round(Math.atan2(dy, dx) / ((step * Math.PI) / 180)) *
    ((step * Math.PI) / 180);
  return { x: start.x + Math.cos(a) * len, y: start.y + Math.sin(a) * len };
}

/** F12 smooth a freehand stroke (moving average, `smoothing` 0..1) and emit an SVG path. */
export function diagramSmoothStroke(
  points: readonly DiagramPalettePoint[],
  smoothing = 0.5,
): { points: DiagramPalettePoint[]; d: string } {
  const k = Math.round(Math.max(0, Math.min(1, smoothing)) * 3);
  const out = points.map((p, i) => {
    const w = points.slice(Math.max(0, i - k), i + k + 1);
    return {
      x: w.reduce((a, q) => a + q.x, 0) / w.length,
      y: w.reduce((a, q) => a + q.y, 0) / w.length,
    };
  });
  const d = out
    .map((p, i) => `${i ? 'L' : 'M'}${+p.x.toFixed(2)} ${+p.y.toFixed(2)}`)
    .join(' ');
  return { points: out, d };
}

/** F15 cursor and hint per tool, overridable and localizable. */
export function diagramToolHint(
  tool: DiagramToolName,
  overrides: Partial<Record<DiagramToolName, string>> = {},
  step = 0,
) {
  const cursor: Record<DiagramToolName, string> = {
    pointer: 'default',
    pan: 'grab',
    connector: 'crosshair',
    shape: 'crosshair',
    freehand: 'crosshair',
  };
  const hints: Record<DiagramToolName, string[]> = {
    pointer: ['Select or move elements'],
    pan: ['Drag to pan'],
    connector: ['Click a source node', 'Click a target node'],
    shape: ['Drag to size the shape'],
    freehand: ['Draw with the pointer'],
  };
  const list = hints[tool];
  return {
    cursor: cursor[tool],
    hint: overrides[tool] ?? list[Math.min(step, list.length - 1)],
  };
}

/** F16 + F17 place a quick-added node next to a port, with fixed, aligned or push-aside strategy. */
export function diagramQuickAdd(
  source: { x: number; y: number; width: number; height: number },
  side: 'top' | 'right' | 'bottom' | 'left',
  size: { width: number; height: number },
  opts: {
    gap?: number;
    strategy?: 'fixed' | 'aligned' | 'push';
    siblings?: readonly {
      x: number;
      y: number;
      width: number;
      height: number;
    }[];
  } = {},
) {
  const gap = opts.gap ?? 60;
  const horizontal = side === 'left' || side === 'right';
  let x =
    side === 'right'
      ? source.x + source.width + gap
      : side === 'left'
        ? source.x - gap - size.width
        : source.x + (source.width - size.width) / 2;
  let y =
    side === 'bottom'
      ? source.y + source.height + gap
      : side === 'top'
        ? source.y - gap - size.height
        : source.y + (source.height - size.height) / 2;
  const sib = opts.siblings ?? [];
  if (opts.strategy === 'aligned' && sib.length) {
    if (horizontal) x = sib[0]!.x;
    else y = sib[0]!.y;
  }
  const pushed: number[] = [];
  const box = { x, y, width: size.width, height: size.height };
  const hit = (n: { x: number; y: number; width: number; height: number }) =>
    n.x < box.x + box.width &&
    n.x + n.width > box.x &&
    n.y < box.y + box.height &&
    n.y + n.height > box.y;
  if (opts.strategy === 'push')
    sib.forEach((n, i) => {
      if (hit(n)) pushed.push(i);
    });
  const shift = horizontal ? size.width + gap : size.height + gap;
  return {
    x,
    y,
    width: size.width,
    height: size.height,
    pushed,
    pushBy: horizontal
      ? { dx: side === 'right' ? shift : -shift, dy: 0 }
      : { dx: 0, dy: side === 'bottom' ? shift : -shift },
  };
}

/** F18 validate declarative palette definitions; returns the problems found. */
export function diagramPaletteValidate(
  groups: readonly DiagramPaletteGroup[],
): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const g of groups) {
    if (!g.id || !g.label)
      problems.push(`group ${g.id || '?'} needs id and label`);
    for (const s of g.symbols) {
      if (!s.id || !s.label)
        problems.push(`symbol in ${g.id} needs id and label`);
      if (seen.has(s.id)) problems.push(`duplicate symbol ${s.id}`);
      seen.add(s.id);
      if (s.template && (!(s.template.width > 0) || !(s.template.height > 0)))
        problems.push(`symbol ${s.id} needs a positive size`);
    }
  }
  return problems;
}

/** F19 render a palette item through a custom template, falling back to the default. */
export function diagramPaletteRenderItem<T>(
  symbol: DiagramPaletteSymbol,
  template?: (s: DiagramPaletteSymbol) => T,
): T | string {
  return template ? template(symbol) : symbol.label;
}

/** F20 runtime mutation of groups and symbols (returns a new list). */
export const diagramPaletteMutate = {
  addGroup: (g: readonly DiagramPaletteGroup[], group: DiagramPaletteGroup) => [
    ...g,
    group,
  ],
  removeGroup: (g: readonly DiagramPaletteGroup[], id: string) =>
    g.filter((x) => x.id !== id),
  addSymbol: (
    g: readonly DiagramPaletteGroup[],
    groupId: string,
    s: DiagramPaletteSymbol,
  ) =>
    g.map((x) => (x.id === groupId ? { ...x, symbols: [...x.symbols, s] } : x)),
  removeSymbol: (g: readonly DiagramPaletteGroup[], id: string) =>
    g.map((x) => ({ ...x, symbols: x.symbols.filter((s) => s.id !== id) })),
  updateSymbol: (
    g: readonly DiagramPaletteGroup[],
    id: string,
    patch: Partial<DiagramPaletteSymbol>,
  ) =>
    g.map((x) => ({
      ...x,
      symbols: x.symbols.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    })),
  setDisabled: (
    g: readonly DiagramPaletteGroup[],
    id: string,
    disabled: boolean,
  ) => diagramPaletteMutate.updateSymbol(g, id, { disabled }),
};

/** F21 drop validation hook with feedback class. */
export function diagramPaletteCanDrop(
  symbol: DiagramPaletteSymbol,
  point: DiagramPalettePoint,
  hook?: (s: DiagramPaletteSymbol, p: DiagramPalettePoint) => boolean,
) {
  const allowed = !symbol.disabled && (hook ? hook(symbol, point) : true);
  return {
    allowed,
    cursor: allowed ? 'copy' : 'not-allowed',
    outline: allowed ? 'allowed' : 'denied',
  };
}

/** F22 what a drop lands on: a container becomes the parent, an edge is split. */
export function diagramPaletteDropTarget(
  point: DiagramPalettePoint,
  containers: readonly {
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }[],
  edges: readonly { id: string; points: readonly DiagramPalettePoint[] }[] = [],
  tolerance = 8,
):
  | { kind: 'container'; id: string }
  | { kind: 'edge'; id: string; segment: number }
  | { kind: 'canvas' } {
  const inside = containers.filter(
    (c) =>
      point.x >= c.x &&
      point.x <= c.x + c.width &&
      point.y >= c.y &&
      point.y <= c.y + c.height,
  );
  if (inside.length)
    return {
      kind: 'container',
      id: inside.sort((a, b) => a.width * a.height - b.width * b.height)[0]!.id,
    };
  for (const e of edges) {
    for (let i = 0; i + 1 < e.points.length; i++) {
      const a = e.points[i]!;
      const b = e.points[i + 1]!;
      const l2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2 || 1;
      const t = Math.max(
        0,
        Math.min(
          1,
          ((point.x - a.x) * (b.x - a.x) + (point.y - a.y) * (b.y - a.y)) / l2,
        ),
      );
      if (
        Math.hypot(
          point.x - (a.x + t * (b.x - a.x)),
          point.y - (a.y + t * (b.y - a.y)),
        ) <= tolerance
      )
        return { kind: 'edge', id: e.id, segment: i };
    }
  }
  return { kind: 'canvas' };
}
/** F22 split an edge: two edges through the inserted node. */
export const diagramSplitEdge = (
  edge: { id: string; from: string; to: string },
  nodeId: string,
) => [
  { id: `${edge.id}-a`, from: edge.from, to: nodeId },
  { id: `${edge.id}-b`, from: nodeId, to: edge.to },
];

/** F23 instantiate a snippet at a point with fresh ids and intact connections. */
export function diagramPaletteSnippet(
  symbol: DiagramPaletteSymbol,
  point: DiagramPalettePoint,
  prefix: string,
) {
  const s = symbol.snippet;
  if (!s) return { nodes: [], edges: [] };
  const id = (n: string) => `${prefix}-${n}`;
  return {
    nodes: s.nodes.map((n) => ({
      ...n,
      id: id(n.id),
      x: n.x + point.x,
      y: n.y + point.y,
    })),
    edges: s.edges.map((e, i) => ({
      id: id(`e${i}`),
      from: id(e.from),
      to: id(e.to),
    })),
  };
}

/** F24 favorites and recents with pluggable storage. */
export interface DiagramPaletteStorage {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
}
export interface DiagramPaletteMemory {
  favorites: string[];
  recent: string[];
  collapsed: string[];
}
export function diagramPaletteRemember(
  m: DiagramPaletteMemory,
  ev: { favorite?: string; used?: string },
  maxRecent = 5,
): DiagramPaletteMemory {
  let favorites = m.favorites;
  if (ev.favorite)
    favorites = favorites.includes(ev.favorite)
      ? favorites.filter((f) => f !== ev.favorite)
      : [...favorites, ev.favorite];
  const recent = ev.used
    ? [ev.used, ...m.recent.filter((r) => r !== ev.used)].slice(0, maxRecent)
    : m.recent;
  return { ...m, favorites, recent };
}
export function diagramPalettePersist(
  storage: DiagramPaletteStorage,
  key: string,
  m?: DiagramPaletteMemory,
): DiagramPaletteMemory {
  if (m) {
    storage.setItem(key, JSON.stringify(m));
    return m;
  }
  try {
    const raw = storage.getItem(key);
    if (raw)
      return {
        favorites: [],
        recent: [],
        collapsed: [],
        ...(JSON.parse(raw) as Partial<DiagramPaletteMemory>),
      };
  } catch {
    /* corrupt state falls back to defaults */
  }
  return { favorites: [], recent: [], collapsed: [] };
}

/** F25 floating panel: move, resize, collapse to a rail, re-dock. */
export interface DiagramPaletteDock {
  mode: 'docked' | 'floating' | 'rail';
  x: number;
  y: number;
  width: number;
  height: number;
}
export function diagramPaletteDockUpdate(
  d: DiagramPaletteDock,
  action:
    | { type: 'float' }
    | { type: 'dock' }
    | { type: 'collapse' }
    | { type: 'move'; dx: number; dy: number }
    | { type: 'resize'; dw: number; dh: number },
  bounds = { width: 1200, height: 800 },
): DiagramPaletteDock {
  switch (action.type) {
    case 'float':
      return { ...d, mode: 'floating' };
    case 'dock':
      return { ...d, mode: 'docked' };
    case 'collapse':
      return { ...d, mode: d.mode === 'rail' ? 'floating' : 'rail' };
    case 'move':
      return {
        ...d,
        x: Math.max(0, Math.min(bounds.width - d.width, d.x + action.dx)),
        y: Math.max(0, Math.min(bounds.height - d.height, d.y + action.dy)),
      };
    case 'resize':
      return {
        ...d,
        width: Math.max(120, d.width + action.dw),
        height: Math.max(120, d.height + action.dh),
      };
  }
}

/** F26 keyboard placement: arrows move the ghost, Enter confirms, Escape cancels. */
export interface DiagramPlacement {
  active: boolean;
  x: number;
  y: number;
  placed: DiagramPalettePoint | null;
}
export function diagramPlacementKey(
  p: DiagramPlacement,
  key: string,
  step = 10,
): DiagramPlacement {
  if (!p.active) return key === 'p' ? { ...p, active: true } : p;
  const d: Record<string, [number, number]> = {
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
    ArrowUp: [0, -step],
    ArrowDown: [0, step],
  };
  if (d[key]) return { ...p, x: p.x + d[key][0], y: p.y + d[key][1] };
  if (key === 'Enter')
    return { active: false, x: p.x, y: p.y, placed: { x: p.x, y: p.y } };
  if (key === 'Escape') return { ...p, active: false, placed: null };
  return p;
}

/** F27 map an external drag payload to a node through a resolver. */
export function diagramExternalDrop<T>(
  payload: { types: readonly string[]; data: Record<string, string> },
  point: DiagramPalettePoint,
  resolver: (type: string, data: string) => T | null,
): { type: string; node: T; point: DiagramPalettePoint } | null {
  for (const type of payload.types) {
    const raw = payload.data[type];
    if (raw === undefined) continue;
    const node = resolver(type, raw);
    if (node) return { type, node, point };
  }
  return null;
}
