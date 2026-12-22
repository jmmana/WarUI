/* Every projection by name; the equal-area one alone is in `projection.ts`. */
import type { WarGeoProjection } from './geo-types.js';
import {
  clampLatitude,
  createEqualAreaProjection,
  RAD,
  type GeoProject,
} from './projection.js';

/** Latitude at which the Mercator world becomes a square. */
export const MERCATOR_LIMIT = 85.0511287798066;

/** The projection function of a name, centred on the meridian `central`. */
export function createProjection(
  name: WarGeoProjection,
  central = 0,
): GeoProject {
  if (name === 'equal-area') return createEqualAreaProjection(central);
  if (name === 'equirectangular')
    return (lon, lat) => [(lon - central) * RAD, -clampLatitude(lat, 90) * RAD];
  return (lon, lat) => [
    (lon - central) * RAD,
    -Math.log(
      Math.tan(Math.PI / 4 + (clampLatitude(lat, MERCATOR_LIMIT) * RAD) / 2),
    ),
  ];
}
