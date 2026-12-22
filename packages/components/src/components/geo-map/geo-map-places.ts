/* Where points and flow ends are, without drawing them. */
import type { ModelRegion } from './geo-map-model.js';
import type { WarGeoMapFlow, WarGeoMapPoint } from './geo-map-types.js';

/** The points that have usable coordinates. */
export function listPoints(
  points: readonly WarGeoMapPoint[] | undefined,
): WarGeoMapPoint[] {
  const list: readonly WarGeoMapPoint[] = Array.isArray(points) ? points : [];
  return list.filter((p) => Number.isFinite(p.lon) && Number.isFinite(p.lat));
}

/** Coordinates the map must fit: the points and the flow ends given as pairs. */
export function listPlaces(
  points: readonly WarGeoMapPoint[] | undefined,
  flows: readonly WarGeoMapFlow[] | undefined,
): [number, number][] {
  const places = listPoints(points).map((p): [number, number] => [
    p.lon,
    p.lat,
  ]);
  const list: readonly WarGeoMapFlow[] = Array.isArray(flows) ? flows : [];
  for (const flow of list)
    for (const end of [flow.from, flow.to])
      if (typeof end !== 'string') places.push([end[0], end[1]]);
  return places;
}

/** World position of a flow end: a pair, a point id or a region key. */
export function createLocator(
  points: readonly WarGeoMapPoint[],
  regions: readonly ModelRegion[],
  project: (lon: number, lat: number) => [number, number],
): (end: WarGeoMapFlow['from']) => [number, number] | undefined {
  const byId = new Map(points.filter((p) => p.id).map((p) => [p.id!, p]));
  const byKey = new Map(regions.map((r) => [r.id, r]));
  return (end) => {
    if (typeof end !== 'string') return project(end[0], end[1]);
    const point = byId.get(end);
    return point ? project(point.lon, point.lat) : byKey.get(end)?.center;
  };
}
