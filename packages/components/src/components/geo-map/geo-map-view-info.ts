/* Where the middle of the view is on the earth. */
import type { GeoMapHost } from './geo-map-host.js';
import { getRegionName } from './geo-map-data.js';
import type { WarGeoCamera } from './geo-map-types.js';

/** Longitude and latitude of a world point, by approaching it step by step. */
export function computeLonLat(
  project: (lon: number, lat: number) => [number, number],
  [x, y]: readonly [number, number],
  central: number,
): [number, number] {
  let lon = central;
  let lat = 0;
  for (let turn = 0; turn < 20; turn++) {
    const [px, py] = project(lon, lat);
    const [ax, ay] = project(lon + 0.01, lat);
    const [bx, by] = project(lon, lat + 0.01);
    const [a, b, c, d] = [ax - px, bx - px, ay - py, by - py];
    const det = (a * d - b * c) / 0.01;
    if (!det) break;
    lon += (d * (x - px) - b * (y - py)) / det;
    lat = Math.max(
      -89,
      Math.min(89, lat + (a * (y - py) - c * (x - px)) / det),
    );
    lon = Math.max(central - 179.9, Math.min(central + 179.9, lon));
  }
  return [lon, lat];
}

/** The view as a resolver is told about it. */
export function getCamera(host: GeoMapHost): WarGeoCamera {
  const { width, height } = host.getSize();
  const { k, x, y } = host.view;
  const { scale, dx, dy } = host.getFit();
  const world: [number, number] = [
    ((width / 2 - x) / k - dx) / scale,
    ((height / 2 - y) / k - dy) / scale,
  ];
  const distance = (center: readonly [number, number]) =>
    Math.hypot(center[0] - world[0], center[1] - world[1]);
  const [nearest] = [...host.model.regions].sort(
    (a, b) => distance(a.center) - distance(b.center),
  );
  return {
    zoom: k,
    bearing: 0,
    pitch: 0,
    center: computeLonLat(host.model.project, world, host.model.central),
    region: nearest && {
      key: nearest.id,
      name: getRegionName(host, nearest),
    },
  };
}

/** How far the shown area reaches from west to east, along its middle. */
export function getViewWidthKm(host: GeoMapHost): number {
  const { width, height } = host.getSize();
  const { k, x, y } = host.view;
  const { scale, dx, dy } = host.getFit();
  const readPoint = (screenX: number) =>
    computeLonLat(
      host.model.project,
      [((screenX - x) / k - dx) / scale, ((height / 2 - y) / k - dy) / scale],
      host.model.central,
    );
  const [west, latitude] = readPoint(0);
  const [east] = readPoint(width);
  return Math.abs(east - west) * 111.32 * Math.cos((latitude * Math.PI) / 180);
}
