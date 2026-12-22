/* Points, clusters and flow lines over the regions. */
import { svg, type SVGTemplateResult } from 'lit';
import {
  clusterPoints,
  type GeoCluster,
} from '@warlockcode/warui-core/geo/cluster';
import {
  createBounds,
  extendBounds,
  findNeighbour,
} from '@warlockcode/warui-core/geo/view';
import { cssomStyle } from '../../../base/cssom-style.js';
import { formatGeoValue } from '../geo-map-data.js';
import { getScreenPoint, applyBoundsZoom } from '../geo-map-actions.js';
import { createLocator, getPoints } from '../geo-map-places.js';
import type { GeoMapHost } from '../geo-map-host.js';
import type { WarGeoMapFlow, WarGeoMapPoint } from '../geo-map-types.js';
export { layerStyles as styles } from '../geo-map-layer-styles.js';

interface Marker extends GeoCluster {
  radius: number;
}

interface Layout {
  key: string;
  points: WarGeoMapPoint[];
  located: { x: number; y: number; value: number }[];
  markers: Marker[];
}

const layouts = new WeakMap<object, Layout>();

/** Points in world units, projected once per model. */
function getLocatedPoints(host: GeoMapHost): Layout['located'] {
  return getPoints(host.points).map((p) => {
    const [x, y] = host.model.project(p.lon, p.lat);
    return { x, y, value: Number(p.value) || 0 };
  });
}

/** Markers for the current zoom; recomputed only when the zoom or data change. */
function getLayout(host: GeoMapHost): Layout {
  const unit = 1 / (host.getFit().scale * host.view.k);
  const cell = host.noCluster ? 0 : host.clusterRadius * unit;
  // Zoom steps of a quarter power of two keep clusters stable while pinching.
  const step = cell ? 2 ** (Math.round(Math.log2(cell) * 4) / 4) : 0;
  const key = `${step}|${host.model.unit}|${host.model.central}`;
  const held = layouts.get(host);
  if (held?.key === key && held.points === host.points) return held;
  const points = getPoints(host.points);
  const located = getLocatedPoints(host);
  const groups = clusterPoints(located, step);
  const largest = located.reduce((m, p) => Math.max(m, p.value), 0);
  const markers = groups.map((group) => ({
    ...group,
    radius: getRadius(group, largest),
  }));
  const layout = { key, points: host.points!, located, markers };
  layouts.set(host, { ...layout, points: host.points! });
  return { ...layout, points };
}

/** Bubble radius in pixels: the area follows the value. */
function getRadius(group: GeoCluster, largest: number): number {
  if (group.members.length > 1)
    return Math.min(22, 9 + Math.sqrt(group.members.length));
  return largest > 0
    ? 4 + 12 * Math.sqrt(Math.max(0, group.value) / largest)
    : 5;
}

/** The text of a marker: the point and its value, or how many it groups. */
export function formatMarker(
  host: GeoMapHost,
  index: number,
): { title: string; lines: string[] } {
  const marker = getLayout(host).markers[index]!;
  const points = getPoints(host.points);
  const first = points[marker.members[0]!]!;
  const value = marker.members.some((i) => points[i]!.value !== undefined)
    ? [formatGeoValue(host, marker.value)]
    : [];
  return {
    title:
      marker.members.length > 1
        ? host.formatText('geoMapCluster', { count: marker.members.length })
        : (first.label ?? first.id ?? host.formatText('geoMapKindPlace')),
    lines: value,
  };
}

/** World position of a marker. */
export function getMarkerCenter(
  host: GeoMapHost,
  index: number,
): [number, number] {
  const marker = getLayout(host).markers[index]!;
  return [marker.x, marker.y];
}

/** A click or Enter on a marker: zooms into a cluster or reports a point. */
export function handleMarker(host: GeoMapHost, index: number): void {
  const layout = getLayout(host);
  const marker = layout.markers[index];
  if (!marker) return;
  const all = getPoints(host.points);
  const points = marker.members.map((i) => all[i]!);
  if (!host.emit('point-click', { points }, { cancelable: true })) return;
  if (points.length < 2) return;
  const bounds = createBounds();
  for (const i of marker.members)
    extendBounds(bounds, layout.located[i]!.x, layout.located[i]!.y);
  host.markerFocus = 0;
  applyBoundsZoom(host, bounds);
}

/** The marker an arrow key leads to. */
export function getNeighbourMarker(
  host: GeoMapHost,
  from: number,
  key: 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight',
): number {
  const points = getLayout(host).markers.map((m): [number, number] => [
    m.x,
    m.y,
  ]);
  return findNeighbour(points, from, key);
}

/** One flow as a curve with a dot at its end. */
function renderFlow(
  flow: WarGeoMapFlow,
  ends: [number, number, number, number],
  width: number,
  unit: number,
): SVGTemplateResult {
  const [x1, y1, x2, y2] = ends;
  const cx = (x1 + x2) / 2 + (y2 - y1) * 0.2;
  const cy = (y1 + y2) / 2 - (x2 - x1) * 0.2;
  return svg`<path class="flow" part="flow" vector-effect="non-scaling-stroke"
      d="M${x1},${y1}Q${cx},${cy} ${x2},${y2}"
      style=${cssomStyle({ 'stroke-width': `${width}px` })}
      data-flow=${flow.label ?? ''}></path>
    <circle class="flow-end" cx=${x2} cy=${y2} r=${(width / 2 + 2) * unit}></circle>`;
}

/** Flow lines, thicker for larger values. */
function renderFlows(host: GeoMapHost, unit: number): SVGTemplateResult[] {
  const flows: readonly WarGeoMapFlow[] = Array.isArray(host.flows)
    ? host.flows
    : [];
  const locate = createLocator(
    getPoints(host.points),
    host.model.regions,
    host.model.project,
  );
  const largest = flows.reduce((m, f) => Math.max(m, Number(f.value) || 0), 0);
  return flows.flatMap((flow) => {
    const from = locate(flow.from);
    const to = locate(flow.to);
    if (!from || !to) return [];
    const width = largest
      ? 1 + (5 * Math.max(0, Number(flow.value) || 0)) / largest
      : 2;
    return [renderFlow(flow, [...from, ...to], width, unit)];
  });
}

/** One bubble or cluster, the same size at every zoom. */
function renderMarker(
  host: GeoMapHost,
  marker: Marker,
  index: number,
  unit: number,
): SVGTemplateResult {
  const points = getPoints(host.points);
  const isCluster = marker.members.length > 1;
  const color = isCluster ? undefined : points[marker.members[0]!]!.color;
  const { title, lines } = formatMarker(host, index);
  return svg`<g class="marker ${isCluster ? 'cluster' : ''}" role="button"
    part=${isCluster ? 'cluster' : 'point'} data-marker=${index}
    tabindex=${index === host.markerFocus ? 0 : -1}
    aria-label=${[title, ...lines].join(', ')}
    transform="translate(${marker.x} ${marker.y}) scale(${unit})">
    <circle r=${marker.radius} style=${cssomStyle(color ? { fill: color } : {})}></circle>
    ${isCluster ? svg`<text dy="0.35em" text-anchor="middle">${marker.members.length}</text>` : ''}
  </g>`;
}

/** Flows and the markers inside the shown area. */
export function render(host: GeoMapHost): SVGTemplateResult {
  const unit = 1 / (host.getFit().scale * host.view.k);
  const { markers } = getLayout(host);
  const { width, height } = host.getSize();
  return svg`<g class="flows">${renderFlows(host, unit)}</g>
    <g class="markers">${markers.map((marker, i) => {
      const [x, y] = getScreenPoint(host, [marker.x, marker.y]);
      const isShown = x > -30 && x < width + 30 && y > -30 && y < height + 30;
      return isShown || i === host.markerFocus
        ? renderMarker(host, marker, i, unit)
        : '';
    })}</g>`;
}
