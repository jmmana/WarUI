/** Rendering backends, culling, LOD, scheduling and benchmarks (DIAG-A21). */
type Box = { x: number; y: number; width: number; height: number };
type Pt = { x: number; y: number };
export type DiagramRenderer = 'svg' | 'canvas' | 'hybrid';

/** F01, F02 renderer capabilities. */
export const DIAGRAM_RENDERERS: Record<
  DiagramRenderer,
  {
    dom: boolean;
    canvas: boolean;
    perElementEvents: boolean;
    maxComfortable: number;
  }
> = {
  svg: {
    dom: true,
    canvas: false,
    perElementEvents: true,
    maxComfortable: 1500,
  },
  canvas: {
    dom: false,
    canvas: true,
    perElementEvents: false,
    maxComfortable: 50000,
  },
  hybrid: {
    dom: true,
    canvas: true,
    perElementEvents: true,
    maxComfortable: 15000,
  },
};
/** F03 switching keeps selection, viewport and state. */
export function diagramSwitchRenderer<
  S extends { selection: string[]; viewport: unknown },
>(
  state: S & { renderer: DiagramRenderer },
  next: DiagramRenderer,
): S & { renderer: DiagramRenderer; switched: boolean } {
  return { ...state, renderer: next, switched: state.renderer !== next };
}
/** F04 hybrid: cheap primitives on canvas, interactive ones as DOM. */
export function diagramHybridPlan(
  elements: readonly {
    id: string;
    kind: 'node' | 'edge' | 'grid';
    selected?: boolean;
    hovered?: boolean;
    interactive?: boolean;
    width?: number;
  }[],
  minorWidth = 60,
) {
  const dom: string[] = [],
    canvas: string[] = [];
  for (const e of elements) {
    const cheap =
      e.kind === 'grid' || e.kind === 'edge'
        ? !(e.selected || e.hovered)
        : !(e.selected || e.hovered || e.interactive) &&
          (e.width ?? 100) < minorWidth;
    (cheap ? canvas : dom).push(e.id);
  }
  return { dom, canvas };
}
/** F05 pick by element count with thresholds and hysteresis. */
export function diagramPickRenderer(
  count: number,
  o: {
    hybridAt?: number;
    canvasAt?: number;
    current?: DiagramRenderer;
    hysteresis?: number;
  } = {},
): DiagramRenderer {
  const h = o.hybridAt ?? 1500,
    c = o.canvasAt ?? 15000,
    hy = o.hysteresis ?? 0.1;
  const up = (t: number, cur: DiagramRenderer, level: DiagramRenderer) =>
    count >= t * (cur === level ? 1 - hy : 1);
  const cur = o.current ?? 'svg';
  if (up(c, cur, 'canvas')) return 'canvas';
  if (up(h, cur, 'hybrid') || (cur === 'canvas' && count >= c * (1 - hy)))
    return 'hybrid';
  return 'svg';
}
/** F06 backing store size for the device pixel ratio. */
export const diagramCanvasBacking = (
  width: number,
  height: number,
  dpr: number,
) => ({
  width: Math.round(width * dpr),
  height: Math.round(height * dpr),
  scale: dpr,
  cssWidth: width,
  cssHeight: height,
});
/** F07 culling. F08 overscan (grows with pan speed). */
export function diagramOverscan(
  viewport: Box,
  margin = 200,
  speed = 0,
  maxMargin = 800,
): Box {
  const m = Math.min(maxMargin, margin + Math.abs(speed) * 100);
  return {
    x: viewport.x - m,
    y: viewport.y - m,
    width: viewport.width + m * 2,
    height: viewport.height + m * 2,
  };
}
export const diagramCull = <T extends Box & { id: string }>(
  items: readonly T[],
  area: Box,
): T[] =>
  items.filter(
    (i) =>
      i.x < area.x + area.width &&
      i.x + i.width > area.x &&
      i.y < area.y + area.height &&
      i.y + i.height > area.y,
  );
/** F09 detail tiers by on-screen size. */
export function diagramDetailTier(
  width: number,
  height: number,
  zoom: number,
  t = { box: 60, dot: 12 },
): 'full' | 'box' | 'dot' {
  const s = Math.max(width, height) * zoom;
  return s < t.dot ? 'dot' : s < t.box ? 'box' : 'full';
}
/** F10 label hiding and overlap culling by priority. */
export function diagramLabelCull(
  labels: readonly (Box & {
    id: string;
    priority?: number;
    fontSize: number;
  })[],
  zoom: number,
  minFont = 8,
) {
  const shown: (typeof labels)[number][] = [];
  for (const l of [...labels].sort(
    (a, b) => (b.priority ?? 0) - (a.priority ?? 0),
  )) {
    if (l.fontSize * zoom < minFont) continue;
    if (
      shown.every(
        (s) =>
          s.x >= l.x + l.width ||
          s.x + s.width <= l.x ||
          s.y >= l.y + l.height ||
          s.y + s.height <= l.y,
      )
    )
      shown.push(l);
  }
  return shown.map((l) => l.id);
}
/** F11 simplify an edge route at low zoom (Douglas-Peucker-like thinning and straightening). */
export function diagramSimplifyRoute(
  route: readonly Pt[],
  zoom: number,
  o: { straightBelow?: number; tolerance?: number } = {},
): Pt[] {
  if (route.length < 3) return [...route];
  if (zoom < (o.straightBelow ?? 0.25))
    return [route[0]!, route[route.length - 1]!];
  const tol = (o.tolerance ?? 2) / zoom;
  const keep = (a: number, b: number): Pt[] => {
    let max = 0,
      idx = -1;
    const A = route[a]!,
      B = route[b]!,
      dx = B.x - A.x,
      dy = B.y - A.y,
      len = Math.hypot(dx, dy) || 1;
    for (let i = a + 1; i < b; i++) {
      const d =
        Math.abs(dy * route[i]!.x - dx * route[i]!.y + B.x * A.y - B.y * A.x) /
        len;
      if (d > max) {
        max = d;
        idx = i;
      }
    }
    return max > tol ? [...keep(a, idx).slice(0, -1), ...keep(idx, b)] : [A, B];
  };
  return keep(0, route.length - 1);
}
/** F12 batch: many mutations, one flush. */
export class DiagramBatcher {
  private depth = 0;
  private dirty = false;
  flushes = 0;
  constructor(private readonly flushFn: () => void) {}
  batch<T>(fn: () => T): T {
    this.depth++;
    try {
      return fn();
    } finally {
      this.depth--;
      if (!this.depth && this.dirty) {
        this.dirty = false;
        this.flushes++;
        this.flushFn();
      }
    }
  }
  invalidate() {
    if (this.depth) this.dirty = true;
    else {
      this.flushes++;
      this.flushFn();
    }
  }
}
/** F13 coalesce invalidations into one frame; track dirty regions. */
export class DiagramFrameScheduler {
  private pending = false;
  private regions: Box[] = [];
  frames = 0;
  constructor(
    private readonly raf: (f: () => void) => unknown,
    private readonly draw: (regions: Box[]) => void,
  ) {}
  invalidate(region?: Box) {
    if (region) this.regions.push(region);
    else
      this.regions = [
        { x: -Infinity, y: -Infinity, width: Infinity, height: Infinity },
      ];
    if (!this.pending) {
      this.pending = true;
      this.raf(() => {
        this.pending = false;
        this.frames++;
        const r = diagramMergeRegions(this.regions);
        this.regions = [];
        this.draw(r);
      });
    }
  }
}
export function diagramMergeRegions(r: readonly Box[]): Box[] {
  if (r.some((b) => b.width === Infinity))
    return [r.find((b) => b.width === Infinity)!];
  if (!r.length) return [];
  const x1 = Math.min(...r.map((b) => b.x)),
    y1 = Math.min(...r.map((b) => b.y));
  return [
    {
      x: x1,
      y: y1,
      width: Math.max(...r.map((b) => b.x + b.width)) - x1,
      height: Math.max(...r.map((b) => b.y + b.height)) - y1,
    },
  ];
}
/** F14 stream data in chunks, yielding between them. */
export async function diagramAppendChunks<T>(
  items: readonly T[],
  size: number,
  add: (chunk: T[]) => void,
  yieldFn: () => Promise<void> = () => Promise.resolve(),
  signal?: AbortSignal,
) {
  let chunks = 0;
  for (let i = 0; i < items.length; i += size) {
    if (signal?.aborted) break;
    add(items.slice(i, i + size));
    chunks++;
    await yieldFn();
  }
  return chunks;
}
/** F15, F16 layout job with progress and cancellation; falls back to the main thread when workers are missing. */
export class DiagramLayoutJob<R> {
  progress = 0;
  state: 'idle' | 'running' | 'done' | 'cancelled' | 'error' = 'idle';
  private ctl = new AbortController();
  constructor(
    private readonly run: (ctx: {
      progress: (p: number) => void;
      signal: AbortSignal;
      preview: (partial: unknown) => void;
    }) => Promise<R>,
    private readonly o: {
      worker?: boolean;
      onProgress?: (p: number) => void;
      onPreview?: (p: unknown) => void;
    } = {},
  ) {}
  get mode() {
    return this.o.worker ? 'worker' : 'main-thread';
  }
  cancel() {
    this.ctl.abort();
  }
  async start(): Promise<R | null> {
    this.state = 'running';
    try {
      const r = await this.run({
        progress: (p) => {
          this.progress = p;
          this.o.onProgress?.(p);
        },
        signal: this.ctl.signal,
        preview: (x) => this.o.onPreview?.(x),
      });
      if (this.ctl.signal.aborted) {
        this.state = 'cancelled';
        return null;
      }
      this.state = 'done';
      return r;
    } catch {
      this.state = this.ctl.signal.aborted ? 'cancelled' : 'error';
      return null;
    }
  }
}
/** F17 lower fidelity while interacting. */
export function diagramInteractionFidelity(o: {
  panning: boolean;
  zooming: boolean;
  elementCount: number;
  threshold?: number;
}) {
  const active =
    (o.panning || o.zooming) && o.elementCount > (o.threshold ?? 500);
  return {
    simplified: active,
    labels: !active,
    shadows: !active,
    arrowheads: !active,
    restoreAfterMs: active ? 150 : 0,
  };
}
/** F18 hit test in canvas mode against precise shapes, topmost first. */
export function diagramHitTest(
  p: Pt,
  items: readonly (Box & {
    id: string;
    shape?: 'rect' | 'ellipse';
    z?: number;
  })[],
): string | null {
  const hits = items.filter((i) =>
    i.shape === 'ellipse'
      ? ((p.x - (i.x + i.width / 2)) / (i.width / 2)) ** 2 +
          ((p.y - (i.y + i.height / 2)) / (i.height / 2)) ** 2 <=
        1
      : p.x >= i.x &&
        p.x <= i.x + i.width &&
        p.y >= i.y &&
        p.y <= i.y + i.height,
  );
  return hits.sort((a, b) => (b.z ?? 0) - (a.z ?? 0))[0]?.id ?? null;
}
/** F19 structured text mirror for assistive technology. */
export function diagramA11yMirror(
  nodes: readonly { id: string; text?: string }[],
  edges: readonly { from: string; to: string }[],
) {
  const label = (id: string) => nodes.find((n) => n.id === id)?.text ?? id;
  return {
    role: 'list',
    items: nodes.map((n) => ({
      id: n.id,
      label: label(n.id),
      relations: edges
        .filter((e) => e.from === n.id)
        .map((e) => `connects to ${label(e.to)}`),
    })),
  };
}
/** F20, F21 performance stats. */
export class DiagramPerfStats {
  private frames: number[] = [];
  constructor(private readonly keep = 60) {}
  frame(ms: number) {
    this.frames.push(ms);
    if (this.frames.length > this.keep) this.frames.shift();
  }
  sample(
    extra: {
      drawCalls?: number;
      rendered?: number;
      total?: number;
      tier?: string;
    } = {},
  ) {
    const avg =
      this.frames.reduce((a, b) => a + b, 0) / (this.frames.length || 1);
    return {
      fps: this.frames.length ? Math.round(1000 / avg) : 0,
      frameMs: +avg.toFixed(2),
      drawCalls: extra.drawCalls ?? 0,
      rendered: extra.rendered ?? 0,
      total: extra.total ?? 0,
      tier: extra.tier ?? 'full',
      memoryEstimateKb: Math.round((extra.total ?? 0) * 0.6),
    };
  }
}
/** F22 reduced motion and power saving. */
export function diagramMotionPolicy(o: {
  reducedMotion: boolean;
  powerSaving?: boolean;
}) {
  return {
    animate: !o.reducedMotion && !o.powerSaving,
    inertia: !o.reducedMotion && !o.powerSaving,
    maxFps: o.powerSaving ? 30 : 60,
  };
}
/** F23 export plan independent of the renderer. */
export function diagramExportPlan(o: {
  renderer: DiagramRenderer;
  format: 'png' | 'svg';
  region: Box;
  scale?: number;
}) {
  const sc = o.scale ?? 1;
  return {
    source:
      o.format === 'svg'
        ? 'model'
        : o.renderer === 'canvas'
          ? 'canvas-capture'
          : 'svg-rasterize',
    width: Math.round(o.region.width * sc),
    height: Math.round(o.region.height * sc),
  };
}
/** F24 one template with SVG and canvas renderers. */
export interface DiagramDualTemplate<D> {
  svg: (d: D) => string;
  canvas: (d: D, ctx: { ops: string[] }) => void;
}
export function diagramRenderDualTemplate<D>(
  t: DiagramDualTemplate<D>,
  d: D,
  target: 'svg' | 'canvas',
) {
  if (target === 'svg') return t.svg(d);
  const ctx = { ops: [] as string[] };
  t.canvas(d, ctx);
  return ctx.ops;
}
/** F25 OffscreenCanvas capability. */
export const diagramOffscreenSupport = (env: {
  OffscreenCanvas?: unknown;
  Worker?: unknown;
}) => (env.OffscreenCanvas && env.Worker ? 'worker' : 'main-thread');
/** F26 benchmark scenarios with a stable report. */
export async function diagramBenchmark(
  scenarios: Record<string, () => void | Promise<void>>,
  now: () => number = () => performance.now(),
  runs = 3,
) {
  const results: Record<
    string,
    { runs: number; medianMs: number; minMs: number }
  > = {};
  for (const [name, fn] of Object.entries(scenarios)) {
    const t: number[] = [];
    for (let i = 0; i < runs; i++) {
      const s = now();
      await fn();
      t.push(now() - s);
    }
    t.sort((a, b) => a - b);
    results[name] = {
      runs,
      medianMs: t[Math.floor(t.length / 2)]!,
      minMs: t[0]!,
    };
  }
  return results;
}
