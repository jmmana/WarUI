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
function readStyle(element: Element | null, name: string): string {
  return element ? getComputedStyle(element).getPropertyValue(name).trim() : '';
}

/** Draws the legend rows under the map and returns the added height. */
function appendLegend(
  host: GeoMapHost,
  target: Element,
  top: number,
  width: number,
): number {
  const root = host.renderRoot;
  const color = readStyle(host, 'color');
  const items = [...root.querySelectorAll('.legend li, .no-data')].map(
    (node) => ({
      label: node.textContent.trim(),
      fill: readStyle(node.querySelector('.swatch'), 'background-color'),
    }),
  );
  const ends = [...root.querySelectorAll('.scale .end')];
  if (ends.length)
    items.unshift({
      label: ends.map((n) => n.textContent.trim()).join(' – '),
      fill: readStyle(root.querySelector('.region:not(.missing)'), 'fill'),
    });
  let x = 8;
  let y = top + 16;
  for (const item of items) {
    const size = item.label.length * 7 + 30;
    if (x + size > width && x > 8) {
      x = 8;
      y += 18;
    }
    const box = target.ownerDocument.createElementNS(NS, 'rect');
    for (const [key, value] of Object.entries({
      x,
      y: y - 9,
      width: 10,
      height: 10,
      fill: item.fill || color,
    }))
      box.setAttribute(key, String(value));
    const text = target.ownerDocument.createElementNS(NS, 'text');
    text.setAttribute('x', String(x + 14));
    text.setAttribute('y', String(y));
    text.setAttribute('style', `font:12px sans-serif;fill:${color}`);
    text.textContent = item.label;
    target.append(box, text);
    x += size;
  }
  return items.length ? y - top + 10 : 0;
}

/** The map and its legend as standalone SVG text, without tiles. */
export function toSvg(host: GeoMapHost): string {
  const source = host.renderRoot.querySelector<SVGSVGElement>('.map svg');
  if (!source) throw new Error('The map has nothing to export');
  const text = toSvgText(source, {
    title: host.heading || undefined,
    background: readStyle(host, '--war-color-surface') || 'transparent',
    includeAnnotations: false,
  });
  const parsed = new DOMParser().parseFromString(text, 'image/svg+xml');
  const svg = parsed.documentElement;
  const width = Number(svg.getAttribute('width'));
  const top = Number(svg.getAttribute('height'));
  const height = top + appendLegend(host, svg, top, width);
  svg.setAttribute('height', String(height));
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('aria-label', host.label || host.heading || '');
  return new XMLSerializer().serializeToString(parsed);
}

/** The table behind the map as CSV text, safe against spreadsheet formulas. */
export function toCsvText(host: GeoMapHost): string {
  return toCsv(
    [
      host.text('geoMapName'),
      host.text('geoMapKind'),
      host.text('geoMapValue'),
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
export function toPng(host: GeoMapHost, scale = 2): Promise<Blob> {
  return createPng(toSvg(host), scale);
}

/** Builds one kind of file and saves it. */
export async function downloadFile(
  host: GeoMapHost,
  kind: WarGeoMapExportKind,
): Promise<void> {
  const blob =
    kind === 'png'
      ? await toPng(host)
      : new Blob([kind === 'svg' ? toSvg(host) : toCsvText(host)], {
          type: kind === 'svg' ? 'image/svg+xml' : 'text/csv',
        });
  const name = (host.heading || host.label || 'map')
    .replace(/[^\p{L}\p{N}._-]+/gu, '-')
    .replace(/^-+|-+$/g, '');
  createDownload(blob, `${name || 'map'}.${kind}`);
}
