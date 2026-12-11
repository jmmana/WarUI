/** Hover, selection, pulse, neighbourhood, enter/exit, flow and status motion helpers (DIAG-A22). */
type Pt = { x: number; y: number };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/** F04 hover or focus response for a node. */
export function diagramNodeHoverStyle(
  state: { hovered: boolean; focused: boolean; selected?: boolean },
  o: { mode?: 'outline' | 'elevate' | 'scale'; scale?: number } = {},
) {
  const on = state.hovered || state.focused;
  const mode = o.mode ?? 'outline';
  return {
    outline: on && mode === 'outline',
    elevation: on && mode === 'elevate' ? 4 : 0,
    scale: on && mode === 'scale' ? (o.scale ?? 1.05) : 1,
    focusRing: state.focused,
  };
}
/** F05 edge hover: thicker stroke, raised, optional port highlight. */
export function diagramEdgeHoverStyle(
  hovered: boolean,
  o: { baseWidth?: number; extra?: number; highlightPorts?: boolean } = {},
) {
  const w = o.baseWidth ?? 2;
  return {
    strokeWidth: hovered ? w + (o.extra ?? 1.5) : w,
    raised: hovered,
    highlightPorts: hovered && !!o.highlightPorts,
  };
}
/** F06 selection transition value at progress t (0 = deselected, 1 = selected). */
export const diagramSelectionTransition = (
  t: number,
  from = { outline: 0, fill: 0 },
  to = { outline: 3, fill: 0.15 },
) => ({
  outline: lerp(from.outline, to.outline, clamp01(t)),
  fill: lerp(from.fill, to.fill, clamp01(t)),
});
/** F07 pulse: ring radius and opacity over time. */
export function diagramPulse(
  timeMs: number,
  o: { periodMs?: number; maxScale?: number; reducedMotion?: boolean } = {},
) {
  if (o.reducedMotion) return { scale: 1, opacity: 0.6, steady: true };
  const p = (timeMs % (o.periodMs ?? 1500)) / (o.periodMs ?? 1500);
  return {
    scale: lerp(1, o.maxScale ?? 1.4, p),
    opacity: 1 - p,
    steady: false,
  };
}
/** F08 neighbourhood or path emphasis. */
export function diagramEmphasis(
  edges: readonly { from: string; to: string }[],
  from: string,
  o: { hops?: number; to?: string } = {},
) {
  const adj = (id: string) =>
    edges.flatMap((e) =>
      e.from === id ? [e.to] : e.to === id ? [e.from] : [],
    );
  const dist = new Map([[from, 0]]),
    prev = new Map<string, string>();
  const q = [from];
  while (q.length) {
    const c = q.shift()!;
    for (const n of adj(c))
      if (!dist.has(n)) {
        dist.set(n, dist.get(c)! + 1);
        prev.set(n, c);
        q.push(n);
      }
  }
  if (o.to) {
    if (!dist.has(o.to)) return { nodes: [] as string[], dim: true };
    const path = [o.to];
    while (path[0] !== from) path.unshift(prev.get(path[0]!)!);
    return { nodes: path, dim: true };
  }
  const hops = o.hops ?? 1;
  return {
    nodes: [...dist].filter(([, d]) => d <= hops).map(([k]) => k),
    dim: true,
  };
}
/** F10 enter and exit transition values. */
export function diagramEnterExit(
  t: number,
  kind: 'fade' | 'scale' | 'grow',
  dir: 'enter' | 'exit',
  origin?: Pt,
  target?: Pt,
) {
  const p = dir === 'enter' ? clamp01(t) : 1 - clamp01(t);
  return {
    opacity: p,
    scale: kind === 'fade' ? 1 : lerp(0.5, 1, p),
    offset:
      kind === 'grow' && origin && target
        ? { x: lerp(origin.x, target.x, p), y: lerp(origin.y, target.y, p) }
        : null,
  };
}
/** F11 collapsing group: children shrink toward the group's collapsed centre. */
export function diagramGroupCollapseTween(
  child: { x: number; y: number; width: number; height: number },
  group: { x: number; y: number; width: number; height: number },
  t: number,
) {
  const c = clamp01(t),
    cx = group.x + group.width / 2,
    cy = group.y + group.height / 2;
  return {
    x: lerp(child.x, cx, c),
    y: lerp(child.y, cy, c),
    width: lerp(child.width, 0, c),
    height: lerp(child.height, 0, c),
    opacity: 1 - c,
  };
}
/** F12 stagger delays by level or sibling index. */
export function diagramStagger(
  items: readonly { id: string; level: number; index: number }[],
  stepMs: number,
  by: 'level' | 'sibling' = 'level',
) {
  return Object.fromEntries(
    items.map((i) => [i.id, (by === 'level' ? i.level : i.index) * stepMs]),
  );
}
/** F13 flowing dashes: offset over time, direction and speed. */
export function diagramFlowOffset(
  timeMs: number,
  o: {
    speed?: number;
    dash?: number;
    gap?: number;
    direction?: 'forward' | 'backward';
    reducedMotion?: boolean;
  } = {},
) {
  const period = (o.dash ?? 8) + (o.gap ?? 6);
  if (o.reducedMotion)
    return {
      dashArray: `${o.dash ?? 8} ${o.gap ?? 6}`,
      offset: 0,
      animated: false,
    };
  const off =
    (((timeMs / 1000) * (o.speed ?? 40)) % period) *
    (o.direction === 'backward' ? 1 : -1);
  return {
    dashArray: `${o.dash ?? 8} ${o.gap ?? 6}`,
    offset: off,
    animated: true,
  };
}
/** F14 particles travelling along a polyline. */
export function diagramParticles(
  route: readonly Pt[],
  timeMs: number,
  o: { rate?: number; speed?: number; count?: number } = {},
) {
  const segs = route
    .slice(1)
    .map((p, i) => ({
      a: route[i]!,
      b: p,
      len: Math.hypot(p.x - route[i]!.x, p.y - route[i]!.y),
    }));
  const total = segs.reduce((s, x) => s + x.len, 0) || 1;
  const n = o.count ?? Math.max(1, Math.round(((o.rate ?? 1) * total) / 100));
  return Array.from({ length: n }, (_, k) => {
    let d =
      ((((timeMs / 1000) * (o.speed ?? 60) + (k * total) / n) % total) +
        total) %
      total;
    for (const s of segs) {
      if (d <= s.len) {
        const f = s.len ? d / s.len : 0;
        return { x: lerp(s.a.x, s.b.x, f), y: lerp(s.a.y, s.b.y, f) };
      }
      d -= s.len;
    }
    return route[route.length - 1]!;
  });
}
/** F15 resample two routes to the same point count and interpolate. */
export function diagramResample(route: readonly Pt[], n: number): Pt[] {
  const lens = route
      .slice(1)
      .map((p, i) => Math.hypot(p.x - route[i]!.x, p.y - route[i]!.y)),
    total = lens.reduce((a, b) => a + b, 0);
  if (!total || n < 2)
    return Array.from({ length: n }, () => ({ ...route[0]! }));
  return Array.from({ length: n }, (_, k) => {
    let d = (total * k) / (n - 1);
    for (let i = 0; i < lens.length; i++) {
      if (d <= lens[i]! + 1e-9) {
        const f = lens[i] ? d / lens[i]! : 0;
        return {
          x: lerp(route[i]!.x, route[i + 1]!.x, f),
          y: lerp(route[i]!.y, route[i + 1]!.y, f),
        };
      }
      d -= lens[i]!;
    }
    return { ...route[route.length - 1]! };
  });
}
export function diagramMorphRoute(
  from: readonly Pt[],
  to: readonly Pt[],
  t: number,
  samples = 24,
): Pt[] {
  const a = diagramResample(from, samples),
    b = diagramResample(to, samples);
  return a.map((p, i) => ({
    x: lerp(p.x, b[i]!.x, clamp01(t)),
    y: lerp(p.y, b[i]!.y, clamp01(t)),
  }));
}
/** F22 drag feedback: lifted state and drop-target highlight. */
export function diagramDragFeedback(
  dragging: boolean,
  over: { id: string; accepts: boolean } | null,
) {
  return {
    lifted: dragging,
    shadow: dragging ? 8 : 0,
    scale: dragging ? 1.03 : 1,
    dropTarget: over
      ? {
          id: over.id,
          state: over.accepts ? ('valid' as const) : ('invalid' as const),
        }
      : null,
  };
}
/** F23 status to visual treatment. */
export type DiagramStatus = 'ok' | 'warning' | 'error' | 'busy';
export function diagramStatusVisual(
  status: DiagramStatus,
  timeMs = 0,
  reducedMotion = false,
) {
  const base: Record<DiagramStatus, { token: string; badge: string }> = {
    ok: { token: 'success', badge: 'check' },
    warning: { token: 'warning', badge: 'alert' },
    error: { token: 'danger', badge: 'cross' },
    busy: { token: 'info', badge: 'spinner' },
  };
  const animated = !reducedMotion && (status === 'busy' || status === 'error');
  return {
    ...base[status],
    animated,
    rotation:
      status === 'busy' && !reducedMotion ? ((timeMs / 1000) * 360) % 360 : 0,
    shake: status === 'error' && !reducedMotion ? Math.sin(timeMs / 40) * 2 : 0,
  };
}
