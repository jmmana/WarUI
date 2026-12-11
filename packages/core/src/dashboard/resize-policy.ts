export type DashboardResizeHandle = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';
export const dashboardAllResizeHandles: readonly DashboardResizeHandle[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** F01 + F02: new rect after dragging `handle` by a cell delta. */
export function dashboardResizeRect(
  origin: Box,
  handle: DashboardResizeHandle,
  dx: number,
  dy: number,
): Box {
  let { x, y, w, h } = origin;
  if (handle.includes('e')) w += dx;
  if (handle.includes('s')) h += dy;
  if (handle.includes('w')) {
    x += dx;
    w -= dx;
  }
  if (handle.includes('n')) {
    y += dy;
    h -= dy;
  }
  if (w < 1) {
    if (handle.includes('w')) x -= 1 - w;
    w = 1;
  }
  if (h < 1) {
    if (handle.includes('n')) y -= 1 - h;
    h = 1;
  }
  return { x: Math.max(0, x), y: Math.max(0, y), w, h };
}

/** F03: handles enabled for a panel. */
export function dashboardEnabledHandles(
  panel: { resizable?: boolean; static?: boolean; handles?: readonly DashboardResizeHandle[] },
): readonly DashboardResizeHandle[] {
  if (panel.static || panel.resizable === false) return [];
  return panel.handles ?? dashboardAllResizeHandles;
}

/** F04: clamp size in cells. */
export function dashboardClampCells(
  size: { w: number; h: number },
  limits: { minW?: number; maxW?: number; minH?: number; maxH?: number },
) {
  const c = (v: number, lo = 1, hi = Number.POSITIVE_INFINITY) => Math.min(Math.max(v, lo), hi);
  return { w: c(size.w, limits.minW, limits.maxW), h: c(size.h, limits.minH, limits.maxH) };
}

/** F05: convert pixel limits to cell limits for a geometry. */
export function dashboardPixelLimitsToCells(
  limits: { minWidth?: number; maxWidth?: number; minHeight?: number; maxHeight?: number },
  cell: { width: number; height: number; gapX: number; gapY: number },
) {
  const span = (px: number, size: number, gap: number, up: boolean) => {
    const n = (px + gap) / (size + gap);
    return Math.max(1, up ? Math.ceil(n) : Math.floor(n));
  };
  return {
    minW: limits.minWidth === undefined ? undefined : span(limits.minWidth, cell.width, cell.gapX, true),
    maxW: limits.maxWidth === undefined ? undefined : span(limits.maxWidth, cell.width, cell.gapX, false),
    minH: limits.minHeight === undefined ? undefined : span(limits.minHeight, cell.height, cell.gapY, true),
    maxH: limits.maxHeight === undefined ? undefined : span(limits.maxHeight, cell.height, cell.gapY, false),
  };
}

/** F06: what is drawn while resizing. */
export function dashboardResizePreview(mode: 'placeholder' | 'live') {
  return { liveContent: mode === 'live', showPlaceholder: mode === 'placeholder', rerenderEvery: mode === 'live' ? 'frame' : 'release' };
}

/** F07: snap behaviour. */
export function dashboardResizeSnap(
  cells: number,
  mode: 'release' | 'continuous' | 'free',
  phase: 'during' | 'release',
): number {
  if (mode === 'free') return phase === 'release' ? Math.max(1, Math.round(cells)) : cells;
  if (mode === 'release') return phase === 'release' ? Math.max(1, Math.round(cells)) : cells;
  return Math.max(1, Math.round(cells));
}

/** F08: resize lifecycle with veto on before-events. */
export function dashboardCreateResizeEvents() {
  const fns = new Map<string, Array<(p: Record<string, unknown>) => boolean | void>>();
  return {
    on(name: 'beforeResizeStart' | 'resizeStart' | 'resize' | 'beforeResizeEnd' | 'resizeEnd' | 'resizeCancel', fn: (p: Record<string, unknown>) => boolean | void) {
      fns.set(name, [...(fns.get(name) ?? []), fn]);
    },
    emit(name: string, payload: Record<string, unknown>): boolean {
      let ok = true;
      for (const fn of fns.get(name) ?? []) if (fn(payload) === false && name.startsWith('before')) ok = false;
      return ok;
    },
  };
}

/** F09: revert result after Escape. */
export function dashboardResizeCancel(origin: Box, _current: Box): Box {
  return { ...origin };
}

/** F10 + F11 + F12: neighbour reflow strategy outcome for one neighbour. */
export function dashboardNeighbourReaction(
  strategy: 'push' | 'shrink' | 'swap' | 'block',
  neighbour: { static?: boolean; locked?: boolean },
  overlaps: boolean,
): 'none' | 'push' | 'shrink' | 'swap' | 'reject' {
  if (!overlaps) return 'none';
  if (neighbour.static || neighbour.locked) return 'reject';
  return strategy === 'block' ? 'reject' : strategy;
}

/** F10: compact panels upward (vertical compaction). */
export function dashboardCompactVertical<T extends Box & { id: string }>(items: readonly T[]): T[] {
  const placed: T[] = [];
  for (const it of [...items].sort((a, b) => a.y - b.y || a.x - b.x)) {
    let y = 0;
    while (placed.some((p) => p.x < it.x + it.w && it.x < p.x + p.w && p.y < y + it.h && y < p.y + p.h)) y += 1;
    placed.push({ ...it, y });
  }
  return items.map((i) => placed.find((p) => p.id === i.id)!);
}

/** F13: keep an aspect ratio (w / h). */
export function dashboardKeepAspect(size: { w: number; h: number }, ratio: number, anchor: 'w' | 'h' = 'w') {
  if (!(ratio > 0)) return size;
  return anchor === 'w'
    ? { w: size.w, h: Math.max(1, Math.round(size.w / ratio)) }
    : { w: Math.max(1, Math.round(size.h * ratio)), h: size.h };
}

/** F14: modifier keys. */
export function dashboardResizeModifiers(
  origin: Box,
  next: Box,
  mods: { shift?: boolean; alt?: boolean },
): Box {
  let out = next;
  if (mods.shift) {
    const ratio = origin.w / origin.h;
    const k = dashboardKeepAspect(out, ratio, 'w');
    out = { ...out, ...k };
  }
  if (mods.alt) {
    const dw = out.w - origin.w;
    const dh = out.h - origin.h;
    out = { x: Math.max(0, origin.x - dw), y: Math.max(0, origin.y - dh), w: origin.w + dw * 2, h: origin.h + dh * 2 };
  }
  return out;
}

/** F15: whether handles are visible. */
export function dashboardHandleVisibility(
  mode: 'always' | 'hover' | 'focus' | 'never',
  state: { hover?: boolean; focus?: boolean; touch?: boolean },
): boolean {
  if (mode === 'never') return false;
  if (mode === 'always') return true;
  if (state.touch) return true;
  return mode === 'hover' ? Boolean(state.hover || state.focus) : Boolean(state.focus);
}

/** F16: custom handle template resolution. */
export function dashboardResolveHandle(
  handle: DashboardResizeHandle,
  custom: Partial<Record<DashboardResizeHandle | 'default', string>> = {},
): string {
  return custom[handle] ?? custom.default ?? '';
}

/** F17: hit area size, larger for touch. */
export function dashboardHandleHitArea(pointerType: string, base = 8): number {
  return pointerType === 'touch' ? Math.max(base, 24) : base;
}

/** F18: keyboard resize. */
export function dashboardKeyboardResize(size: { w: number; h: number }, key: string, step = 1) {
  const d = key === 'ArrowRight' ? [step, 0] : key === 'ArrowLeft' ? [-step, 0] : key === 'ArrowDown' ? [0, step] : key === 'ArrowUp' ? [0, -step] : [0, 0];
  return { w: Math.max(1, size.w + d[0]!), h: Math.max(1, size.h + d[1]!) };
}

/** F19: dimension overlay label. */
export function dashboardDimensionLabel(size: { w: number; h: number }, unit: 'cells' | 'px' = 'cells', px?: { width: number; height: number }): string {
  return unit === 'px' && px ? `${Math.round(px.width)} x ${Math.round(px.height)} px` : `${size.w} x ${size.h}`;
}

/** F20: snap an edge to the nearest neighbour edge within a threshold. */
export function dashboardSnapToEdges(
  value: number,
  edges: readonly number[],
  threshold = 1,
): { value: number; guide: number | null } {
  let best: number | null = null;
  for (const e of edges) if (Math.abs(e - value) <= threshold && (best === null || Math.abs(e - value) < Math.abs(best - value))) best = e;
  return best === null ? { value, guide: null } : { value: best, guide: best };
}

/** F21: programmatic resize with validation. */
export function dashboardResizeTo(
  panel: Box,
  size: { w: number; h: number },
  limits: { minW?: number; maxW?: number; minH?: number; maxH?: number; columns: number },
): { ok: boolean; rect: Box } {
  const c = dashboardClampCells(size, { ...limits, maxW: Math.min(limits.maxW ?? limits.columns, limits.columns - panel.x) });
  return { ok: c.w === size.w && c.h === size.h, rect: { ...panel, ...c } };
}

/** F22: limits for the active breakpoint. */
export function dashboardBreakpointLimits(
  base: { minW?: number; maxW?: number; minH?: number; maxH?: number },
  perBreakpoint: Record<string, { minW?: number; maxW?: number; minH?: number; maxH?: number }> | undefined,
  breakpoint: string,
) {
  return { ...base, ...(perBreakpoint?.[breakpoint] ?? {}) };
}

/** F23: notify content only when its size changed. */
export function dashboardCreateResizeNotifier(notify: (size: { w: number; h: number }) => void) {
  let last = '';
  return (size: { w: number; h: number }): boolean => {
    const k = `${size.w}x${size.h}`;
    if (k === last) return false;
    last = k;
    notify(size);
    return true;
  };
}

/** F24: resize history with undo and redo. */
export function dashboardCreateResizeHistory<T>(limit = 50) {
  const past: T[] = [];
  let future: T[] = [];
  return {
    push(state: T) {
      past.push(state);
      if (past.length > limit) past.shift();
      future = [];
    },
    undo(current: T): T | undefined {
      const prev = past.pop();
      if (prev !== undefined) future.push(current);
      return prev;
    },
    redo(current: T): T | undefined {
      const next = future.pop();
      if (next !== undefined) past.push(current);
      return next;
    },
    canUndo: () => past.length > 0,
    canRedo: () => future.length > 0,
  };
}

/** F25: resize every selected panel by the same cell delta. */
export function dashboardGroupResize<T extends Box & { id: string }>(
  items: readonly T[],
  selected: ReadonlySet<string>,
  dw: number,
  dh: number,
): T[] {
  return items.map((i) => (selected.has(i.id) ? { ...i, w: Math.max(1, i.w + dw), h: Math.max(1, i.h + dh) } : i));
}

/** F26: pointer delta to cell delta in scaled, RTL, scrolled containers. */
export function dashboardResizeDeltaToCells(
  deltaPx: { x: number; y: number },
  cell: { width: number; height: number },
  opts: { scale?: number; rtl?: boolean; scroll?: { x: number; y: number }; startScroll?: { x: number; y: number } } = {},
): { dx: number; dy: number } {
  const s = opts.scale && opts.scale > 0 ? opts.scale : 1;
  const sx = (opts.scroll?.x ?? 0) - (opts.startScroll?.x ?? 0);
  const sy = (opts.scroll?.y ?? 0) - (opts.startScroll?.y ?? 0);
  const px = (deltaPx.x + sx) / s;
  const py = (deltaPx.y + sy) / s;
  return { dx: Math.round((opts.rtl ? -px : px) / cell.width), dy: Math.round(py / cell.height) };
}
