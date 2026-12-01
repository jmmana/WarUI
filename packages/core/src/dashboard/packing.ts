/**
 * Dense packing and auto-placement (DASH-A01-F20).
 *
 * Framework-free and DOM-free; every function is pure and deterministic.
 *
 * Auto-placement scan algorithm:
 * 1. Items with both `x` and `y` are explicit. They are placed first, keep
 *    their coordinates and are never relocated. An item with only one of the
 *    two coordinates is treated as auto (the partial value is ignored).
 * 2. Items without coordinates are auto-placed in input order. Widths larger
 *    than `columns` are clamped to `columns`.
 * 3. Each auto item takes the first slot that fits, scanning rows top to bottom
 *    and columns from the start edge (x = 0). A slot fits when the item does
 *    not collide with any already placed item (explicit items first).
 *    - `packing: 'dense'` starts every scan at (0, 0), so holes left by earlier
 *      items are filled.
 *    - `packing: 'none'` (default) is sequential: the scan starts at the slot of
 *      the previous auto item, so holes before it are never revisited.
 * 4. The scan always ends: the row below every placed item is free.
 *
 * Accessibility: the result order of `items` follows the input, but the visual
 * (y, x) order may differ from it, especially in dense mode. Use `focusOrder`
 * from collision-modes for reading order and warn authors that it may not match
 * the logical order.
 */
import {
  collides,
  type CollisionConfig,
  type LayoutItem,
} from './collision-modes.js';

export type PackingMode = 'none' | 'dense';

export type AutoPlaceItem = Omit<LayoutItem, 'x' | 'y'> & {
  x?: number | undefined;
  y?: number | undefined;
};

export interface PackingConfig
  extends Pick<CollisionConfig, 'columns' | 'allowOverlap'> {
  /** Default 'none'. */
  packing?: PackingMode;
  /** Items without x/y require this to be true. Default false. */
  autoPlace?: boolean;
}

function firstFit(
  placed: readonly LayoutItem[],
  item: LayoutItem,
  cfg: PackingConfig,
  from: { x: number; y: number },
): { x: number; y: number } {
  for (let y = from.y; ; y += 1) {
    for (let x = y === from.y ? from.x : 0; x + item.w <= cfg.columns; x += 1) {
      if (!placed.some((o) => collides({ ...item, x, y }, o, cfg)))
        return { x, y };
    }
  }
}

/** Resolves coordinates for every item; returns a new list in input order. */
export function packItems(
  items: readonly AutoPlaceItem[],
  cfg: PackingConfig,
): LayoutItem[] {
  if (!Number.isInteger(cfg.columns) || cfg.columns < 1)
    throw new RangeError('columns must be a positive integer');
  const ids = new Set<string>();
  for (const item of items) {
    if (ids.has(item.id)) throw new RangeError(`Duplicate item: ${item.id}`);
    ids.add(item.id);
    for (const value of [item.w, item.h, item.x ?? 0, item.y ?? 0])
      if (!Number.isInteger(value))
        throw new RangeError('Layout coordinates must be integers');
    if (item.w < 1 || item.h < 1)
      throw new RangeError('Item size must be at least 1');
  }

  const out: (LayoutItem | undefined)[] = items.map((item) =>
    item.x !== undefined && item.y !== undefined
      ? { ...item, x: item.x, y: item.y }
      : undefined,
  );
  const placed = out.filter((o): o is LayoutItem => o !== undefined);
  const dense = cfg.packing === 'dense';
  let cursor = { x: 0, y: 0 };

  items.forEach((item, index) => {
    if (out[index] !== undefined) return;
    if (cfg.autoPlace !== true)
      throw new RangeError(`Item "${item.id}" needs x and y when autoPlace is off`);
    const sized: LayoutItem = {
      ...item,
      w: Math.min(item.w, cfg.columns),
      x: 0,
      y: 0,
    };
    const slot = firstFit(placed, sized, cfg, dense ? { x: 0, y: 0 } : cursor);
    const next = { ...sized, ...slot };
    cursor = slot;
    placed.push(next);
    out[index] = next;
  });

  return out.map((item) => {
    if (!item) throw new RangeError('Unplaced item');
    return item;
  });
}

/** Fraction of grid cells (columns x used rows) covered by items. 0 when empty. */
export function occupancy(items: readonly LayoutItem[], columns: number): number {
  const rows = items.reduce((max, o) => Math.max(max, o.y + o.h), 0);
  if (rows === 0 || columns < 1) return 0;
  const cells = new Uint8Array(columns * rows);
  let used = 0;
  for (const o of items) {
    for (let y = Math.max(0, o.y); y < o.y + o.h; y += 1) {
      for (let x = Math.max(0, o.x); x < Math.min(columns, o.x + o.w); x += 1) {
        const index = y * columns + x;
        if (!cells[index]) {
          cells[index] = 1;
          used += 1;
        }
      }
    }
  }
  return used / (columns * rows);
}