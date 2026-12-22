/* What the user does to the map: zoom, move, choose and drill. */
import {
  clampView,
  viewBounds,
  zoomAt,
  type GeoView,
} from '@warlockcode/warui-core/geo/view';
import type { GeoBounds } from '@warlockcode/warui-core/geo/geo-types';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import { getRegionDetail } from './geo-map-data.js';
import type { GeoMapHost } from './geo-map-host.js';

/** Applies a view inside the limits and reports a change. */
export function setMapView(host: GeoMapHost, next: GeoView): boolean {
  const { width, height } = host.getSize();
  const view = clampView(next, width, height, host.maxZoom);
  const { k, x, y } = host.view;
  if (view.k === k && view.x === x && view.y === y) return false;
  host.view = view;
  host.tip = null;
  host.stack = null;
  host.emit('view-change', { zoom: view.k, x: view.x, y: view.y });
  return true;
}

/** Zooms about a shown point, by default the middle of the map. */
export function applyZoom(
  host: GeoMapHost,
  factor: number,
  px?: number,
  py?: number,
): boolean {
  if (host.noZoom) return false;
  const { width, height } = host.getSize();
  const moved = setMapView(
    host,
    zoomAt(host.view, factor, px ?? width / 2, py ?? height / 2),
  );
  if (moved)
    host.announcement = host.formatText('geoMapZoomLevel', {
      zoom: new Intl.NumberFormat(host.resolvedLocale, {
        maximumFractionDigits: 1,
      }).format(host.view.k),
    });
  return moved;
}

/** Shows world-unit bounds as large as the zoom limit allows. */
export function applyBoundsZoom(host: GeoMapHost, bounds: GeoBounds): void {
  if (host.noZoom) return;
  const { width, height } = host.getSize();
  const fit = host.getFit();
  const base: GeoBounds = [
    bounds[0] * fit.scale + fit.dx,
    bounds[1] * fit.scale + fit.dy,
    bounds[2] * fit.scale + fit.dx,
    bounds[3] * fit.scale + fit.dy,
  ];
  setMapView(host, viewBounds(base, width, height, host.maxZoom));
}

/** Where a world point is shown, in drawing pixels. */
export function getScreenPoint(
  host: GeoMapHost,
  [x, y]: readonly [number, number],
): [number, number] {
  const fit = host.getFit();
  const { k, x: dx, y: dy } = host.view;
  return [(x * fit.scale + fit.dx) * k + dx, (y * fit.scale + fit.dy) * k + dy];
}

/** Pans so that a world point is inside the shown area. */
export function syncViewToPoint(
  host: GeoMapHost,
  point: readonly [number, number],
): void {
  const { width, height } = host.getSize();
  const [x, y] = getScreenPoint(host, point);
  if (x >= 0 && x <= width && y >= 0 && y <= height) return;
  const { view } = host;
  setMapView(host, {
    k: view.k,
    x: view.x + width / 2 - x,
    y: view.y + height / 2 - y,
  });
}

/** Goes back one drill level. */
export function applyBack(host: GeoMapHost): void {
  handleFeatureCall<typeof import('./features/drill.js')>(
    host,
    'drill',
    (drill) => drill.applyDrill(host, host.path.slice(0, -1)),
  );
}

/** A click or Enter on a region: drills or selects, once that code is here. */
export function handleRegion(host: GeoMapHost, key: string): void {
  const region = host.model.regions.find((r) => r.id === key);
  if (!region) return;
  const detail = getRegionDetail(host, region);
  if (!host.emit('region-click', detail, { cancelable: true })) return;
  if (host.drill)
    handleFeatureCall<typeof import('./features/drill.js')>(
      host,
      'drill',
      (drill) => drill.applyDrill(host, [...host.path, key], region),
    );
  else if (host.selectionMode !== 'none')
    handleFeatureCall<typeof import('./features/selection.js')>(
      host,
      'selection',
      (selection) => selection.toggleSelected(host, key),
    );
}
