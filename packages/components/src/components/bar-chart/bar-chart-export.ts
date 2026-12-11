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

const toBase64 = (bytes: Uint8Array): string => {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000)
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
};

const sameOrigin = (url: string): boolean =>
  new URL(url, document.baseURI).origin === location.origin;

async function fetchData(
  url: string,
  options: WarBarChartExport,
  what: string,
): Promise<{ bytes: Uint8Array; type: string }> {
  const crossed = !sameOrigin(url);
  try {
    const response = await fetch(url, {
      mode: 'cors',
      credentials:
        options.crossOrigin === 'use-credentials' ? 'include' : 'same-origin',
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return {
      bytes: new Uint8Array(await response.arrayBuffer()),
      type: response.headers.get('content-type') ?? 'application/octet-stream',
    };
  } catch (error) {
    throw new Error(
      crossed
        ? `Cannot embed ${what} ${url}: the server must allow CORS (${String(error)}).`
        : `Cannot embed ${what} ${url} (${String(error)}).`,
    );
  }
}

/** Families named by `font-family` declarations of the SVG text. */
export function familiesIn(svgText: string): string[] {
  const found = new Set<string>();
  for (const [, list] of svgText.matchAll(
    /font-family:([^;"]+(?:&quot;[^;]*&quot;)?[^;"]*)/g,
  ))
    for (const name of list!.replaceAll('&quot;', '').split(','))
      found.add(name.trim().replace(/^['"]|['"]$/g, ''));
  return [...found].filter(Boolean);
}

/** Inlines used fonts as @font-face data URLs and images as data URLs. */
export async function embedAssets(
  svgText: string,
  options: WarBarChartExport,
): Promise<string> {
  await document.fonts?.ready;
  const root = new DOMParser().parseFromString(
    svgText,
    'image/svg+xml',
  ).documentElement;
  if (options.embedFonts) {
    const used = familiesIn(svgText);
    const rules: string[] = [];
    for (const [family, data] of Object.entries(options.fonts ?? {})) {
      if (!used.includes(family)) continue;
      const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
      rules.push(
        `@font-face{font-family:"${family}";src:url(data:font/ttf;base64,${toBase64(bytes)}) format("truetype")}`,
      );
    }
    const given = new Set(Object.keys(options.fonts ?? {}));
    for (const sheet of [...document.styleSheets]) {
      let list: CSSRuleList;
      try {
        list = sheet.cssRules;
      } catch {
        continue;
      }
      for (const rule of [...list]) {
        if (!(rule instanceof CSSFontFaceRule)) continue;
        const family = rule.style
          .getPropertyValue('font-family')
          .replace(/^['"]|['"]$/g, '');
        if (!used.includes(family) || given.has(family)) continue;
        const source = /url\((['"]?)(.*?)\1\)/.exec(
          rule.style.getPropertyValue('src'),
        );
        if (!source) continue;
        const url = new URL(source[2]!, sheet.href ?? document.baseURI).href;
        const { bytes, type } = await fetchData(url, options, 'font');
        const body = rule.cssText.replace(
          /src:[^;]*;/,
          `src:url(data:${type};base64,${toBase64(bytes)});`,
        );
        rules.push(body);
      }
    }
    if (rules.length) {
      const style = root.ownerDocument.createElementNS(NS, 'style');
      if (options.nonce) style.setAttribute('nonce', options.nonce);
      style.textContent = rules.join('\n');
      root.prepend(style);
    }
  }
  if (options.embedImages)
    for (const image of root.querySelectorAll('image')) {
      const url =
        image.getAttribute('href') ??
        image.getAttributeNS('http://www.w3.org/1999/xlink', 'href');
      if (!url || url.startsWith('data:')) continue;
      const { bytes, type } = await fetchData(
        new URL(url, document.baseURI).href,
        options,
        'image',
      );
      image.setAttribute('href', `data:${type};base64,${toBase64(bytes)}`);
    }
  return new XMLSerializer().serializeToString(root);
}
