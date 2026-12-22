import type {
  GeoRing,
  GeoShape,
  WarGeoFeature,
  WarGeoFeatureCollection,
  WarGeoGeometry,
  WarGeoPosition,
} from './geo-types.js';

export type GeoInput = WarGeoFeatureCollection | WarGeoFeature | WarGeoGeometry;

/** Longitudes made continuous, so that no edge jumps across the antimeridian. */
function unwrapRing(positions: readonly WarGeoPosition[]): GeoRing {
  const ring: GeoRing = [];
  let previous: number | undefined;
  for (const position of positions) {
    let lon = Number(position[0]);
    const lat = Number(position[1]);
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;
    if (previous !== undefined)
      lon -= 360 * Math.round((lon - previous) / 360);
    previous = lon;
    ring.push(lon, lat);
  }
  return closePole(ring);
}

/** A ring that goes once around the earth is closed along its pole. */
function closePole(ring: GeoRing): GeoRing {
  const turn = (ring.at(-2) ?? 0) - (ring[0] ?? 0);
  if (Math.abs(turn) < 359) return ring;
  let sum = 0;
  for (let i = 1; i < ring.length; i += 2) sum += ring[i]!;
  const pole = sum < 0 ? -90 : 90;
  ring.push(ring.at(-2)!, pole, ring[0]!, pole, ring[0]!, ring[1]!);
  return ring;
}

/** One polygon with its holes shifted next to the outer ring. */
function readPolygon(rings: readonly (readonly WarGeoPosition[])[]): GeoRing[] {
  const out: GeoRing[] = [];
  for (const positions of rings) {
    const ring = unwrapRing(positions);
    if (ring.length < 6) continue;
    const outer = out[0];
    if (outer) {
      const shift = 360 * Math.round((ring[0]! - outer[0]!) / 360);
      if (shift) for (let i = 0; i < ring.length; i += 2) ring[i]! -= shift;
    }
    out.push(ring);
  }
  return out;
}

/** The polygons of a geometry; lines and points have none. */
function readPolygons(geometry: WarGeoGeometry | null): GeoRing[][] {
  if (!geometry) return [];
  const { type, coordinates } = geometry;
  type Rings = readonly (readonly WarGeoPosition[])[];
  if (type === 'GeometryCollection')
    return (geometry.geometries ?? []).flatMap(readPolygons);
  const list =
    type === 'Polygon'
      ? [coordinates as Rings]
      : type === 'MultiPolygon'
        ? (coordinates as readonly Rings[])
        : [];
  return list.map(readPolygon).filter((rings) => rings.length > 0);
}

/** The features of any GeoJSON object. */
function listFeatures(input: GeoInput): readonly WarGeoFeature[] {
  if (input.type === 'FeatureCollection')
    return (input as WarGeoFeatureCollection).features ?? [];
  if (input.type === 'Feature') return [input as WarGeoFeature];
  return [{ type: 'Feature', geometry: input }];
}

/**
 * The regions of a GeoJSON object. The id is `feature.id` or the property
 * `idProperty`; a region without either is numbered from 1.
 */
export function readShapes(input: GeoInput, idProperty = 'id'): GeoShape[] {
  return listFeatures(input).flatMap((feature, index) => {
    const polygons = readPolygons(feature.geometry);
    if (!polygons.length) return [];
    const properties = feature.properties ?? {};
    const own = properties[idProperty] ?? feature.id;
    const id =
      typeof own === 'string' || typeof own === 'number' ? own : index + 1;
    return [{ id: String(id), properties, polygons }];
  });
}

/** Marks the whole degrees covered by the edges of a ring. */
function markLongitudes(ring: GeoRing, used: Uint8Array): void {
  for (let i = 2; i < ring.length; i += 2) {
    const from = Math.floor(Math.min(ring[i - 2]!, ring[i]!));
    const to = Math.max(from, Math.ceil(Math.max(ring[i - 2]!, ring[i]!)) - 1);
    for (let lon = from; lon <= to && lon - from < 360; lon++)
      used[(((lon + 180) % 360) + 360) % 360] = 1;
  }
}

/** The widest run of unused degrees as `[start, length]`, going around. */
function findWidestGap(used: Uint8Array): [number, number] {
  let best: [number, number] = [0, 0];
  let run = 0;
  for (let i = 0; i < 720; i++) {
    run = used[i % 360] ? 0 : Math.min(run + 1, 360);
    if (run > best[1]) best = [i - run + 1, run];
  }
  return best;
}

/**
 * The central meridian that keeps the data in one piece: opposite the widest
 * stretch of longitudes with nothing on it. 0 when the data goes around.
 */
export function findCentralMeridian(
  shapes: readonly GeoShape[],
  points: readonly (readonly [number, number])[] = [],
): number {
  const used = new Uint8Array(360);
  for (const shape of shapes)
    for (const polygon of shape.polygons) markLongitudes(polygon[0]!, used);
  for (const [lon, lat] of points) markLongitudes([lon, lat, lon, lat], used);
  const [start, length] = findWidestGap(used);
  if (length === 0 || length === 360) return 0;
  const centre = start - 180 + length / 2 + 180;
  const wrapped = ((((centre + 180) % 360) + 360) % 360) - 180;
  // Nearly worldwide data stays on Greenwich, where readers expect it.
  return length < 20 && Math.abs(wrapped) < 20 ? 0 : wrapped;
}
