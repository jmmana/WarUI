/** Minimap, drill-down, navigation and viewport helpers (DIAG-A17). */
type Box = { x: number; y: number; width: number; height: number };
type Pt = { x: number; y: number };
export interface DiagramViewport {
  x: number;
  y: number;
  zoom: number;
  width: number;
  height: number;
}

/** F01 scale the content into the minimap box, centred. */
export function diagramMinimapMap(
  content: Box,
  size: { width: number; height: number },
  padding = 4,
) {
  const s = Math.min(
    (size.width - padding * 2) / (content.width || 1),
    (size.height - padding * 2) / (content.height || 1),
  );
  const ox = (size.width - content.width * s) / 2 - content.x * s,
    oy = (size.height - content.height * s) / 2 - content.y * s;
  return {
    scale: s,
    toMini: (p: Pt): Pt => ({ x: p.x * s + ox, y: p.y * s + oy }),
    toWorld: (p: Pt): Pt => ({ x: (p.x - ox) / s, y: (p.y - oy) / s }),
  };
}
/** F02 corner placement and collapse. */
export function diagramMinimapPlacement(
  host: { width: number; height: number },
  size: { width: number; height: number },
  corner:
    'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' = 'bottom-right',
  collapsed = false,
  margin = 8,
) {
  const w = collapsed ? 32 : size.width,
    h = collapsed ? 32 : size.height;
  return {
    x: corner.endsWith('left') ? margin : host.width - w - margin,
    y: corner.startsWith('top') ? margin : host.height - h - margin,
    width: w,
    height: h,
    collapsed,
  };
}
/** The visible world rectangle of a viewport. */
export const diagramVisibleWorld = (v: DiagramViewport): Box => ({
  x: 0 - v.x / v.zoom,
  y: 0 - v.y / v.zoom,
  width: v.width / v.zoom,
  height: v.height / v.zoom,
});
/** F03 viewport rectangle on the minimap. */
export function diagramMinimapViewportRect(
  map: ReturnType<typeof diagramMinimapMap>,
  v: DiagramViewport,
): Box {
  const w = diagramVisibleWorld(v),
    a = map.toMini(w),
    b = map.toMini({ x: w.x + w.width, y: w.y + w.height });
  return { x: a.x, y: a.y, width: b.x - a.x, height: b.y - a.y };
}
/** F04, F05 centre the main view on a minimap point (drag or click). */
export function diagramMinimapPan(
  map: ReturnType<typeof diagramMinimapMap>,
  v: DiagramViewport,
  miniPoint: Pt,
): DiagramViewport {
  const w = map.toWorld(miniPoint);
  return {
    ...v,
    x: -(w.x * v.zoom - v.width / 2),
    y: -(w.y * v.zoom - v.height / 2),
  };
}
/** F06 zoom from the wheel over the minimap or by resizing the rectangle, keeping the centre. */
export function diagramMinimapZoom(
  v: DiagramViewport,
  factor: number,
  limits = { min: 0.1, max: 8 },
): DiagramViewport {
  const zoom = Math.min(limits.max, Math.max(limits.min, v.zoom * factor));
  const cx = (-v.x + v.width / 2) / v.zoom,
    cy = (-v.y + v.height / 2) / v.zoom;
  return {
    ...v,
    zoom,
    x: -(cx * zoom - v.width / 2),
    y: -(cy * zoom - v.height / 2),
  };
}
export const diagramMinimapRectZoom = (
  v: DiagramViewport,
  oldRect: Box,
  newRect: Box,
) => diagramMinimapZoom(v, oldRect.width / (newRect.width || 1));
/** F07 how an element appears: full, simplified box, or coloured by a data field. */
export function diagramMinimapStyle(
  node: { shape?: string; data?: Record<string, unknown> } & Box,
  mode: 'full' | 'simple' | 'field',
  field = 'status',
  palette: Record<string, string> = {},
) {
  if (mode === 'full')
    return { kind: 'shape', shape: node.shape ?? 'rect', token: 'default' };
  if (mode === 'simple')
    return { kind: 'box', shape: 'rect', token: 'default' };
  const raw = node.data?.[field];
  const v =
    typeof raw === 'string' ||
    typeof raw === 'number' ||
    typeof raw === 'boolean'
      ? String(raw)
      : '';
  return { kind: 'box', shape: 'rect', token: palette[v] ?? 'default' };
}
/** F08 throttle and cache key for snapshots. */
export function diagramThrottle<A extends unknown[]>(
  fn: (...a: A) => void,
  ms: number,
  now: () => number = Date.now,
) {
  let last = -Infinity;
  return (...a: A) => {
    const t = now();
    if (t - last >= ms) {
      last = t;
      fn(...a);
      return true;
    }
    return false;
  };
}
export const diagramMinimapSnapshotKey = (nodes: readonly Box[]) =>
  `${nodes.length}:${nodes.reduce((a, n) => a + n.x * 31 + n.y * 17 + n.width + n.height, 0)}`;
/** F09 keyboard on the minimap. */
export function diagramMinimapKey(
  v: DiagramViewport,
  key: string,
  step = 50,
): DiagramViewport {
  const d: Record<string, [number, number]> = {
    ArrowLeft: [step, 0],
    ArrowRight: [-step, 0],
    ArrowUp: [0, step],
    ArrowDown: [0, -step],
  };
  if (d[key]) return { ...v, x: v.x + d[key][0], y: v.y + d[key][1] };
  if (key === '+' || key === '=') return diagramMinimapZoom(v, 1.2);
  if (key === '-') return diagramMinimapZoom(v, 1 / 1.2);
  return v;
}
export const diagramMinimapDescription = (
  v: DiagramViewport,
  total: number,
  label = 'Minimap',
) => `${label}: viewing ${Math.round(v.zoom * 100)} percent, ${total} elements`;

/** F10-F12 drill-down. */
export class DiagramDrill {
  path: { id: string; label: string }[] = [];
  private back: string[][] = [];
  private fwd: string[][] = [];
  into(id: string, label: string) {
    this.back.push(this.path.map((p) => p.id));
    this.fwd = [];
    this.path = [...this.path, { id, label }];
  }
  up(levels = 1) {
    this.back.push(this.path.map((p) => p.id));
    this.path = this.path.slice(0, Math.max(0, this.path.length - levels));
  }
  goBack(labels: Record<string, string> = {}) {
    const p = this.back.pop();
    if (!p) return false;
    this.fwd.push(this.path.map((x) => x.id));
    this.path = p.map((id) => ({ id, label: labels[id] ?? id }));
    return true;
  }
  goForward(labels: Record<string, string> = {}) {
    const p = this.fwd.pop();
    if (!p) return false;
    this.back.push(this.path.map((x) => x.id));
    this.path = p.map((id) => ({ id, label: labels[id] ?? id }));
    return true;
  }
  toHash() {
    return this.path.length
      ? `#/${this.path.map((p) => encodeURIComponent(p.id)).join('/')}`
      : '#/';
  }
  static fromHash(hash: string) {
    return hash
      .replace(/^#\/?/, '')
      .split('/')
      .filter(Boolean)
      .map(decodeURIComponent);
  }
}
/** F11 breadcrumb overflow: keep first and last, fold the middle. */
export function diagramBreadcrumb(
  path: readonly { id: string; label: string }[],
  max = 4,
) {
  if (path.length <= max)
    return {
      visible: [...path],
      overflow: [] as { id: string; label: string }[],
    };
  const tail = path.slice(-(max - 2));
  return {
    visible: [path[0]!, ...tail],
    overflow: path.slice(1, path.length - tail.length),
  };
}
/** F16 advanced search by label, data field, regex or predicate. */
export interface DiagramSearchable {
  id: string;
  text?: string;
  data?: Record<string, unknown>;
  path?: string[];
}
export function diagramSearchAdvanced(
  items: readonly DiagramSearchable[],
  q: {
    text?: string;
    field?: { name: string; value: string };
    regex?: string;
    predicate?: (i: DiagramSearchable) => boolean;
  },
) {
  let re: RegExp | null = null;
  try {
    re = q.regex ? new RegExp(q.regex, 'i') : null;
  } catch {
    return { ids: [], error: 'invalid-regex' };
  }
  const ids = items
    .filter((i) => {
      if (
        q.text &&
        !(i.text ?? '').toLowerCase().includes(q.text.toLowerCase())
      )
        return false;
      if (
        q.field &&
        String(
          (i.data?.[q.field.name] as string | number | boolean | undefined) ??
            '',
        ) !== q.field.value
      )
        return false;
      if (re && !re.test(i.text ?? '')) return false;
      return !q.predicate || q.predicate(i);
    })
    .map((i) => i.id);
  return { ids, error: null as string | null };
}
/** F17 results from nested levels carry their breadcrumb path. */
export function diagramSearchNested(
  levels: Record<string, readonly DiagramSearchable[]>,
  text: string,
) {
  return Object.entries(levels).flatMap(([level, items]) =>
    items
      .filter((i) => (i.text ?? '').toLowerCase().includes(text.toLowerCase()))
      .map((i) => ({ id: i.id, level, path: i.path ?? [level] })),
  );
}
/** F18 reveal an element: centre, optional zoom. */
export function diagramReveal(
  v: DiagramViewport,
  el: Box,
  zoom?: number,
): DiagramViewport {
  const z = zoom ?? v.zoom,
    cx = el.x + el.width / 2,
    cy = el.y + el.height / 2;
  return {
    ...v,
    zoom: z,
    x: -(cx * z - v.width / 2),
    y: -(cy * z - v.height / 2),
  };
}
/** F19 fit to a set of boxes with padding and zoom limits. */
export function diagramFitTo(
  v: DiagramViewport,
  boxes: readonly Box[],
  padding = 40,
  limits = { min: 0.1, max: 4 },
): DiagramViewport {
  if (!boxes.length) return v;
  const x1 = Math.min(...boxes.map((b) => b.x)),
    y1 = Math.min(...boxes.map((b) => b.y)),
    x2 = Math.max(...boxes.map((b) => b.x + b.width)),
    y2 = Math.max(...boxes.map((b) => b.y + b.height));
  const zoom = Math.min(
    limits.max,
    Math.max(
      limits.min,
      Math.min(
        (v.width - padding * 2) / (x2 - x1 || 1),
        (v.height - padding * 2) / (y2 - y1 || 1),
      ),
    ),
  );
  return diagramReveal(
    { ...v, zoom },
    { x: x1, y: y1, width: x2 - x1, height: y2 - y1 },
    zoom,
  );
}
/** F20 animation plan respecting reduced motion. */
export function diagramNavigationAnimation(
  opts: {
    duration?: number;
    easing?: 'linear' | 'ease-out' | 'ease-in-out';
    reducedMotion?: boolean;
  } = {},
) {
  if (opts.reducedMotion)
    return { duration: 0, easing: 'linear' as const, animated: false };
  return {
    duration: opts.duration ?? 300,
    easing: opts.easing ?? 'ease-out',
    animated: true,
  };
}
export function diagramEase(
  t: number,
  easing: 'linear' | 'ease-out' | 'ease-in-out' = 'ease-out',
) {
  const c = Math.min(1, Math.max(0, t));
  return easing === 'linear'
    ? c
    : easing === 'ease-out'
      ? 1 - (1 - c) ** 3
      : c < 0.5
        ? 4 * c ** 3
        : 1 - (-2 * c + 2) ** 3 / 2;
}
/** F21 minimap markers for selection and search matches. */
export function diagramMinimapMarkers(
  map: ReturnType<typeof diagramMinimapMap>,
  nodes: readonly (Box & { id: string })[],
  selected: readonly string[],
  matches: readonly string[],
) {
  return nodes.flatMap((n) => {
    const kinds = [
      ...(selected.includes(n.id) ? ['selected'] : []),
      ...(matches.includes(n.id) ? ['match'] : []),
    ];
    const p = map.toMini({ x: n.x + n.width / 2, y: n.y + n.height / 2 });
    return kinds.map((kind) => ({ id: n.id, kind, ...p }));
  });
}
/** F22 edge indicators for relevant elements outside the view. */
export function diagramEdgeIndicators(
  v: DiagramViewport,
  items: readonly (Box & { id: string })[],
) {
  const w = diagramVisibleWorld(v);
  return items.flatMap((n) => {
    const cx = n.x + n.width / 2,
      cy = n.y + n.height / 2;
    if (cx >= w.x && cx <= w.x + w.width && cy >= w.y && cy <= w.y + w.height)
      return [];
    const dx = cx - (w.x + w.width / 2),
      dy = cy - (w.y + w.height / 2);
    const side =
      Math.abs(dx) / w.width > Math.abs(dy) / w.height
        ? dx > 0
          ? 'right'
          : 'left'
        : dy > 0
          ? 'bottom'
          : 'top';
    return [{ id: n.id, side, distance: Math.round(Math.hypot(dx, dy)) }];
  });
}
/** F23 move focus to a connected neighbour. */
export function diagramNeighbor(
  edges: readonly { from: string; to: string }[],
  current: string,
  direction: 'downstream' | 'upstream',
  index = 0,
): string | null {
  const list =
    direction === 'downstream'
      ? edges.filter((e) => e.from === current).map((e) => e.to)
      : edges.filter((e) => e.to === current).map((e) => e.from);
  return list.length
    ? list[((index % list.length) + list.length) % list.length]!
    : null;
}
/** F24 named view bookmarks. */
export class DiagramBookmarks {
  private marks = new Map<
    string,
    { viewport: DiagramViewport; path: string[] }
  >();
  save(name: string, viewport: DiagramViewport, path: string[] = []) {
    this.marks.set(name, { viewport: { ...viewport }, path: [...path] });
  }
  get(name: string) {
    return this.marks.get(name) ?? null;
  }
  remove(name: string) {
    return this.marks.delete(name);
  }
  get names() {
    return [...this.marks.keys()];
  }
}
/** F25 viewport read, set and watch. */
export class DiagramViewportStore {
  private subs = new Set<(v: DiagramViewport) => void>();
  constructor(private v: DiagramViewport) {}
  get() {
    return { ...this.v };
  }
  set(next: Partial<DiagramViewport>) {
    this.v = { ...this.v, ...next };
    this.subs.forEach((s) => s(this.get()));
  }
  watch(fn: (v: DiagramViewport) => void) {
    this.subs.add(fn);
    return () => this.subs.delete(fn);
  }
  /** Keep two stores in sync, without echo. */
  static link(a: DiagramViewportStore, b: DiagramViewportStore) {
    let busy = false;
    const sync = (from: DiagramViewportStore, to: DiagramViewportStore) =>
      from.watch((v) => {
        if (busy) return;
        busy = true;
        to.set({ x: v.x, y: v.y, zoom: v.zoom });
        busy = false;
      });
    const u1 = sync(a, b),
      u2 = sync(b, a);
    return () => {
      u1();
      u2();
    };
  }
}
/** F26 an external minimap mirrors the diagram through a render callback. */
export function diagramMinimapMirror(
  store: DiagramViewportStore,
  render: (v: DiagramViewport) => void,
) {
  render(store.get());
  return store.watch(render);
}
/** F27 localized UI strings and RTL mirroring of the minimap corner. */
export function diagramNavigationText(
  key: 'minimap' | 'find' | 'breadcrumb' | 'offscreen',
  locale: string,
  res: Record<string, Record<string, string>> = {},
) {
  const def = {
    minimap: 'Minimap',
    find: 'Find',
    breadcrumb: 'Path',
    offscreen: 'Off screen',
  };
  const rtl = /^(ar|he|fa|ur)/.test(locale);
  return {
    text: res[locale]?.[key] ?? def[key],
    dir: rtl ? ('rtl' as const) : ('ltr' as const),
    mirrorCorner: (c: string) =>
      rtl
        ? c.replace(/left|right/, (m) => (m === 'left' ? 'right' : 'left'))
        : c,
  };
}
