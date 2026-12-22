import type { WarGeoProjection } from './geo-types.js';

const RAD = Math.PI / 180;
/** Latitude at which the Mercator world becomes a square. */
export const MERCATOR_LIMIT = 85.0511287798066;
const A1 = 1.340264;
const A2 = -0.081106;
const A3 = 0.000893;
const A4 = 0.003796;
const M = Math.sqrt(3) / 2;

/** Projects longitude and latitude to screen-oriented units (y grows downwards). */
export type GeoProject = (lon: number, lat: number) => [number, number];

/** Equal Earth (Šavrič, Patterson and Jenny, 2018), with angles in radians. */
function projectEqualEarth(lambda: number, phi: number): [number, number] {
  const theta = Math.asin(M * Math.sin(phi));
  const t2 = theta * theta;
  const t6 = t2 * t2 * t2;
  const slope = A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2);
  return [
    (lambda * Math.cos(theta)) / (M * slope),
    -theta * (A1 + A2 * t2 + t6 * (A3 + A4 * t2)),
  ];
}

/** The projection function of a name, centred on the meridian `central`. */
export function createProjection(
  name: WarGeoProjection,
  central = 0,
): GeoProject {
  if (name === 'equal-area')
    return (lon, lat) =>
      projectEqualEarth((lon - central) * RAD, clampLatitude(lat, 90) * RAD);
  if (name === 'equirectangular')
    return (lon, lat) => [(lon - central) * RAD, -clampLatitude(lat, 90) * RAD];
  return (lon, lat) => [
    (lon - central) * RAD,
    -Math.log(
      Math.tan(Math.PI / 4 + (clampLatitude(lat, MERCATOR_LIMIT) * RAD) / 2),
    ),
  ];
}

/** Keeps a latitude within `±limit`. */
function clampLatitude(lat: number, limit: number): number {
  return Math.max(-limit, Math.min(limit, lat));
}

/** A longitude moved by whole turns into `[central - 180, central + 180)`. */
export function wrapLongitude(lon: number, central = 0): number {
  return ((((lon - central + 180) % 360) + 360) % 360) + central - 180;
}
