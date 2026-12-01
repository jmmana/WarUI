/**
 * Dashboard layout resolution: vertical compaction, horizontal compaction and
 * free placement (no compaction). Framework-free and deterministic.
 *
 * Coordinates are logical grid units. Right-to-left only affects how a view
 * mirrors `x`; logical `x = 0` is always the start edge, so nothing here
 * depends on text direction.
 */

export interface DashboardLayoutItem {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export type DashboardCompactType = 'vertical' | 'horizontal' | 'none';

/**
 * How overlaps are handled when nothing compacts (`compactType: 'none'`):
 * - `push`: colliding items move down until they are free, in (y, x, id) order.
 * - `overlap`: overlaps are allowed and the layout is left untouched.
 * Vertical and horizontal compaction always produce non-overlapping layouts.
 */
export type DashboardCollisionMode = 'push' | 'overlap';

export interface DashboardLayoutOptions {
  readonly compactType?: DashboardCompactType;
  readonly collisionMode?: DashboardCollisionMode;
}

export interface DashboardLayoutChange {
  readonly layout: readonly DashboardLayoutItem[];
  /** Items that existed before the change and now have a different geometry. */
  readonly moved: readonly DashboardLayoutItem[];
}

export type DashboardLayoutListener = (change: DashboardLayoutChange) => void;

type Item = DashboardLayoutItem;

const compareIds = (a: string, b: string): number =>
  a < b ? -1 : a > b ? 1 : 0;
const byYX = (a: Item, b: Item): number =>
  a.y - b.y || a.x - b.x || compareIds(a.id, b.id);
const transpose = (item: Item): Item => ({
  id: item.id,
  x: item.y,
  y: item.x,
  w: item.h,
  h: item.w,
});
const sameGeometry = (a: Item, b: Item): boolean =>
  a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;

function normalizeItem(item: Item): Item {
  if (![item.x, item.y, item.w, item.h].every(Number.isFinite))
    throw new RangeError(
      `Dashboard item ${item.id} has a non-finite coordinate`,
    );
  return {
    id: item.id,
    x: Math.max(0, Math.floor(item.x)),
    y: Math.max(0, Math.floor(item.y)),
    w: Math.max(1, Math.floor(item.w)),
    h: Math.max(1, Math.floor(item.h)),
  };
}

/** Floors to integers, enforces x,y >= 0 and w,h >= 1, rejects duplicate ids. */
export function normalizeDashboardLayout(
  layout: readonly DashboardLayoutItem[],
): DashboardLayoutItem[] {
  const seen = new Set<string>();
  return layout.map((item) => {
    if (seen.has(item.id))
      throw new RangeError(`Duplicate dashboard item id: ${item.id}`);
    seen.add(item.id);
    return normalizeItem(item);
  });
}

/** Container height in rows: max(y + h), or 0 for an empty layout. */
export function dashboardLayoutHeight(
  layout: readonly DashboardLayoutItem[],
): number {
  return layout.reduce((max, item) => Math.max(max, item.y + item.h), 0);
}

/**
 * Places items one by one in the given order. An item that collides at its
 * position moves down to the first free y; with `float`, a collision-free
 * item rises until it touches another item or row 0. `fixed` items are
 * obstacles that are never moved.
 */
function settle(
  order: readonly Item[],
  fixed: readonly Item[],
  float: boolean,
): Map<string, Item> {
  const placed: Item[] = [...fixed];
  const result = new Map<string, Item>();
  for (const item of order) {
    const column = placed
      .filter((p) => p.x < item.x + item.w && item.x < p.x + p.w)
      .sort((a, b) => a.y - b.y);
    let y = item.y;
    for (const p of column) {
      if (p.y >= y + item.h) break;
      if (p.y + p.h > y) y = p.y + p.h;
    }
    if (y === item.y && float) {
      y = 0;
      for (const p of column)
        if (p.y + p.h <= item.y) y = Math.max(y, p.y + p.h);
    }
    const next = y === item.y ? item : { ...item, y };
    placed.push(next);
    result.set(item.id, next);
  }
  return result;
}

/**
 * Resolves a layout. The result is in input order and depends only on the
 * item geometry and ids, never on input order.
 * - `vertical`: items processed by (y, x, id), floating up; x and w never change.
 * - `horizontal`: items processed by (x, y, id), floating left; y and h never change.
 * - `none`: items stay put; collisions follow `collisionMode`.
 */
export function resolveDashboardLayout(
  layout: readonly DashboardLayoutItem[],
  options: DashboardLayoutOptions = {},
): DashboardLayoutItem[] {
  const { compactType = 'vertical', collisionMode = 'push' } = options;
  const items = normalizeDashboardLayout(layout);
  if (compactType === 'none' && collisionMode === 'overlap') return items;
  if (compactType === 'horizontal') {
    const result = settle(items.map(transpose).sort(byYX), [], true);
    return items.map((item) =>
      transpose(result.get(item.id) ?? transpose(item)),
    );
  }
  const result = settle([...items].sort(byYX), [], compactType === 'vertical');
  return items.map((item) => result.get(item.id) ?? item);
}

/**
 * Adds an item. With `compactType: 'none'` the new item keeps its exact cell;
 * if that cell is occupied, `collisionMode` decides (`push` moves the existing
 * items, `overlap` allows the overlap). With compaction the whole layout is
 * re-resolved.
 */
export function placeDashboardItem(
  layout: readonly DashboardLayoutItem[],
  item: DashboardLayoutItem,
  options: DashboardLayoutOptions = {},
): DashboardLayoutItem[] {
  const { compactType = 'vertical', collisionMode = 'push' } = options;
  if (compactType !== 'none')
    return resolveDashboardLayout([...layout, item], options);
  const placed = normalizeItem(item);
  const others = normalizeDashboardLayout([...layout, item]).filter(
    (other) => other.id !== placed.id,
  );
  if (collisionMode === 'overlap') return [...others, placed];
  const result = settle([...others].sort(byYX), [placed], false);
  return [...others.map((other) => result.get(other.id) ?? other), placed];
}

/** Stateful layout with `layoutChange` notifications. */
export class DashboardLayoutModel {
  private layout: readonly Item[];
  private compactType: DashboardCompactType;
  private collisionMode: DashboardCollisionMode;
  private readonly listeners = new Set<DashboardLayoutListener>();

  constructor(
    items: readonly DashboardLayoutItem[],
    options: DashboardLayoutOptions = {},
  ) {
    this.compactType = options.compactType ?? 'vertical';
    this.collisionMode = options.collisionMode ?? 'push';
    this.layout = resolveDashboardLayout(items, this.options());
  }

  getLayout(): readonly DashboardLayoutItem[] {
    return this.layout;
  }

  getHeight(): number {
    return dashboardLayoutHeight(this.layout);
  }

  /** Subscribes to `layoutChange`; returns an unsubscribe function. */
  onLayoutChange(listener: DashboardLayoutListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** Re-resolves the current layout. Emits only if geometry changed. */
  setCompactType(compactType: DashboardCompactType): void {
    this.compactType = compactType;
    this.commit(resolveDashboardLayout(this.layout, this.options()), false);
  }

  /** Re-resolves the current layout. Emits only if geometry changed. */
  setCollisionMode(collisionMode: DashboardCollisionMode): void {
    this.collisionMode = collisionMode;
    this.commit(resolveDashboardLayout(this.layout, this.options()), false);
  }

  /** Removes an item and emits a single layoutChange with every moved item. */
  removeItem(id: string): void {
    if (!this.layout.some((item) => item.id === id))
      throw new RangeError(`Unknown dashboard item id: ${id}`);
    this.commit(
      resolveDashboardLayout(
        this.layout.filter((item) => item.id !== id),
        this.options(),
      ),
      true,
    );
  }

  addItem(item: DashboardLayoutItem): void {
    this.commit(placeDashboardItem(this.layout, item, this.options()), true);
  }

  /** Replaces the layout (for example to restore the source data). */
  reset(items: readonly DashboardLayoutItem[]): void {
    this.commit(resolveDashboardLayout(items, this.options()), true);
  }

  private options(): DashboardLayoutOptions {
    return {
      compactType: this.compactType,
      collisionMode: this.collisionMode,
    };
  }

  private commit(next: readonly Item[], force: boolean): void {
    const before = new Map(this.layout.map((item) => [item.id, item]));
    const moved = next.filter((item) => {
      const old = before.get(item.id);
      return old !== undefined && !sameGeometry(old, item);
    });
    if (!force && moved.length === 0) return;
    this.layout = next;
    const change: DashboardLayoutChange = { layout: next, moved };
    for (const listener of [...this.listeners]) listener(change);
  }
}