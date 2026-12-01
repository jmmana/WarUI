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

function at<T>(list: readonly T[], index: number): T {
  const value = list[index];
  if (value === undefined) throw new RangeError(`Missing entry ${index}`);
  return value;
}

const clamp = (value: number, low: number, high: number) =>
  Math.min(Math.max(value, low), high);

function intersects(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
  );
}

/** Pairwise overlap permission (F18): global flag, or either item's flag. */
export function overlapAllowed(
  a: Pick<LayoutItem, 'allowOverlap'>,
  b: Pick<LayoutItem, 'allowOverlap'>,
  cfg: Pick<CollisionConfig, 'allowOverlap'>,
): boolean {
  return (
    cfg.allowOverlap === true || a.allowOverlap === true || b.allowOverlap === true
  );
}

/** True when two different items intersect and the overlap is not allowed. */
export function collides(
  a: LayoutItem,
  b: LayoutItem,
  cfg: Pick<CollisionConfig, 'allowOverlap'>,
): boolean {
  return a.id !== b.id && intersects(a, b) && !overlapAllowed(a, b, cfg);
}

/** Compaction is stricter: only two overlap-allowed items ignore each other. */
function blocksCompaction(
  a: LayoutItem,
  b: LayoutItem,
  cfg: Pick<CollisionConfig, 'allowOverlap'>,
): boolean {
  return (
    intersects(a, b) &&
    cfg.allowOverlap !== true &&
    !(a.allowOverlap === true && b.allowOverlap === true)
  );
}

const byPosition = (work: readonly LayoutItem[]) => (i: number, j: number) =>
  at(work, i).y - at(work, j).y || at(work, i).x - at(work, j).x || i - j;

const sameRect = (a: Rect, b: Rect) =>
  a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;

function finish(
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

function settle(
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
function compact(work: LayoutItem[], cfg: CollisionConfig, only?: number): void {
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
function nearestSize(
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
  const x0 = clamp(requested.x, 0, cfg.columns - 1);
  const w = clamp(requested.w, 1, resize ? cfg.columns - x0 : cfg.columns);
  const rect: Rect = {
    x: resize ? x0 : clamp(requested.x, 0, cfg.columns - w),
    y: Math.max(0, requested.y),
    w,
    h: Math.max(1, requested.h),
  };
  const blockers = work.filter(
    (o) => o !== target && collides({ ...target, ...rect }, o, cfg),
  );
  const reject = (list: readonly LayoutItem[]): LayoutResult => ({
    items: [...items],
    moved: [],
    displaced: [],
    rejected: {
      id,
      requested,
      reason: 'collision',
      blockers: list.map((o) => o.id),
    },
  });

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

/** Render order: (z, then input index). Does not reorder the input list. */
export function renderOrder(items: readonly LayoutItem[]): LayoutItem[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => (a.item.z ?? 0) - (b.item.z ?? 0) || a.index - b.index)
    .map((entry) => entry.item);
}

/** Reading and focus order: (y, x, input index), independent of z. */
export function focusOrder(items: readonly LayoutItem[]): LayoutItem[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort(
      (a, b) =>
        a.item.y - b.item.y || a.item.x - b.item.x || a.index - b.index,
    )
    .map((entry) => entry.item);
}

function requireItem(items: readonly LayoutItem[], id: string): void {
  if (!items.some((item) => item.id === id))
    throw new RangeError(`Unknown item: ${id}`);
}

/** Returns a list in which `id` renders last. Input order is preserved. */
export function raiseToFront(
  items: readonly LayoutItem[],
  id: string,
): LayoutItem[] {
  requireItem(items, id);
  if (renderOrder(items).at(-1)?.id === id) return [...items];
  const top = Math.max(0, ...items.map((item) => item.z ?? 0));
  return items.map((item) => (item.id === id ? { ...item, z: top + 1 } : item));
}

/** Returns a list in which `id` renders first. Input order is preserved. */
export function lowerToBack(
  items: readonly LayoutItem[],
  id: string,
): LayoutItem[] {
  requireItem(items, id);
  if (renderOrder(items)[0]?.id === id) return [...items];
  const bottom = Math.min(0, ...items.map((item) => item.z ?? 0));
  return items.map((item) =>
    item.id === id ? { ...item, z: bottom - 1 } : item,
  );
}

/**
 * CSS z-index per item: its rank in render order, starting at 1. A focused item
 * that intersects another is raised above all of them while it has focus.
 */
export function stackingZIndex(
  items: readonly LayoutItem[],
  focusedId?: string,
): Map<string, number> {
  const result = new Map<string, number>();
  renderOrder(items).forEach((item, rank) => result.set(item.id, rank + 1));
  const focused = items.find((item) => item.id === focusedId);
  if (focused && items.some((o) => o.id !== focused.id && intersects(o, focused)))
    result.set(focused.id, items.length + 1);
  return result;
}

/** Polite announcement after a programmatic move: how many items moved. */
export function moveAnnouncement(displacedCount: number): string {
  return displacedCount === 1 ? '1 item moved' : `${displacedCount} items moved`;
}

/** Announcement for a rejected change. */
export function rejectionAnnouncement(
  rejected: ChangeRejected,
  items: readonly LayoutItem[],
): string {
  const labels = rejected.blockers.map(
    (id) => items.find((item) => item.id === id)?.label ?? id,
  );
  return `Cannot move: space occupied by ${labels.join(', ')}`;
}

/** Stateful wrapper that reports one `layoutChange` event per operation. */
export class CollisionLayout {
  private items: LayoutItem[];
  private cfg: CollisionConfig;
  private readonly listeners: {
    [K in keyof CollisionEvents]: Set<(event: CollisionEvents[K]) => void>;
  } = { layoutChange: new Set(), changeRejected: new Set() };

  constructor(items: readonly LayoutItem[], cfg: CollisionConfig) {
    this.items = items.map((item) => ({ ...item }));
    this.cfg = { ...cfg };
  }

  getItems(): LayoutItem[] {
    return this.items.map((item) => ({ ...item }));
  }

  getConfig(): CollisionConfig {
    return { ...this.cfg };
  }

  on<K extends keyof CollisionEvents>(
    event: K,
    listener: (event: CollisionEvents[K]) => void,
  ): () => void {
    const set = this.listeners[event];
    set.add(listener);
    return () => {
      set.delete(listener);
    };
  }

  configure(patch: Partial<CollisionConfig>): void {
    const was = this.cfg.allowOverlap === true;
    this.cfg = { ...this.cfg, ...patch };
    if (was && this.cfg.allowOverlap !== true)
      this.apply(resolveOverlaps(this.items, this.cfg));
  }

  moveItem(id: string, x: number, y: number): LayoutResult {
    return this.apply(moveLayoutItem(this.items, this.cfg, id, x, y));
  }

  resizeItem(id: string, w: number, h: number): LayoutResult {
    return this.apply(resizeLayoutItem(this.items, this.cfg, id, w, h));
  }

  setItemAllowOverlap(id: string, value: boolean): LayoutResult {
    requireItem(this.items, id);
    this.items = this.items.map((item) =>
      item.id === id ? { ...item, allowOverlap: value } : item,
    );
    return this.apply(
      value
        ? { items: this.items, moved: [], displaced: [] }
        : resolveOverlaps(this.items, this.cfg, id),
      true,
    );
  }

  bringToFront(id: string): LayoutResult {
    return this.apply(
      { items: raiseToFront(this.items, id), moved: [], displaced: [] },
      true,
    );
  }

  sendToBack(id: string): LayoutResult {
    return this.apply(
      { items: lowerToBack(this.items, id), moved: [], displaced: [] },
      true,
    );
  }

  private apply(result: LayoutResult, always = false): LayoutResult {
    if (result.rejected) {
      this.emit('changeRejected', result.rejected);
      return result;
    }
    this.items = result.items;
    if (always || result.moved.length > 0)
      this.emit('layoutChange', {
        items: this.getItems(),
        moved: result.moved,
        displaced: result.displaced,
      });
    return { ...result, items: this.getItems() };
  }

  private emit<K extends keyof CollisionEvents>(
    event: K,
    payload: CollisionEvents[K],
  ): void {
    for (const listener of [...this.listeners[event]]) listener(payload);
  }
}