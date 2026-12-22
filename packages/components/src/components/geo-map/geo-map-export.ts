/* SVG, PNG and CSV of the map; downloaded on the first export. */
import { toCsv, toSvgText } from '../bar-chart/bar-chart-serialize.js';
import {
  createDownload,
  createPng,
} from '../bar-chart/bar-chart-export-save.js';
import { getRows } from './geo-map-rows.js';
import type { GeoMapHost } from './geo-map-host.js';
import type { WarGeoMapExportKind } from './geo-map-types.js';

const NS = 'http://www.w3.org/2000/svg';

/** A colour as the page computes it. */
function getStyleValue(element: Element | null, name: string): string {
  return element ? getComputedStyle(element).getPropertyValue(name).trim() : '';
}

/** The computed value of a colour written with tokens. */
function resolveColor(host: GeoMapHost, value: string): string {
  const probe = host.ownerDocument.createElement('span');
  probe.style.setProperty('background-color', value);
  host.renderRoot.append(probe);
  const color = getStyleValue(probe, 'background-color');
  probe.remove();
  return color;
}

/** The label and colour of every legend row on screen. */
function getLegendRows(host: GeoMapHost): { label: string; fill: string }[] {
  const root = host.renderRoot;
  const ends = [...root.querySelectorAll('.scale .end')].map((node, i) => ({
    label: node.textContent.trim(),
    fill: resolveColor(
      host,
      i
        ? 'var(--war-geo-high, var(--_high))'
        : 'var(--war-geo-low, var(--_low))',
    ),
  }));
  const rows = [...root.querySelectorAll('.legend li, .no-data')].map(
    (node) => ({
      label: node.textContent.trim(),
      fill: getStyleValue(node.querySelector('.swatch'), 'background-color'),
    }),
  );
  return [...ends, ...rows];
}

/** One swatch with its label, its baseline at `y`. */
function createEntry(
  doc: Document,
  item: { label: string; fill: string },
  x: number,
  y: number,
  color: string,
): Element[] {
  const box = doc.createElementNS(NS, 'rect');
  const attributes = { x, y: y - 9, width: 10, height: 10 };
  for (const [key, value] of Object.entries(attributes))
    box.setAttribute(key, String(value));
  box.setAttribute('fill', item.fill || color);
  const text = doc.createElementNS(NS, 'text');
  text.setAttribute('x', String(x + 14));
  text.setAttribute('y', String(y));
  text.setAttribute('style', `font:12px sans-serif;fill:${color}`);
  text.textContent = item.label;
  return [box, text];
}

/** Draws the legend under the map and returns the added height. */
function renderLegendRows(
  host: GeoMapHost,
  target: Element,
  top: number,
  width: number,
): number {
  const color = getStyleValue(host, 'color');
  const items = getLegendRows(host);
  let x = 8;
  let y = top + 16;
  for (const item of items) {
    const size = item.label.length * 7 + 30;
    if (x + size > width && x > 8) {
      x = 8;
      y += 18;
    }
    target.append(...createEntry(target.ownerDocument, item, x, y, color));
    x += size;
  }
  return items.length ? y - top + 10 : 0;
}

/** The map and its legend as standalone SVG text, without tiles. */
export function getSvgText(host: GeoMapHost): string {
  const source = host.renderRoot.querySelector<SVGSVGElement>('.map svg');
  if (!source) throw new Error('The map has nothing to export');
  const text = toSvgText(source, {
    title: host.heading || undefined,
    background: getStyleValue(host, '--war-color-surface') || 'transparent',
    includeAnnotations: false,
  });
  const parsed = new DOMParser().parseFromString(text, 'image/svg+xml');
  const svg = parsed.documentElement;
  const width = Number(svg.getAttribute('width'));
  const top = Number(svg.getAttribute('height'));
  const height = top + renderLegendRows(host, svg, top, width);
  svg.setAttribute('height', String(height));
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('aria-label', host.label || host.heading || '');
  return new XMLSerializer().serializeToString(parsed);
}

/** The table behind the map as CSV text, safe against spreadsheet formulas. */
export function getCsvText(host: GeoMapHost): string {
  return toCsv(
    [
      host.formatText('geoMapName'),
      host.formatText('geoMapKind'),
      host.formatText('geoMapValue'),
    ],
    getRows(host).map((row) => ({
      key: row.name,
      datum: row,
      category: row.name,
      values: [row.kind, row.value ?? null] as (number | null)[],
    })),
  );
}

/** The drawing as a PNG. */
export function createPngBlob(host: GeoMapHost, scale = 2): Promise<Blob> {
  return createPng(getSvgText(host), scale);
}

/** Builds one kind of file and saves it. */
export async function emitDownload(
  host: GeoMapHost,
  kind: WarGeoMapExportKind,
): Promise<void> {
  const blob =
    kind === 'png'
      ? await createPngBlob(host)
      : new Blob([kind === 'svg' ? getSvgText(host) : getCsvText(host)], {
          type: kind === 'svg' ? 'image/svg+xml' : 'text/csv',
        });
  const name = (host.heading || host.label || 'map')
    .replace(/[^\p{L}\p{N}._-]+/gu, '-')
    .replace(/^-+|-+$/g, '');
  createDownload(blob, `${name || 'map'}.${kind}`);
}
