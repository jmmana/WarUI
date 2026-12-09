import type { DiagramPoint } from './model.js';

/** Rounds a coordinate for compact path data. */
export const n = (value: number): number => Math.round(value * 1000) / 1000;

/** Closed polygon through the given points. */
export function polygonPath(
  points: readonly (readonly [number, number])[],
): string {
  return `${points.map(([x, y], index) => `${index ? 'L' : 'M'}${n(x)} ${n(y)}`).join('')}Z`;
}

/** Closed ellipse; `reverse` winds it the other way to cut a hole. */
export function ellipsePath(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  reverse = false,
): string {
  const sweep = reverse ? 0 : 1;
  const arc = `A${n(rx)} ${n(ry)} 0 1 ${sweep} `;
  return `M${n(cx - rx)} ${n(cy)}${arc}${n(cx + rx)} ${n(cy)}${arc}${n(cx - rx)} ${n(cy)}Z`;
}

/** Rectangle whose corners use the radii clockwise from the top-left. */
export function roundedRectPath(
  width: number,
  height: number,
  radii: readonly [number, number, number, number] = [0, 0, 0, 0],
): string {
  const [tl, tr, br, bl] = radii;
  const corner = (radius: number, x: number, y: number) =>
    radius > 0 ? `A${n(radius)} ${n(radius)} 0 0 1 ${n(x)} ${n(y)}` : '';
  return (
    `M${n(tl)} 0L${n(width - tr)} 0${corner(tr, width, tr)}` +
    `L${n(width)} ${n(height - br)}${corner(br, width - br, height)}` +
    `L${n(bl)} ${n(height)}${corner(bl, 0, height - bl)}` +
    `L0 ${n(tl)}${corner(tl, tl, 0)}Z`
  );
}

/** Points on an ellipse, starting at the top and going clockwise. */
export function ellipsePoints(
  width: number,
  height: number,
  count: number,
  ratio: (index: number) => number = () => 1,
): [number, number][] {
  return Array.from({ length: count }, (_, index) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
    const scale = ratio(index);
    return [
      width / 2 + (width / 2) * scale * Math.cos(angle),
      height / 2 + (height / 2) * scale * Math.sin(angle),
    ];
  });
}

/**
 * Farthest crossing of the ray from `origin` through `toward` with a closed
 * polyline, or `null` when the ray misses it.
 */
export function intersectRayWithPolyline(
  outline: readonly DiagramPoint[],
  origin: DiagramPoint,
  toward: DiagramPoint,
): DiagramPoint | null {
  const dx = toward.x - origin.x;
  const dy = toward.y - origin.y;
  if (dx === 0 && dy === 0) return null;
  let best = -1;
  for (let index = 0; index < outline.length; index += 1) {
    const a = outline[index]!;
    const b = outline[(index + 1) % outline.length]!;
    const ex = b.x - a.x;
    const ey = b.y - a.y;
    const cross = dx * ey - dy * ex;
    if (Math.abs(cross) < 1e-12) continue;
    const along = ((a.x - origin.x) * ey - (a.y - origin.y) * ex) / cross;
    const onEdge = ((a.x - origin.x) * dy - (a.y - origin.y) * dx) / cross;
    if (along > 0 && onEdge >= -1e-9 && onEdge <= 1 + 1e-9 && along > best)
      best = along;
  }
  return best < 0 ? null : { x: origin.x + dx * best, y: origin.y + dy * best };
}
