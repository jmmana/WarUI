/* Where a camera step looks, and the way there. */
import {
  clampView,
  viewBounds,
  type GeoView,
} from '@warlockcode/warui-core/geo/view';
import type { GeoBounds } from '@warlockcode/warui-core/geo/geo-types';
import type { GeoMapHost } from './geo-map-host.js';
import type { WarGeoCameraStep } from './geo-map-types.js';

/** Base pixels of a longitude and latitude. */
function getBasePoint(
  host: GeoMapHost,
  lon: number,
  lat: number,
): [number, number] {
  const [x, y] = host.model.project(lon, lat);
  const { scale, dx, dy } = host.getFit();
  return [x * scale + dx, y * scale + dy];
}

/** The view that shows west, south, east and north, curved edges included. */
function getBoundsView(
  host: GeoMapHost,
  [west, south, east, north]: readonly [number, number, number, number],
): GeoView {
  const lons = [west, (west + east) / 2, east];
  const lats = [south, (south + north) / 2, north];
  const points = lons.flatMap((lon) =>
    lats.map((lat) => getBasePoint(host, lon, lat)),
  );
  const box: GeoBounds = [
    Math.min(...points.map((p) => p[0])),
    Math.min(...points.map((p) => p[1])),
    Math.max(...points.map((p) => p[0])),
    Math.max(...points.map((p) => p[1])),
  ];
  const { width, height } = host.getSize();
  return viewBounds(box, width, height, host.maxZoom);
}

/** The view a step ends on; a pause stays where it is. */
export function getStepView(host: GeoMapHost, step: WarGeoCameraStep): GeoView {
  const { view } = host;
  if (step.type === 'pause') return view;
  if (step.bounds) return getBoundsView(host, step.bounds);
  const { width, height } = host.getSize();
  const k = step.zoom ?? view.k;
  const [x, y] = step.center
    ? getBasePoint(host, ...step.center)
    : [(width / 2 - view.x) / view.k, (height / 2 - view.y) / view.k];
  // A place out of the map is held at its edge.
  return clampView(
    { k, x: width / 2 - x * k, y: height / 2 - y * k },
    width,
    height,
    host.maxZoom,
  );
}

/** The view at `t` of the way; `arc` pulls the zoom out in the middle. */
export function computeViewAt(
  from: GeoView,
  to: GeoView,
  t: number,
  size: { width: number; height: number },
  arc: boolean,
): GeoView {
  if (t >= 1) return to;
  const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  const middle = (view: GeoView) => [
    (size.width / 2 - view.x) / view.k,
    (size.height / 2 - view.y) / view.k,
  ];
  const [ax, ay] = middle(from) as [number, number];
  const [bx, by] = middle(to) as [number, number];
  const dip = arc ? 1 - 0.5 * Math.sin(Math.PI * eased) : 1;
  const k = Math.max(1, from.k * (to.k / from.k) ** eased * dip);
  const x = ax + (bx - ax) * eased;
  const y = ay + (by - ay) * eased;
  return { k, x: size.width / 2 - x * k, y: size.height / 2 - y * k };
}
