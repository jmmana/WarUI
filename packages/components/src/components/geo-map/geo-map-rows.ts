/* The rows of the text alternative: regions, places and flows. */
import { getRegionName, getRegionValue } from './geo-map-data.js';
import { getPoints } from './geo-map-places.js';
import type { GeoMapHost } from './geo-map-host.js';
import type { WarGeoMapFlow } from './geo-map-types.js';

export interface GeoRow {
  name: string;
  kind: string;
  value: number | string | undefined;
}

/** The name of a flow end. */
function getEndName(names: Map<string, string>, end: WarGeoMapFlow['from']) {
  return typeof end === 'string'
    ? (names.get(end) ?? end)
    : `${end[1]}, ${end[0]}`;
}

/** Every figure the map shows, one row each. */
export function getRows(host: GeoMapHost): GeoRow[] {
  const names = new Map<string, string>();
  const rows: GeoRow[] = host.model.regions.map((region) => {
    const name = getRegionName(host, region);
    names.set(region.id, name);
    return {
      name,
      kind: host.formatText('geoMapKindRegion'),
      value: getRegionValue(host, region.id),
    };
  });
  for (const point of getPoints(host.points)) {
    const name = point.label ?? point.id ?? `${point.lat}, ${point.lon}`;
    if (point.id) names.set(point.id, name);
    rows.push({
      name,
      kind: host.formatText('geoMapKindPlace'),
      value: point.value,
    });
  }
  const flows: readonly WarGeoMapFlow[] = Array.isArray(host.flows)
    ? host.flows
    : [];
  for (const flow of flows)
    rows.push({
      name:
        flow.label ??
        `${getEndName(names, flow.from)} → ${getEndName(names, flow.to)}`,
      kind: host.formatText('geoMapKindFlow'),
      value: flow.value,
    });
  return rows;
}
