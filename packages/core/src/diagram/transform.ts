/** Pure geometry for direct manipulation: marquee, lasso, resize, rotate, guides. */
export interface TRect { x: number; y: number; width: number; height: number }
export interface TPoint { x: number; y: number }

export type ResizeHandle = 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw';
export const RESIZE_HANDLES: readonly ResizeHandle[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];

export function normalizeRect(a: TPoint, b: TPoint): TRect {
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(a.x - b.x), height: Math.abs(a.y - b.y) };
}

export function rectsIntersect(a: TRect, b: TRect): boolean {
  return a.x <= b.x + b.width && b.x <= a.x + a.width && a.y <= b.y + b.height && b.y <= a.y + a.height;
}

export function rectContains(outer: TRect, inner: TRect): boolean {
  return inner.x >= outer.x && inner.y >= outer.y && inner.x + inner.width <= outer.x + outer.width && inner.y + inner.height <= outer.y + outer.height;
}

/** Ids of rects hit by a marquee; `contain` needs full enclosure. */
export function marqueeSelect(items: readonly (TRect & { id: string })[], marquee: TRect, mode: 'intersect' | 'contain' = 'intersect'): string[] {
  return items.filter((i) => (mode === 'contain' ? rectContains(marquee, i) : rectsIntersect(marquee, i))).map((i) => i.id);
}

export function pointInPolygon(p: TPoint, poly: readonly TPoint[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!, b = poly[j]!;
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

/** Lasso hits: an item is selected when its centre lies inside the polygon. */
export function lassoSelect(items: readonly (TRect & { id: string })[], poly: readonly TPoint[]): string[] {
  if (poly.length < 3) return [];
  return items.filter((i) => pointInPolygon({ x: i.x + i.width / 2, y: i.y + i.height / 2 }, poly)).map((i) => i.id);
}

/** Simplifies a freehand path by dropping points closer than `minDistance`. */
export function simplifyLasso(points: readonly TPoint[], minDistance = 3): TPoint[] {
  const out: TPoint[] = [];
  for (const p of points) {
    const last = out[out.length - 1];
    if (!last || Math.hypot(p.x - last.x, p.y - last.y) >= minDistance) out.push(p);
  }
  return out;
}

export interface ResizeOptions {
  minWidth?: number; minHeight?: number; maxWidth?: number; maxHeight?: number;
  keepAspect?: boolean; fromCenter?: boolean; snap?: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const snapTo = (v: number, s: number) => (s > 0 ? Math.round(v / s) * s : v);

/** Resizes `rect` by dragging `handle` by (dx, dy) in model space. */
export function resizeRect(rect: TRect, handle: ResizeHandle, dx: number, dy: number, o: ResizeOptions = {}): TRect {
  const minW = o.minWidth ?? 1, minH = o.minHeight ?? 1;
  const maxW = o.maxWidth ?? Infinity, maxH = o.maxHeight ?? Infinity;
  const sx = handle.includes('e') ? 1 : handle.includes('w') ? -1 : 0;
  const sy = handle.includes('s') ? 1 : handle.includes('n') ? -1 : 0;
  const k = o.fromCenter ? 2 : 1;
  let w = rect.width + sx * dx * k;
  let h = rect.height + sy * dy * k;
  if (o.snap) { if (sx) w = snapTo(w, o.snap); if (sy) h = snapTo(h, o.snap); }
  if (o.keepAspect && rect.width > 0 && rect.height > 0) {
    const ratio = rect.width / rect.height;
    if (sx && sy) { if (Math.abs(w / rect.width - 1) >= Math.abs(h / rect.height - 1)) h = w / ratio; else w = h * ratio; }
    else if (sx) h = w / ratio;
    else w = h * ratio;
  }
  let lo = { w: minW, h: minH }, hi = { w: maxW, h: maxH };
  if (o.keepAspect && rect.height > 0) {
    const ratio = rect.width / rect.height;
    lo = { w: Math.max(minW, minH * ratio), h: Math.max(minH, minW / ratio) };
    hi = { w: Math.min(maxW, maxH * ratio), h: Math.min(maxH, maxW / ratio) };
  }
  w = clamp(w, lo.w, hi.w); h = clamp(h, lo.h, hi.h);
  let x = rect.x, y = rect.y;
  if (o.fromCenter) { x = rect.x + (rect.width - w) / 2; y = rect.y + (rect.height - h) / 2; }
  else { if (sx < 0) x = rect.x + rect.width - w; if (sy < 0) y = rect.y + rect.height - h; }
  return { x, y, width: w, height: h };
}

/** Centre of a handle on the rect border. */
export function handlePoint(rect: TRect, handle: ResizeHandle): TPoint {
  const x = handle.includes('w') ? rect.x : handle.includes('e') ? rect.x + rect.width : rect.x + rect.width / 2;
  const y = handle.includes('n') ? rect.y : handle.includes('s') ? rect.y + rect.height : rect.y + rect.height / 2;
  return { x, y };
}

export function handleLabel(handle: ResizeHandle): string {
  const names = { n: 'north', s: 'south', e: 'east', w: 'west' } as const;
  return `Resize ${handle.split('').map((c) => names[c as 'n']).join('-')}`;
}

export function handleCursor(handle: ResizeHandle): string {
  return `${handle}-resize`;
}

/** Angle in degrees (0 = up, clockwise) from the rect centre to a point. */
export function angleToPoint(rect: TRect, p: TPoint): number {
  const cx = rect.x + rect.width / 2, cy = rect.y + rect.height / 2;
  return normalizeAngle((Math.atan2(p.y - cy, p.x - cx) * 180) / Math.PI + 90);
}

export function normalizeAngle(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export function snapAngle(deg: number, step: number): number {
  return step > 0 ? normalizeAngle(Math.round(deg / step) * step) : normalizeAngle(deg);
}

export function rotatePoint(p: TPoint, center: TPoint, deg: number): TPoint {
  const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  const x = p.x - center.x, y = p.y - center.y;
  return { x: center.x + x * c - y * s, y: center.y + x * s + y * c };
}

/** Axis-aligned bounds of a rotated rect. */
export function rotatedBounds(rect: TRect, deg: number): TRect {
  const c = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  const pts = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => rotatePoint({ x: rect.x + a! * rect.width, y: rect.y + b! * rect.height }, c, deg));
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  return { x: Math.min(...xs), y: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
}

export function unionRect(rects: readonly TRect[]): TRect | undefined {
  if (!rects.length) return undefined;
  const x = Math.min(...rects.map((r) => r.x)), y = Math.min(...rects.map((r) => r.y));
  return { x, y, width: Math.max(...rects.map((r) => r.x + r.width)) - x, height: Math.max(...rects.map((r) => r.y + r.height)) - y };
}

/** Scales every rect so the union moves from `from` to `to`. */
export function transformGroup<T extends TRect>(items: readonly T[], from: TRect, to: TRect): T[] {
  const sx = from.width ? to.width / from.width : 1, sy = from.height ? to.height / from.height : 1;
  return items.map((i) => ({ ...i, x: to.x + (i.x - from.x) * sx, y: to.y + (i.y - from.y) * sy, width: i.width * sx, height: i.height * sy }));
}

export interface AlignGuide { axis: 'x' | 'y'; position: number; from: number; to: number }

/** Snap offsets and guide lines aligning `moving` edges/centres to `others` within `threshold`. */
export function alignmentGuides(moving: TRect, others: readonly TRect[], threshold = 5): { dx: number; dy: number; guides: AlignGuide[] } {
  const mx = [moving.x, moving.x + moving.width / 2, moving.x + moving.width];
  const my = [moving.y, moving.y + moving.height / 2, moving.y + moving.height];
  let best = { dx: 0, dy: 0, ex: threshold + 1, ey: threshold + 1 };
  for (const o of others) {
    for (const t of [o.x, o.x + o.width / 2, o.x + o.width]) for (const m of mx) if (Math.abs(t - m) < best.ex) best = { ...best, dx: t - m, ex: Math.abs(t - m) };
    for (const t of [o.y, o.y + o.height / 2, o.y + o.height]) for (const m of my) if (Math.abs(t - m) < best.ey) best = { ...best, dy: t - m, ey: Math.abs(t - m) };
  }
  const dx = best.ex <= threshold ? best.dx : 0, dy = best.ey <= threshold ? best.dy : 0;
  const snapped = { ...moving, x: moving.x + dx, y: moving.y + dy };
  const guides: AlignGuide[] = [];
  for (const o of others) {
    for (const t of [o.x, o.x + o.width / 2, o.x + o.width]) for (const m of [snapped.x, snapped.x + snapped.width / 2, snapped.x + snapped.width])
      if (best.ex <= threshold && Math.abs(t - m) < 0.001) guides.push({ axis: 'x', position: t, from: Math.min(o.y, snapped.y), to: Math.max(o.y + o.height, snapped.y + snapped.height) });
    for (const t of [o.y, o.y + o.height / 2, o.y + o.height]) for (const m of [snapped.y, snapped.y + snapped.height / 2, snapped.y + snapped.height])
      if (best.ey <= threshold && Math.abs(t - m) < 0.001) guides.push({ axis: 'y', position: t, from: Math.min(o.x, snapped.x), to: Math.max(o.x + o.width, snapped.x + snapped.width) });
  }
  return { dx, dy, guides };
}

/** Hit radius of a handle: larger for touch and pen. */
export function handleHitSize(visual: number, pointerType: string, touchSize = 44): number {
  return pointerType === 'touch' || pointerType === 'pen' ? Math.max(visual, touchSize) : visual;
}
