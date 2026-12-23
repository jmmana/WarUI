
/**
 * Dashboard collision modes (DASH-A01-F16, F17, F18).
 *
 * Framework-free and DOM-free. All layout functions are pure: they take an item
 * list and return a new one. `CollisionLayout` wraps them with events.
 *
 * Push algorithm (F16). The changed item and every `static` item are pinned
 * and keep their positions. Every other item is visited once, in (y, x, input
 * index) order. Each is moved the minimum distance needed to clear the items
 * already placed:
 *   - 'down': the smallest y' >= y with no collision.
 *   - 'right': the smallest x' >= x with no collision. If it would pass the grid
 *     edge, the item falls back to 'down'.
 *   - 'auto': the smaller of the two moves. Ties go to 'down'.
 * Cascades happen because an item that was pushed is already placed when the
 * later items are visited.
 *
 * Termination proof sketch. There are n items and each is placed exactly once.
 * Inside a placement, the search key (y' or x') strictly increases at every
 * step, because a colliding item always ends beyond the current key. Each
 * placed item can cause at most one such step, so the search needs at most n
 * steps. The whole resolution therefore takes at most n * n steps and cannot
 * loop.
 */

export type CollisionMode = 'push' | 'block';

export type PushDirection = 'down' | 'right' | 'auto';

export type BlockBehavior = 'reject' | 'nearest';


export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}


export interface LayoutItem extends Rect {
  id: string;
  label?: string;
  /** Never displaced by pushes or compaction. */
  static?: boolean;
  allowOverlap?: boolean;
  z?: number;
}


export interface CollisionConfig {
  columns: number;
  /** Default 'push'. */
  collisionMode?: CollisionMode;
  /** Default 'down'. */
  pushDirection?: PushDirection;
  /** Default 'reject'. */
  blockBehavior?: BlockBehavior;
  /** Global overlap allowance. */
  allowOverlap?: boolean;
  /** Default 'none'. */
  compact?: 'vertical' | 'none';
  /** Maximum Manhattan radius searched by 'nearest'. Default: unbounded. */
  nearestRadius?: number;
}


export interface ChangeRejected {
  id: string;
  requested: Rect;
  reason: 'collision';
  blockers: string[];
}


export interface LayoutResult {
  items: LayoutItem[];
  /** Ids whose rectangle changed, in input order (includes the target). */
  moved: string[];
  /** `moved` without the target of the operation. */
  displaced: string[];
  rejected?: ChangeRejected;
}


export interface LayoutChange {
  items: LayoutItem[];
  moved: string[];
  displaced: string[];
}


export interface CollisionEvents {
  layoutChange: LayoutChange;
  changeRejected: ChangeRejected;
}
