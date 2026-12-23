import type { LayoutItem, CollisionConfig, Rect, LayoutResult } from './collision-types.js';
import { at, clamp, collides, byPosition } from './collision-geometry.js';
import { settle, compact, nearestSize, nearestPosition, finish } from './collision-placement.js';

/** Clamps a requested rectangle into the grid columns. */
function clampRequestedRect(requested: Rect, cfg: CollisionConfig, resize: boolean): Rect {
  const x0 = clamp(requested.x, 0, cfg.columns - 1);
  const w = clamp(requested.w, 1, resize ? cfg.columns - x0 : cfg.columns);
  return {
    x: resize ? x0 : clamp(requested.x, 0, cfg.columns - w),
    y: Math.max(0, requested.y),
    w,
    h: Math.max(1, requested.h),
  };
}

/** Builds the unchanged layout result for a change blocked by collisions. */
function rejectChange(items: readonly LayoutItem[], id: string, requested: Rect, list: readonly LayoutItem[]): LayoutResult {
  return {
    items: [...items],
    moved: [],
    displaced: [],
    rejected: {
      id,
      requested,
      reason: 'collision',
      blockers: list.map((o) => o.id),
    },
  };
}

function change(
  items: readonly LayoutItem[],
  cfg: CollisionConfig,
  id: string,
  requested: Rect,
  kind: 'move' | 'resize',
): LayoutResult {
  const index = items.findIndex((item) => item.id === id);
  if (index < 0) throw new RangeError(`Unknown item: ${id}`);
  for (const value of [requested.x, requested.y, requested.w, requested.h])
    if (!Number.isInteger(value))
      throw new RangeError('Layout coordinates must be integers');
  const work = items.map((item) => ({ ...item }));
  const target = at(work, index);
  const resize = kind === 'resize';
  const rect = clampRequestedRect(requested, cfg, resize);
  const blockers = work.filter(
    (o) => o !== target && collides({ ...target, ...rect }, o, cfg),
  );
  const reject = (list: readonly LayoutItem[]): LayoutResult =>
    rejectChange(items, id, requested, list);

  if ((cfg.collisionMode ?? 'push') === 'push') {
    const fixed = blockers.filter((o) => o.static);
    if (fixed.length > 0) return reject(fixed);
    Object.assign(target, rect);
    settle(
      work,
      cfg,
      new Set(work.flatMap((o, i) => (o.static || i === index ? [i] : []))),
    );
    if (cfg.compact === 'vertical') compact(work, cfg);
  } else {
    let final: Rect | undefined = blockers.length === 0 ? rect : undefined;
    if (!final && cfg.blockBehavior === 'nearest') {
      if (resize) final = nearestSize(work, target, rect, cfg);
      else {
        const to = nearestPosition(work, id, rect, cfg, cfg.nearestRadius);
        if (to) final = { ...rect, ...to };
      }
    }
    if (!final) return reject(blockers);
    Object.assign(target, final);
    if (cfg.compact === 'vertical') compact(work, cfg, index);
  }
  return finish(items, work, id);
}


export function moveLayoutItem(
  items: readonly LayoutItem[],
  cfg: CollisionConfig,
  id: string,
  x: number,
  y: number,
): LayoutResult {
  const target = items.find((item) => item.id === id);
  if (!target) throw new RangeError(`Unknown item: ${id}`);
  return change(items, cfg, id, { x, y, w: target.w, h: target.h }, 'move');
}


export function resizeLayoutItem(
  items: readonly LayoutItem[],
  cfg: CollisionConfig,
  id: string,
  w: number,
  h: number,
): LayoutResult {
  const target = items.find((item) => item.id === id);
  if (!target) throw new RangeError(`Unknown item: ${id}`);
  return change(items, cfg, id, { x: target.x, y: target.y, w, h }, 'resize');
}


/**
 * Resolves overlaps that stopped being allowed, using the active collision
 * mode. Push: earlier items in (y, x) order stay and later ones are pushed.
 * Block: only items that collide with an earlier item move, to their nearest
 * valid position. `lastId` (the item whose permission was revoked) is
 * processed last, so it is the one that moves.
 */
export function resolveOverlaps(
  items: readonly LayoutItem[],
  cfg: CollisionConfig,
  lastId?: string,
): LayoutResult {
  const work = items.map((item) => ({ ...item }));
  const statics = new Set(work.flatMap((o, i) => (o.static ? [i] : [])));
  if ((cfg.collisionMode ?? 'push') === 'push') settle(work, cfg, statics);
  else {
    const order = work
      .map((_, i) => i)
      .filter((i) => !statics.has(i))
      .sort(byPosition(work));
    const last = work.findIndex((o) => o.id === lastId);
    const sequence = [
      ...order.filter((i) => i !== last),
      ...(order.includes(last) ? [last] : []),
    ];
    const settled = new Set(statics);
    for (const index of sequence) {
      const item = at(work, index);
      const others = work.filter((_, j) => settled.has(j));
      if (others.some((o) => collides(item, o, cfg))) {
        const to = nearestPosition([...others, item], item.id, item, cfg);
        if (to) {
          item.x = to.x;
          item.y = to.y;
        }
      }
      settled.add(index);
    }
  }
  return finish(items, work);
}
