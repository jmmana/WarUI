/** Port and anchor helpers of WarDiagram (A04): fan-out of edges on one port and exit directions. */

export type DiagramPortSide = 'top' | 'right' | 'bottom' | 'left';

/** Perpendicular offsets (px) that spread `count` edges on one port, centred on the port. */
export function fanOutOffsets(count: number, spacing = 8): number[] {
  if (count <= 1) return count === 1 ? [0] : [];
  return Array.from({ length: count }, (_, i) => (i - (count - 1) / 2) * spacing);
}

/** Unit vector an edge leaves a port along. */
export function portExitVector(side: DiagramPortSide): { x: number; y: number } {
  return side === 'top' ? { x: 0, y: -1 } : side === 'bottom' ? { x: 0, y: 1 } : side === 'left' ? { x: -1, y: 0 } : { x: 1, y: 0 };
}

/** Side of a node rectangle closest to a point, used to pick the floating attachment side. */
export function nearestSide(rect: { x: number; y: number; width: number; height: number }, point: { x: number; y: number }): DiagramPortSide {
  const cx = rect.x + rect.width / 2;
  const cy = rect.y + rect.height / 2;
  const dx = (point.x - cx) / (rect.width / 2 || 1);
  const dy = (point.y - cy) / (rect.height / 2 || 1);
  return Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'right' : 'left') : dy >= 0 ? 'bottom' : 'top';
}

/** Point on the rectangle outline where the line from its centre toward `target` leaves it. */
export function rectAnchorToward(rect: { x: number; y: number; width: number; height: number }, target: { x: number; y: number }): { x: number; y: number } {
  const cx = rect.x + rect.width / 2;
  const cy = rect.y + rect.height / 2;
  const dx = target.x - cx;
  const dy = target.y - cy;
  if (dx === 0 && dy === 0) return { x: cx, y: cy };
  const s = Math.min(dx === 0 ? Infinity : rect.width / 2 / Math.abs(dx), dy === 0 ? Infinity : rect.height / 2 / Math.abs(dy));
  return { x: cx + dx * s, y: cy + dy * s };
}
