/* Where a flow end is on the map; only the layers feature draws flows. */
import type { ModelRegion } from './geo-map-model.js';
import type { WarGeoMapFlow, WarGeoMapPoint } from './geo-map-types.js';

/** World position of a flow end: a pair, a point id or a region key. */
export function createFlowLocator(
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
