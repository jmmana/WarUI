import type { DiagramRect } from './model.js';

export type DiagramDirection = 'left' | 'right' | 'up' | 'down';

export interface DiagramNavItem extends DiagramRect {
  id: string;
}

const VECTORS: Record<DiagramDirection, { x: number; y: number }> = {
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
};

const centre = (r: DiagramRect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });

/**
 * The nearest item in `direction` from `fromId`. Candidates must lie inside a
 * cone of `coneAngle` degrees (full width) around the direction; the score is
 * the distance along the direction plus twice the sideways offset, so items
 * straight ahead win over closer ones at an angle. With `wrap`, an empty cone
 * continues from the far side of the diagram.
 */
export function navigateDiagramDirection(
  items: readonly DiagramNavItem[],
  fromId: string,
  direction: DiagramDirection,
  options: { coneAngle?: number; wrap?: boolean } = {},
): string | undefined {
  const from = items.find((i) => i.id === fromId);
  if (!from) return undefined;
  const half = ((options.coneAngle ?? 90) / 2) * (Math.PI / 180);
  const v = VECTORS[direction];
  const origin = centre(from);
  let best: { id: string; score: number } | undefined;
  for (const item of items) {
    if (item.id === fromId) continue;
    const c = centre(item);
    const dx = c.x - origin.x;
    const dy = c.y - origin.y;
    const along = dx * v.x + dy * v.y;
    const side = Math.abs(dx * v.y - dy * v.x);
    if (along <= 0) continue;
    if (Math.atan2(side, along) > half + 1e-9) continue;
    const score = along + 2 * side;
    if (!best || score < best.score || (score === best.score && item.id < best.id))
      best = { id: item.id, score };
  }
  if (best || !options.wrap) return best?.id;
  // Wrap: the item furthest back along the opposite direction, nearest to the row/column.
  let wrapped: { id: string; score: number } | undefined;
  for (const item of items) {
    if (item.id === fromId) continue;
    const c = centre(item);
    const dx = c.x - origin.x;
    const dy = c.y - origin.y;
    const along = dx * v.x + dy * v.y;
    const side = Math.abs(dx * v.y - dy * v.x);
    const score = along + 2 * side;
    if (!wrapped || score < wrapped.score) wrapped = { id: item.id, score };
  }
  return wrapped?.id;
}

/** Items ordered top to bottom, then left to right. */
export function orderDiagramItems<T extends DiagramNavItem>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => a.y - b.y || a.x - b.x || a.id.localeCompare(b.id));
}

/** Previous or next item in reading order, wrapping at the ends. */
export function stepDiagramOrder(
  items: readonly DiagramNavItem[],
  fromId: string,
  delta: 1 | -1,
  wrap: boolean,
): string | undefined {
  const ordered = orderDiagramItems(items);
  const at = ordered.findIndex((i) => i.id === fromId);
  if (at < 0) return undefined;
  const next = at + delta;
  if (next >= 0 && next < ordered.length) return ordered[next]!.id;
  return wrap ? ordered[(next + ordered.length) % ordered.length]!.id : undefined;
}
