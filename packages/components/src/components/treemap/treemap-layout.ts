import { getSquarifiedRects, getStripRects, getSum } from './treemap-squarify.js';

export interface WarTreemapRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type WarTreemapTile =
  'squarify' | 'slice' | 'dice' | 'slice-dice' | 'binary' | 'pack';

function getBinaryRects(values: number[], r: WarTreemapRect): WarTreemapRect[] {
  if (values.length < 2) return values.map(() => ({ ...r }));
  const total = getSum(values);
  let at = 1;
  while (at < values.length - 1 && getSum(values.slice(0, at)) < total / 2) at++;
  const halves = [values.slice(0, at), values.slice(at)];
  const [a, b] = getStripRects(halves.map(getSum), r, r.width >= r.height);
  return [...getBinaryRects(halves[0]!, a!), ...getBinaryRects(halves[1]!, b!)];
}

/** Circles with area proportional to value, placed on a spiral and fitted. */
function getPackedRects(values: number[], r: WarTreemapRect): WarTreemapRect[] {
  const radii = values.map((v) => Math.sqrt(Math.max(v, 0)));
  const step = Math.max(...radii, 1e-6) / 12;
  const placed: { x: number; y: number; r: number }[] = [];
  for (const radius of radii) {
    let x = 0;
    let y = 0;
    for (
      let t = 0;
      placed.some((c) => Math.hypot(c.x - x, c.y - y) < c.r + radius);
      t += 0.25
    ) {
      x = step * t * 0.3 * Math.cos(t);
      y = step * t * 0.3 * Math.sin(t);
    }
    placed.push({ x, y, r: radius });
  }
  const left = Math.min(...placed.map((c) => c.x - c.r));
  const right = Math.max(...placed.map((c) => c.x + c.r));
  const top = Math.min(...placed.map((c) => c.y - c.r));
  const bottom = Math.max(...placed.map((c) => c.y + c.r));
  const scale = Math.min(
    r.width / (right - left || 1),
    r.height / (bottom - top || 1),
  );
  return placed.map((c) => ({
    x: r.x + r.width / 2 + (c.x - c.r - (left + right) / 2) * scale,
    y: r.y + r.height / 2 + (c.y - c.r - (top + bottom) / 2) * scale,
    width: c.r * 2 * scale,
    height: c.r * 2 * scale,
  }));
}

/** Rectangles of the tiles for one tiling, in the order of the values. */
export function getTreemapLayout(
  values: number[],
  r: WarTreemapRect,
  tile: WarTreemapTile,
  depth: number,
  ratio = 1,
): WarTreemapRect[] {
  if (tile === 'slice') return getStripRects(values, r, false);
  if (tile === 'dice') return getStripRects(values, r, true);
  if (tile === 'slice-dice') return getStripRects(values, r, depth % 2 === 1);
  if (tile === 'binary') return getBinaryRects(values, r);
  if (tile === 'pack') return getPackedRects(values, r);
  return getSquarifiedRects(values, r, ratio);
}

export { getTreemapLayout as treemapLayout };
