/** Pure serializers of `war-bar-chart` (CSV, JSON, SVG): no browser APIs, safe to import eagerly. */
import type { WarBarChartExport, WarBarChartRow } from './bar-chart-types.js';
import { isInjectionRisk } from '@warlockcode/warui-core/grid/formula-injection-guard';

export function toCsv(
  header: readonly string[],
  rows: readonly WarBarChartRow[],
  options: WarBarChartExport = {},
): string {
  const delimiter = options.delimiter ?? ',';
  const cell = (value: unknown) => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'number' && options.numberFormatter) {
      const text = options.numberFormatter(value);
      return text.includes(delimiter) ? `"${text}"` : text;
    }
    let text = typeof value === 'number' ? String(value) : `${value as string}`;
    // A leading =, +, - or @ would run as a formula in a spreadsheet.
    if (
      typeof value !== 'number' &&
      options.escapeFormulas !== false &&
      isInjectionRisk(text)
    )
      text = `'${text}`;
    return text.includes(delimiter) || /["\r\n]/.test(text)
      ? `"${text.replaceAll('"', '""')}"`
      : text;
  };
  const format = options.valueFormatter;
  const values = (r: WarBarChartRow) =>
    format ? r.values.map((v) => (v === null ? v : format(v))) : r.values;
  const lines = [header, ...rows.map((r) => [r.category, ...values(r)])].map(
    (line) => line.map(cell).join(delimiter),
  );
  return `${options.bom ? '﻿' : ''}${lines.join('\r\n')}`;
}

export function toJsonText(
  header: readonly string[],
  rows: readonly WarBarChartRow[],
): string {
  return JSON.stringify(
    rows.map((row) =>
      Object.fromEntries<string | number | null>(
        [row.category, ...row.values].map((value, i) => [header[i]!, value]),
      ),
    ),
    null,
    2,
  );
}

const painted = [
  'fill',
  'stroke',
  'stroke-width',
  'stroke-dasharray',
  'opacity',
  'font-family',
  'font-size',
  'font-weight',
  'filter',
];
const NS = 'http://www.w3.org/2000/svg';

/** Copies the painted computed styles of every element into its style attribute. */
function computeInlinePaintedStyles(
  source: SVGSVGElement,
  copy: SVGSVGElement,
) {
  const from = [...source.querySelectorAll('*')];
  copy.querySelectorAll('*').forEach((node, i) => {
    const computed = getComputedStyle(from[i]!);
    const style = painted
      .map((name) => [name, computed.getPropertyValue(name)])
      .filter(([, value]) => value)
      .map(([name, value]) => `${name}:${value}`)
      .join(';');
    node.setAttribute('style', style);
    for (const name of ['tabindex', 'part', 'class'])
      node.removeAttribute(name);
  });
}

/** Creates an SVG element with attributes. */
function createSvgNode(
  doc: Document,
  tag: string,
  attributes: Record<string, string>,
): Element {
  const node = doc.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attributes))
    node.setAttribute(key, value);
  return node;
}

/** Adds the title, caption and background, and returns the new height. */
function computeFrameChart(
  source: SVGSVGElement,
  copy: SVGSVGElement,
  options: WarBarChartExport,
): number {
  const add = (tag: string, attributes: Record<string, string>) =>
    createSvgNode(copy.ownerDocument, tag, attributes);
  const text = (content: string, y: number) => {
    const node = add('text', {
      x: '8',
      y: String(y),
      style: `font:600 14px sans-serif;fill:${getComputedStyle(source).color}`,
    });
    node.textContent = content;
    copy.append(node);
  };
  const top = options.title ? 24 : 0;
  if (options.title) {
    const group = add('g', { transform: `translate(0,${top})` });
    group.append(...copy.childNodes);
    copy.append(group);
    text(options.title, 18);
  }
  const height =
    Number(source.getAttribute('height')) + top + (options.caption ? 24 : 0);
  if (options.caption) text(options.caption, height - 8);
  if (options.background && options.background !== 'transparent')
    copy.prepend(
      add('rect', { width: '100%', height: '100%', fill: options.background }),
    );
  return height;
}

/** Standalone SVG with the computed paint of the drawing on screen. */
export function formatSvgText(
  source: SVGSVGElement,
  options: WarBarChartExport = {},
): string {
  const copy = source.cloneNode(true) as SVGSVGElement;
  computeInlinePaintedStyles(source, copy);
  if (options.includeAnnotations === false)
    copy.querySelectorAll('[data-annotation]').forEach((n) => n.remove());
  const width = Number(source.getAttribute('width'));
  const height = computeFrameChart(source, copy, options);
  copy.setAttribute('role', options.svg?.role ?? 'img');
  const desc = copy.querySelector('desc');
  if (desc && options.accessibility?.description)
    desc.textContent = options.accessibility.description;
  copy.setAttribute('xmlns', NS);
  copy.setAttribute('height', String(height));
  copy.setAttribute('viewBox', `0 0 ${width} ${height}`);
  copy.removeAttribute('style');
  copy.removeAttribute('class');
  return new XMLSerializer().serializeToString(copy);
}

/** Rasterises SVG text on a canvas; nothing leaves the browser. */

export { formatSvgText as toSvgText };
