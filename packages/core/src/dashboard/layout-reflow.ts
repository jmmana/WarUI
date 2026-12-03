/**
 * Runtime column count change with reflow strategy (DASH-A01-F22).
 *
 * Strategy formulas, for a change from `from` to `to` columns. Every strategy
 * ends with `resolveLayout`, so the result is valid and collision-free.
 *   - 'scale': x' = round(x * to / from), w' = max(1, round(w * to / from)).
 *     Rounding is half-up and uses integer arithmetic only. y and h are kept.
 *   - 'clamp': normalization only (w within 1..to, x within 0..to - w).
 *   - 'flow': static items keep their clamped position. All other items are
 *     re-placed in their old (y, x, id) order. Each takes the first free
 *     position at or after the previous item's position in row-major order,
 *     so the reading order of the moved items is preserved. w is clamped to
 *     `to`; h is kept.
 * After every strategy, `w'` is raised to `min(minW, to)` when the item has a
 * `minW`, and never exceeds `to`.
 *
 * Round trip. Scaling from 12 to 6 and back to 12 restores the original
 * layout when every x and w is even, because the mapping is then exact.
 * Focus follows the item id, which never changes.
 */

import { collides, type LayoutItem } from './collision-modes.js';
import { byReadingOrder, resolveLayout } from './layout-resolve.js';

export const reflowStrategies = ['scale', 'clamp', 'flow'] as const;
export type ReflowStrategy = (typeof reflowStrategies)[number];

export interface ColumnsChange {
  from: number;
  to: number;
  strategy: ReflowStrategy;
}

const minWidth = (item: LayoutItem): number =>
  'minW' in item && typeof item.minW === 'number' ? item.minW : 1;

/** round-half-up of value * to / from, with integer arithmetic. */
function scaled(value: number, from: number, to: number): number {
  const num = 2 * value * to + from;
  if (!Number.isSafeInteger(num))
    throw new RangeError('Layout coordinates must be safe integers');
  return (num - (num % (2 * from))) / (2 * from);
}

export function reflowLayout<T extends LayoutItem>(
  layout: readonly T[],
  change: ColumnsChange,
  options: { allowOverlap?: boolean } = {},
): T[] {
  const { from, to, strategy } = change;
  for (const columns of [from, to])
    if (!Number.isSafeInteger(columns) || columns < 1)
      throw new RangeError('columns must be a positive integer');
  if (!reflowStrategies.includes(strategy))
    throw new RangeError(`Unknown reflow strategy: ${String(strategy)}`);
  const cfg = {
    columns: to,
    ...(options.allowOverlap === undefined
      ? {}
      : { allowOverlap: options.allowOverlap }),
  };
  const fitWidth = (item: T, w: number) =>
    Math.min(Math.max(w, Math.min(Math.max(minWidth(item), 1), to)), to);

  if (strategy !== 'flow')
    return resolveLayout(
      layout.map((item): T =>
        strategy === 'scale'
          ? {
              ...item,
              x: scaled(Math.max(0, item.x), from, to),
              w: fitWidth(item, Math.max(1, scaled(Math.max(0, item.w), from, to))),
            }
          : { ...item, w: fitWidth(item, item.w) },
      ),
      cfg,
    );

  const fitted = layout.map((item): T => ({ ...item, w: fitWidth(item, item.w) }));
  const placed: T[] = resolveLayout(
    fitted.filter((item) => item.static),
    cfg,
  );
  let cursorX = 0;
  let cursorY = 0;
  for (const item of fitted.filter((i) => !i.static).sort(byReadingOrder)) {
    const h = Math.max(1, item.h);
    let x = cursorX;
    let y = cursorY;
    for (;;) {
      if (x + item.w > to) {
        x = 0;
        y += 1;
      } else if (placed.some((o) => collides({ ...item, x, y, h }, o, cfg))) {
        x += 1;
      } else break;
    }
    placed.push({ ...item, x, y, h });
    cursorX = x;
    cursorY = y;
  }
  return resolveLayout(placed, cfg);
}