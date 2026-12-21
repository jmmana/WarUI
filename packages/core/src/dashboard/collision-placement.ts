import type { LayoutItem, LayoutResult, CollisionConfig, Rect } from './collision-types.js';
import { sameRect, at, collides, byPosition, blocksCompaction } from './collision-geometry.js';

export function finish(
  items: readonly LayoutItem[],
  work: LayoutItem[],
  targetId?: string,
): LayoutResult {
  const moved = work
    .filter((item, index) => !sameRect(item, at(items, index)))
    .map((item) => item.id);
  return { items: work, moved, displaced: moved.filter((id) => id !== targetId) };
}


function place(
  work: readonly LayoutItem[],
  placed: readonly number[],
  item: LayoutItem,
  cfg: CollisionConfig,
): { x: number; y: number } {
  const hit = (x: number, y: number) =>
    placed
      .map((index) => at(work, index))
      .find((other) => collides({ ...item, x, y }, other, cfg));
  let y = item.y;
  for (let o = hit(item.x, y); o; o = hit(item.x, y)) y = o.y + o.h;
  const down = { x: item.x, y };
  const direction = cfg.pushDirection ?? 'down';
  if (direction === 'down' || y === item.y) return down;
  let x = item.x;
  for (let o = hit(x, item.y); o; o = hit(x, item.y)) x = o.x + o.w;
  if (x + item.w > cfg.columns) return down;
  return direction === 'right' || x - item.x < y - item.y
    ? { x, y: item.y }
    : down;
}


export function settle(
  work: LayoutItem[],
  cfg: CollisionConfig,
  pinned: ReadonlySet<number>,
): void {
  const placed = [...pinned];
  const rest = work
    .map((_, index) => index)
    .filter((index) => !pinned.has(index))
    .sort(byPosition(work));
  for (const index of rest) {
    const item = at(work, index);
    const to = place(work, placed, item, cfg);
    item.x = to.x;
    item.y = to.y;
    placed.push(index);
  }
}


/** Vertical compaction. With `only`, just that item floats up. */
export function compact(work: LayoutItem[], cfg: CollisionConfig, only?: number): void {
  const order = (only === undefined ? work.map((_, i) => i) : [only])
    .filter((index) => !at(work, index).static)
    .sort(byPosition(work));
  const placed = new Set(work.flatMap((o, i) => (o.static ? [i] : [])));
  for (const index of order) {
    const item = at(work, index);
    while (
      item.y > 0 &&
      !work.some(
        (other, j) =>
          j !== index &&
          (only !== undefined || placed.has(j)) &&
          blocksCompaction({ ...item, y: item.y - 1 }, other, cfg),
      )
    )
      item.y -= 1;
    placed.add(index);
  }
}


/**
 * Nearest valid position by Manhattan distance from the requested one. Ties go
 * to the smaller y, then the smaller x. The search is bounded by
 * `min(radius, columns + lowest bottom + requested y)`. That default bound
 * always contains a valid position (below every other item), so `undefined`
 * only happens when a smaller `radius` is supplied.
 */
export function nearestPosition(
  items: readonly LayoutItem[],
  id: string,
  rect: Rect,
  cfg: CollisionConfig,
  radius?: number,
): { x: number; y: number } | undefined {
  const base = items.find((item) => item.id === id);
  const probe: LayoutItem = { ...base, ...rect, id };
  const others = items.filter((item) => item.id !== id);
  const bottom = others.reduce((max, o) => Math.max(max, o.y + o.h), 0);
  const limit = Math.min(radius ?? Infinity, cfg.columns + bottom + rect.y);
  const free = (x: number, y: number) =>
    x >= 0 &&
    y >= 0 &&
    x + rect.w <= cfg.columns &&
    !others.some((o) => collides({ ...probe, x, y }, o, cfg));
  for (let d = 0; d <= limit; d += 1) {
    let best: { x: number; y: number } | undefined;
    for (let dy = -d; dy <= d; dy += 1) {
      const rem = d - Math.abs(dy);
      for (const dx of rem === 0 ? [0] : [-rem, rem]) {
        const x = rect.x + dx;
        const y = rect.y + dy;
        if (!free(x, y)) continue;
        if (!best || y < best.y || (y === best.y && x < best.x)) best = { x, y };
      }
    }
    if (best) return best;
  }
  return undefined;
}


/** Largest truncation of a resize (w' <= w, h' <= h); ties keep more width. */
export function nearestSize(
  work: readonly LayoutItem[],
  target: LayoutItem,
  rect: Rect,
  cfg: CollisionConfig,
): Rect | undefined {
  const others = work.filter((o) => o !== target);
  for (let cut = 1; cut <= rect.w + rect.h - 2; cut += 1) {
    for (let dw = 0; dw <= Math.min(cut, rect.w - 1); dw += 1) {
      const dh = cut - dw;
      if (dh > rect.h - 1) continue;
      const candidate = { x: rect.x, y: rect.y, w: rect.w - dw, h: rect.h - dh };
      if (!others.some((o) => collides({ ...target, ...candidate }, o, cfg)))
        return candidate;
    }
  }
  return undefined;
}
