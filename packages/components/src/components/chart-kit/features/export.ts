/* Optional export code of the chart base: SVG and CSV text and the token list. */
import { toCsv, toSvgText } from '../../bar-chart/bar-chart-serialize.js';
import type { WarChartElement } from '../chart-element.js';

const tokenNames = [
  'primary',
  'success',
  'warning',
  'danger',
  'info',
  'secondary',
  'surface',
  'on-surface',
  'border',
];

/** Every token the chart reads, one `--name: value;` line each. */
export function exportTokens(element: HTMLElement): string {
  const style = element.ownerDocument.defaultView?.getComputedStyle(element);
  const names = [
    ...tokenNames.map((name) => `--war-color-${name}`),
    ...Array.from({ length: 12 }, (_, i) => `--war-chart-color-${i + 1}`),
    '--war-chart-background',
    '--war-chart-label-color',
    '--war-chart-label-size',
    '--war-chart-track-color',
    '--war-chart-font-size',
    '--war-chart-line-height',
  ];
  return names
    .map((name) => `${name}: ${style?.getPropertyValue(name).trim() ?? ''};`)
    .join('\n');
}

/** The chart as SVG text. */
export function toSVG(host: WarChartElement): string {
  const node = host.renderRoot.querySelector('svg');
  if (!node) throw new Error('The chart has nothing to export');
  return toSvgText(node, {
    title: host.heading || undefined,
    caption: host.caption || undefined,
  });
}

/** The table data as CSV text. */
export function toCSV(host: WarChartElement): string {
  const { header, rows } = host.getTableData();
  return toCsv(header, rows);
}
