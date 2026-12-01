/**
 * Static (pinned) items as collision obstacles (DASH-A01-F19).
 *
 * Framework-free and DOM-free; every function is pure.
 *
 * Static vs locked:
 * - `static` items are obstacles. They never move or resize during any
 *   resolution (push, compaction, overlap resolution), and nothing can displace
 *   them. Other items compact around them and jump past them.
 * - `locked` items only refuse direct user move commands. They are not
 *   obstacles: a push or compaction caused by another item may still displace
 *   them.
 * - A `static` item is also not user-movable, so its move command is disabled.
 *
 * Obstacle semantics. The existing push and compaction passes already pin
 * `static` items. This module adds three things on top:
 * 1. `normalizeStaticItems` clamps static items that lie outside the grid once,
 *    at load, and warns about static items that overlap each other. Their
 *    coordinates stay frozen afterwards.
 * 2. `moveWithStatics` relocates a move that targets a static item. In 'push'
 *    mode the item jumps to the first free position past the obstacle (same
 *    direction rules as `pushDirection`). In 'block' mode the existing
 *    `blockBehavior` ('reject' or 'nearest') applies.
 * 3. `isUserMovable` lets a UI disable move commands for pinned items.
 *
 * Termination: each jump step strictly increases y (or x) to the far edge of a
 * colliding static item, so at most one step per static item is needed.
 */
import {
  collides,
  moveLayoutItem,
  type ChangeRejected,
  type CollisionConfig,
  type LayoutItem,
  type Rect,
} from './collision-modes.js';

export interface PinnableItem extends LayoutItem {
  /** Refuses direct user moves, but may still be displaced by pushes. */
  locked?: boolean;
}

export interface PinnedRejection {
  id: string;
  reason: 'pinned';
}

export interface StaticMoveResult {
  items: PinnableItem[];
  moved: string[];
  displaced: string[];
  rejected?: ChangeRejected | PinnedRejection;
  /** Set when the requested position hit a static item and was relocated. */
  relocatedTo?: { x: number; y: number };
}

export interface StaticNormalization {
  items: PinnableItem[];
  warnings: string[];
}

const clamp = (value: number, low: number, high: number) =>
  Math.min(Math.max(value, low), high);

const consoleWarn = (message: string): void => {
  (globalThis as { console?: { warn(m: string): void } }).console?.warn(message);
};

/** False for static and locked items: their move commands are disabled. */
export function isUserMovable(
  item: Pick<PinnableItem, 'static' | 'locked'>,
): boolean {
  return item.static !== true && item.locked !== true;
}

/**
 * Normalizes static items once at load. Out-of-bounds static items are clamped
 * into the grid. Overlapping static items are kept as they are and reported.
 * Warnings are returned and also passed to `warn` (default: console.warn).
 */
export function normalizeStaticItems(
  items: readonly PinnableItem[],
  cfg: Pick<CollisionConfig, 'columns' | 'allowOverlap'>,
  warn: (message: string) => void = consoleWarn,
): StaticNormalization {
  const warnings: string[] = [];
  const out = items.map((item): PinnableItem => {
    if (item.static !== true) return { ...item };
    const w = clamp(item.w, 1, cfg.columns);
    const next: PinnableItem = {
      ...item,
      w,
      h: Math.max(1, item.h),
      x: clamp(item.x, 0, cfg.columns - w),
      y: Math.max(0, item.y),
    };
    if (
      next.x !== item.x ||
      next.y !== item.y ||
      next.w !== item.w ||
      next.h !== item.h
    ) {
      warnings.push(
        `Static item "${item.id}" was outside the grid and was normalized to ` +
          `(${next.x}, ${next.y}, ${next.w}x${next.h}).`,
      );
    }
    return next;
  });
  const statics = out.filter((item) => item.static === true);
  statics.forEach((a, index) => {
    for (const b of statics.slice(index + 1)) {
      if (collides(a, b, cfg))
        warnings.push(
          `Static items "${a.id}" and "${b.id}" overlap; their positions are kept.`,
        );
    }
  });
  for (const message of warnings) warn(message);
  return { items: out, warnings };
}

/** First free position past the static items, following `pushDirection`. */
function jump(
  items: readonly PinnableItem[],
  cfg: CollisionConfig,
  target: PinnableItem,
  rect: Rect,
): { x: number; y: number } {
  const statics = items.filter((o) => o.static === true && o.id !== target.id);
  const hit = (x: number, y: number) =>
    statics.find((o) => collides({ ...target, ...rect, x, y }, o, cfg));
  let y = rect.y;
  for (let o = hit(rect.x, y); o; o = hit(rect.x, y)) y = o.y + o.h;
  const down = { x: rect.x, y };
  const direction = cfg.pushDirection ?? 'down';
  if (direction === 'down' || y === rect.y) return down;
  let x = rect.x;
  for (let o = hit(x, rect.y); o; o = hit(x, rect.y)) x = o.x + o.w;
  if (x + rect.w > cfg.columns) return down;
  return direction === 'right' || x - rect.x < y - rect.y
    ? { x, y: rect.y }
    : down;
}

/**
 * Moves an item like `moveLayoutItem`, with static items as obstacles.
 * - Static and locked items are rejected with reason 'pinned'.
 * - In 'push' mode, a request onto a static item is relocated to the first free
 *   position past it (the obstacle never moves) and `relocatedTo` is set.
 * - In 'block' mode the request goes straight to `moveLayoutItem`, so
 *   `blockBehavior` decides (reject or nearest valid position).
 */
export function moveWithStatics(
  items: readonly PinnableItem[],
  cfg: CollisionConfig,
  id: string,
  x: number,
  y: number,
): StaticMoveResult {
  const target = items.find((item) => item.id === id);
  if (!target) throw new RangeError(`Unknown item: ${id}`);
  if (!isUserMovable(target)) {
    return {
      items: [...items],
      moved: [],
      displaced: [],
      rejected: { id, reason: 'pinned' },
    };
  }
  if (
    (cfg.collisionMode ?? 'push') !== 'push' ||
    !Number.isInteger(x) ||
    !Number.isInteger(y)
  ) {
    return moveLayoutItem(items, cfg, id, x, y);
  }
  const w = clamp(target.w, 1, cfg.columns);
  const rect: Rect = {
    x: clamp(x, 0, cfg.columns - w),
    y: Math.max(0, y),
    w,
    h: Math.max(1, target.h),
  };
  const blocked = items.some(
    (o) =>
      o.static === true &&
      o.id !== id &&
      collides({ ...target, ...rect }, o, cfg),
  );
  if (!blocked) return moveLayoutItem(items, cfg, id, x, y);
  const to = jump(items, cfg, target, rect);
  const result = moveLayoutItem(items, cfg, id, to.x, to.y);
  return result.rejected ? result : { ...result, relocatedTo: to };
}