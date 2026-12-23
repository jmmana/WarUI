/* Values joined to regions, and the words and numbers shown for them. */
import { field } from '../chart-kit/chart-fields.js';
import type { ModelRegion } from './geo-map-model.js';
import type { WarGeoMapRegion } from './geo-map-types.js';
import type { GeoMapHost } from './geo-map-host.js';

/** The records of `data` by their region key. */
export function getRecordIndex(
  data: readonly unknown[] | undefined,
  keyField: string,
): Map<string, unknown> {
  const records = new Map<string, unknown>();
  for (const record of Array.isArray(data) ? data : []) {
    const key: unknown = field(record, keyField);
    if (typeof key === 'string' || typeof key === 'number')
      records.set(String(key), record);
  }
  return records;
}

/** The value of a region, read from its record. */
export function getRegionValue(
  host: GeoMapHost,
  key: string,
): number | string | undefined {
  return field(host.records.get(key), host.valueField) as
    number | string | undefined;
}

/** The name a region is shown with. */
export function getRegionName(host: GeoMapHost, region: ModelRegion): string {
  const name = region.properties[host.featureName];
  return typeof name === 'string' || typeof name === 'number'
    ? String(name)
    : region.id;
}

/** What events say about a region. */
export function getRegionDetail(
  host: GeoMapHost,
  region: ModelRegion,
): WarGeoMapRegion {
  return {
    key: region.id,
    name: getRegionName(host, region),
    value: getRegionValue(host, region.id),
    data: host.records.get(region.id),
    properties: region.properties,
  };
}

const formats = new WeakMap<
  GeoMapHost,
  { locale: string; options: unknown; format: Intl.NumberFormat }
>();

/** One number format per map: building it for thousands of regions is slow. */
function getFormat(host: GeoMapHost): Intl.NumberFormat {
  let held = formats.get(host);
  const { resolvedLocale: locale, valueFormat: options } = host;
  if (held?.locale !== locale || held.options !== options) {
    const format = new Intl.NumberFormat(locale, options);
    formats.set(host, (held = { locale, options, format }));
  }
  return held.format;
}

/** A category as text; objects have none. */
function formatCategory(value: unknown): string {
  return typeof value === 'string' || typeof value === 'boolean'
    ? String(value)
    : '';
}

/** A value as text: the number format and unit, a category, or "No data". */
export function formatGeoValue(host: GeoMapHost, value: unknown): string {
  if (value === undefined || value === null || value === '')
    return host.formatText('geoMapNoData');
  const number = Number(value);
  if (!Number.isFinite(number)) return formatCategory(value);
  if (host.formatter) return host.formatter(number);
  const text = getFormat(host).format(number);
  return host.unit ? `${text} ${host.unit}` : text;
}
