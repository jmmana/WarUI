import type { GeoRing } from './geo-types.js';

/** Sutherland–Hodgman against one meridian; `side` 1 keeps lon >= edge, -1 keeps lon <= edge. */
function clipEdge(ring: GeoRing, edge: number, side: 1 | -1): GeoRing {
  const out: GeoRing = [];
  for (let i = 0; i < ring.length; i += 2) {
    const j = i === 0 ? ring.length - 2 : i - 2;
    const [ax, ay, bx, by] = [ring[j]!, ring[j + 1]!, ring[i]!, ring[i + 1]!];
    const isAInside = (ax - edge) * side >= 0;
    const isBInside = (bx - edge) * side >= 0;
    if (isAInside !== isBInside)
      out.push(edge, ay + ((edge - ax) / (bx - ax)) * (by - ay));
    if (isBInside) out.push(bx, by);
  }
  return out;
}

/** The polygon shifted by `shift` degrees and cut to `[west, west + 360]`. */
function cutPolygon(
  rings: readonly GeoRing[],
  shift: number,
  west: number,
): GeoRing[] {
  const out: GeoRing[] = [];
  for (const ring of rings) {
    const moved = shift
      ? ring.map((v, i) => (i % 2 ? v : v + shift))
      : ring;
    const cut = clipEdge(clipEdge(moved, west, 1), west + 360, -1);
    if (cut.length >= 6) out.push(cut);
    else if (!out.length) return [];
  }
  return out;
}

/**
 * A polygon with unwrapped longitudes placed on a map centred on `central`: in
 * one piece when it fits, otherwise in two, one at each side of the map.
 */
export function placePolygon(
  rings: GeoRing[],
  central: number,
): GeoRing[][] {
  const outer = rings[0]!;
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < outer.length; i += 2) {
    if (outer[i]! < min) min = outer[i]!;
    if (outer[i]! > max) max = outer[i]!;
  }
  const west = central - 180;
  const shift = -360 * Math.floor(((min + max) / 2 - west) / 360);
  min += shift;
  max += shift;
  if (min >= west && max <= west + 360)
    return shift ? [cutPolygon(rings, shift, west)] : [rings];
  const other = min < west ? shift + 360 : shift - 360;
  return [shift, other]
    .map((turn) => cutPolygon(rings, turn, west))
    .filter((cut) => cut.length > 0);
}
