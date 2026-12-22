/* What each change of a property has to rebuild. */
import type { PropertyValues } from 'lit';
import { clampView } from '@warlockcode/warui-core/geo/view';
import { createColors } from './geo-map-colors.js';
import {
  formatGeoValue,
  getRegionValue,
  getRecordIndex,
} from './geo-map-data.js';
import type { GeoMapHost } from './geo-map-host.js';
import { createModel } from './geo-map-model.js';
import { getPlaces } from './geo-map-places.js';
import { loadRegions } from './geo-map-source.js';

/** Properties that only move what is drawn: the region paths stay as they are. */
const LIGHT = new Set<PropertyKey>([
  'view',
  'tip',
  'announcement',
  'isTableOpen',
  'markerFocus',
  'table',
]);
const MODEL = ['shapes', 'points', 'flows', 'projection', 'tileUrl'];
const COLORS = [
  'shapes',
  'data',
  'keyField',
  'valueField',
  'scale',
  'steps',
  'classMethod',
  'breaks',
  'colors',
  'unit',
  'valueFormat',
  'formatter',
  'locale',
];

/** Joins the values to the regions and builds their colour scale. */
function updateColors(host: GeoMapHost): void {
  host.records = getRecordIndex(host.data, host.keyField);
  host.colorScale = createColors(
    host.model.regions.map((r) => getRegionValue(host, r.id)),
    {
      scale: host.scale,
      steps: host.steps,
      classMethod: host.classMethod,
      breaks: host.breaks,
      colors: host.colors,
      format: (value) => formatGeoValue(host, value),
    },
  );
}

/** Reads the source and rebuilds the model and colours when they are stale. */
export function updateMap(host: GeoMapHost, changed: PropertyValues): void {
  const has = (names: string[]) => names.some((name) => changed.has(name));
  if (
    has(['regions', 'featureKey', 'objectName']) ||
    (typeof host.regions === 'function' && changed.has('path'))
  )
    loadRegions(host);
  // Reading a source sets `shapes`, which `changed` then includes.
  if (!host.model || has(MODEL))
    host.model = createModel(
      host.shapes,
      getPlaces(host.points, host.flows),
      host.projection || (host.tileUrl ? 'mercator' : 'equal-area'),
    );
  if (!host.colorScale || has(COLORS)) updateColors(host);
  if ([...changed.keys()].some((name) => !LIGHT.has(name))) host.version++;
}

/** Keeps the same part of the map in view when the width changes. */
export function applyWidth(host: GeoMapHost, width: number): void {
  const next = Math.round(width);
  if (!next || next === host.measured) return;
  const ratio = next / host.getSize().width;
  const { k, x, y } = host.view;
  host.measured = next;
  host.view = clampView(
    { k, x: x * ratio, y },
    next,
    host.height,
    host.maxZoom,
  );
}
