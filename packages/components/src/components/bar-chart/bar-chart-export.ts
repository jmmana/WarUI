/** Client-side export of `war-bar-chart`: CSV, JSON, SVG and PNG. */
import type { WarBarChartExport, WarBarChartRow } from './bar-chart-types.js';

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
      /^[=+\-@\t\r]/.test(text)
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

export function fileName(
  options: WarBarChartExport,
  label: string,
  extension: string,
  now = new Date(),
): string {
  const template = options.fileName ?? '{title}-{date}';
  const name = template
    .replace('{title}', label)
    .replace('{date}', now.toISOString().slice(0, 10))
    .replace(/[^\p{L}\p{N}._-]+/gu, '-')
    .replace(/^-+|-+$/g, '');
  return `${name || 'chart'}.${extension}`;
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

/** Standalone SVG with the computed paint of the drawing on screen. */
export function toSvgText(
  source: SVGSVGElement,
  options: WarBarChartExport = {},
): string {
  const copy = source.cloneNode(true) as SVGSVGElement;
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
  if (options.includeAnnotations === false)
    copy.querySelectorAll('[data-annotation]').forEach((n) => n.remove());
  const width = Number(source.getAttribute('width'));
  let height = Number(source.getAttribute('height'));
  const add = (tag: string, attributes: Record<string, string>) => {
    const node = copy.ownerDocument.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attributes))
      node.setAttribute(key, value);
    return node;
  };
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
  height += top + (options.caption ? 24 : 0);
  if (options.caption) text(options.caption, height - 8);
  if (options.background && options.background !== 'transparent')
    copy.prepend(
      add('rect', {
        width: '100%',
        height: '100%',
        fill: options.background,
      }),
    );
  copy.setAttribute('xmlns', NS);
  copy.setAttribute('height', String(height));
  copy.setAttribute('viewBox', `0 0 ${width} ${height}`);
  copy.removeAttribute('style');
  copy.removeAttribute('class');
  return new XMLSerializer().serializeToString(copy);
}

/** Rasterises SVG text on a canvas; nothing leaves the browser. */
export async function toPng(svgText: string, scale = 2): Promise<Blob> {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = image.width * scale;
  canvas.height = image.height * scale;
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('No image'))),
      'image/png',
    ),
  );
}

export function download(blob: Blob, name: string): void {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href));
}

/** Prints only the given SVG, from a hidden frame. */
export function printSvg(svgText: string, title: string): void {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0';
  document.body.append(frame);
  const page = frame.contentDocument!;
  page.title = title;
  const holder = page.createElement('div');
  holder.append(
    page.importNode(
      new DOMParser().parseFromString(svgText, 'image/svg+xml').documentElement,
      true,
    ),
  );
  (holder.firstElementChild as SVGElement).setAttribute(
    'style',
    'max-width:100%;height:auto',
  );
  page.body.append(holder);
  frame.contentWindow?.print();
  setTimeout(() => frame.remove(), 1000);
}
