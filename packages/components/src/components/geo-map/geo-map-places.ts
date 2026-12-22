/* Where points and flow ends are, without drawing them. */
import type { ModelRegion } from './geo-map-model.js';
import type { WarGeoMapFlow, WarGeoMapPoint } from './geo-map-types.js';

/** The points that have usable coordinates. */
export function getPoints(
  points: readonly WarGeoMapPoint[] | undefined,
): WarGeoMapPoint[] {
  const list: readonly WarGeoMapPoint[] = Array.isArray(points) ? points : [];
  return list.filter((p) => Number.isFinite(p.lon) && Number.isFinite(p.lat));
}

/** Coordinates the map must fit: the points and the flow ends given as pairs. */
export function getPlaces(
  points: readonly WarGeoMapPoint[] | undefined,
  flows: readonly WarGeoMapFlow[] | undefined,
): [number, number][] {
  const places = getPoints(points).map((p): [number, number] => [p.lon, p.lat]);
  const list: readonly WarGeoMapFlow[] = Array.isArray(flows) ? flows : [];
  for (const flow of list)
    for (const end of [flow.from, flow.to])
      if (typeof end !== 'string') places.push([end[0], end[1]]);
  return places;
}
