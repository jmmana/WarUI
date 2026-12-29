/** Which panel a key leads to. Pure functions over grid rectangles. */
import type { DashboardItem } from './dashboard-layout-types.js';

export type DashboardArrow = 'left' | 'right' | 'up' | 'down';

/** The panels in reading order: by row, then column. */
export function getReadingOrder(
  items: readonly DashboardItem[],
): DashboardItem[] {
  return [...items].sort(
    (a, b) => a.y - b.y || a.x - b.x || a.id.localeCompare(b.id),
  );
}

/** Distance along the arrow, sideways gap and sideways overlap of two panels. */
function measurePair(
  from: DashboardItem,
  to: DashboardItem,
  arrow: DashboardArrow,
): { along: number; gap: number; overlap: number } {
  const isSideways = arrow === 'left' || arrow === 'right';
  const sign = arrow === 'left' || arrow === 'up' ? -1 : 1;
  const [pos, size, cross, span] = isSideways
    ? (['x', 'w', 'y', 'h'] as const)
    : (['y', 'h', 'x', 'w'] as const);
  const along = sign * (to[pos] + to[size] / 2 - from[pos] - from[size] / 2);
  const overlap =
    Math.min(from[cross] + from[span], to[cross] + to[span]) -
    Math.max(from[cross], to[cross]);
  return { along, gap: Math.max(0, -overlap), overlap: Math.max(0, overlap) };
}

/** The nearest panel whose centre lies that way; with `isWrapping`, the far end. */
export function getSpatialNeighbour(
  items: readonly DashboardItem[],
  from: DashboardItem,
  arrow: DashboardArrow,
  isWrapping = false,
): DashboardItem | undefined {
  const rated = getReadingOrder(items)
    .filter((item) => item.id !== from.id)
    .map((item) => ({ item, ...measurePair(from, item, arrow) }));
  const ahead = rated.filter((r) => r.along > 0);
  const list =
    ahead.length || !isWrapping ? ahead : rated.filter((r) => r.along < 0);
  // Stable sort: what is left equal stays in reading order.
  return list.sort(
    (a, b) =>
      a.along + 2 * a.gap - (b.along + 2 * b.gap) || b.overlap - a.overlap,
  )[0]?.item;
}

/** The panel before or after in reading order. */
export function getOrderedNeighbour(
  items: readonly DashboardItem[],
  from: DashboardItem,
  arrow: DashboardArrow,
  isWrapping = false,
): DashboardItem | undefined {
  const list = getReadingOrder(items);
  const at = list.findIndex((p) => p.id === from.id);
  const next = at + (arrow === 'left' || arrow === 'up' ? -1 : 1);
  if (isWrapping) return list[(next + list.length) % list.length];
  return list[next];
}

/** The leftmost or rightmost panel of the row holding the top edge of `from`. */
export function getRowEnd(
  items: readonly DashboardItem[],
  from: DashboardItem,
  isLast: boolean,
  definition: 'grid-row' | 'visual-band' = 'grid-row',
): DashboardItem | undefined {
  const row = items
    .filter((p) =>
      definition === 'grid-row'
        ? p.y === from.y
        : p.y <= from.y && from.y < p.y + p.h,
    )
    .sort((a, b) => a.x - b.x);
  return isLast ? row.at(-1) : row[0];
}

/** The panel that takes focus after `removed` leave `before`. */
export function getSuccessor(
  before: readonly DashboardItem[],
  removed: ReadonlySet<string>,
  focused: DashboardItem,
  policy: 'next' | 'previous' | 'nearest-spatial' | 'container' = 'next',
): DashboardItem | undefined {
  if (policy === 'container') return undefined;
  const list = getReadingOrder(before);
  const left = list.filter((p) => !removed.has(p.id));
  if (policy === 'nearest-spatial') {
    const far = (p: DashboardItem) =>
      Math.hypot(
        p.x + p.w / 2 - focused.x - focused.w / 2,
        p.y + p.h / 2 - focused.y - focused.h / 2,
      );
    return left.sort((a, b) => far(a) - far(b))[0];
  }
  const at = list.findIndex((p) => p.id === focused.id);
  const after = list.slice(at + 1).find((p) => !removed.has(p.id));
  const ahead = list
    .slice(0, at)
    .reverse()
    .find((p) => !removed.has(p.id));
  return policy === 'next' ? (after ?? ahead) : (ahead ?? after);
}

/** The stacked list with the panel one place up or down, rows laid again. */
export function computeStackedSwap(
  items: readonly DashboardItem[],
  id: string,
  step: -1 | 1,
): DashboardItem[] | undefined {
  const list = getReadingOrder(items);
  const at = list.findIndex((p) => p.id === id);
  const [panel, other] = [list[at], list[at + step]];
  if (!panel || !other) return undefined;
  [list[at], list[at + step]] = [other, panel];
  let y = 0;
  return list.map((p) => {
    const placed = { ...p, y };
    y += p.h;
    return placed;
  });
}
