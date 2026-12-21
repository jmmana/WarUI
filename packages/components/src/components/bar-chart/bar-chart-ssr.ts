/** Server-side rendering of a bar chart to a static, deterministic SVG string. */
export interface SsrOptions {
  data: readonly Record<string, unknown>[];
  categoryKey: string;
  series: readonly { key: string; label?: string }[];
  width?: number;
  height?: number;
  idPrefix?: string;
  locale?: string;
  orientation?: 'vertical' | 'horizontal';
  /** Width of a text run in px; defaults to an approximate per-character metric. */
  fontMetrics?: (text: string) => number;
  a11y?: {
    title?: string;
    description?: string;
    dataTable?: 'visible' | 'hidden' | 'off';
  };
  /** Browser-only options produce a warning here, never an exception. */
  [browserOnly: string]: unknown;
}
export interface SsrResult {
  svg: string;
  warnings: string[];
}

const supported = new Set([
  'data',
  'categoryKey',
  'series',
  'width',
  'height',
  'idPrefix',
  'locale',
  'orientation',
  'fontMetrics',
  'a11y',
]);

export const approxMetrics = (text: string): number => text.length * 6;

/** FNV-1a hash, stable across runtimes. */
export function hashString(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

const text = (v: unknown): string =>
  typeof v === 'string' || typeof v === 'number' ? String(v) : '';
const escapeXml = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
const num = (n: number) => String(Math.round(n * 100) / 100);

/** Derives an ID prefix from the data, so equal input yields equal IDs. */
export function autoPrefix(options: SsrOptions): string {
  return `war-${hashString(JSON.stringify([options.data, options.series]))}`;
}

interface SsrGeometry {
  horizontal: boolean;
  pad: { l: number; r: number; t: number; b: number };
  plotW: number;
  plotH: number;
  slot: number;
  barSize: number;
  max: number;
  prefix: string;
  metrics: (text: string) => number;
  height: number;
}

/** Renders the bar and label elements of every category. */
function renderParts(
  rows: { category: string; values: number[] }[],
  g: SsrGeometry,
): string[] {
  const {
    horizontal,
    pad,
    plotW,
    plotH,
    slot,
    barSize,
    max,
    prefix,
    metrics,
    height,
  } = g;
  const parts: string[] = [];
  rows.forEach((row, c) => {
    row.values.forEach((v, s) => {
      const along = c * slot + slot * 0.1 + s * barSize;
      const size = (v / max) * (horizontal ? plotW : plotH);
      const x = horizontal ? pad.l : pad.l + along;
      const y = horizontal ? pad.t + along : pad.t + plotH - size;
      const w = horizontal ? size : barSize;
      const h = horizontal ? barSize : size;
      parts.push(
        `<rect id="${prefix}-bar-${c}-${s}" class="bar s${s}" x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}"/>`,
      );
    });
    const label = escapeXml(row.category);
    const lw = metrics(row.category);
    const tx = horizontal ? pad.l - lw - 4 : pad.l + c * slot + slot / 2;
    const ty = horizontal ? pad.t + c * slot + slot / 2 : height - 8;
    parts.push(
      `<text class="label" x="${num(tx)}" y="${num(ty)}" text-anchor="${horizontal ? 'start' : 'middle'}">${label}</text>`,
    );
  });
  return parts;
}

/** Renders the to svg. */
export function renderToSVG(options: SsrOptions): SsrResult {
  const warnings: string[] = [];
  for (const key of Object.keys(options))
    if (!supported.has(key))
      warnings.push(`Option "${key}" needs a browser and was ignored.`);
  const width = options.width ?? 480;
  const height = options.height ?? 280;
  const prefix = options.idPrefix ?? autoPrefix(options);
  const metrics = options.fontMetrics ?? approxMetrics;
  const horizontal = options.orientation === 'horizontal';
  const series = options.series;
  const rows = options.data.map((d) => ({
    category: text(d[options.categoryKey]),
    values: series.map((s) => Number(d[s.key] ?? 0) || 0),
  }));
  const max = Math.max(1, ...rows.flatMap((r) => r.values));
  const pad = { l: 40, r: 8, t: 8, b: 24 };
  const plotW = width - pad.l - pad.r;
  const plotH = height - pad.t - pad.b;
  const slot = (horizontal ? plotH : plotW) / Math.max(1, rows.length);
  const barSize = (slot * 0.8) / Math.max(1, series.length);
  const parts = renderParts(rows, {
    horizontal,
    pad,
    plotW,
    plotH,
    slot,
    barSize,
    max,
    prefix,
    metrics,
    height,
  });
  const title = escapeXml(options.a11y?.title ?? 'Bar chart');
  const desc = escapeXml(
    options.a11y?.description ??
      `${series.length} series across ${rows.length} categories`,
  );
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" id="${prefix}" role="img" aria-labelledby="${prefix}-title ${prefix}-desc" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" data-war-state="${escapeXml(
      JSON.stringify({ d: options.data, c: options.categoryKey }),
    )}">` +
    `<title id="${prefix}-title">${title}</title><desc id="${prefix}-desc">${desc}</desc>` +
    parts.join('') +
    '</svg>';
  return { svg, warnings };
}

/** SVG plus an accessible table fallback with locale-formatted values. */
export function renderToHTML(options: SsrOptions): SsrResult {
  const { svg, warnings } = renderToSVG(options);
  const mode = options.a11y?.dataTable ?? 'hidden';
  if (mode === 'off') return { svg, warnings };
  const fmt = new Intl.NumberFormat(options.locale ?? 'en');
  const head = options.series
    .map((s) => `<th scope="col">${escapeXml(s.label ?? s.key)}</th>`)
    .join('');
  const body = options.data
    .map(
      (d) =>
        `<tr><th scope="row">${escapeXml(text(d[options.categoryKey]))}</th>${options.series
          .map((s) => `<td>${fmt.format(Number(d[s.key] ?? 0) || 0)}</td>`)
          .join('')}</tr>`,
    )
    .join('');
  const cls = mode === 'hidden' ? ' class="war-sr-only"' : '';
  const table = `<table${cls}><caption>${escapeXml(options.a11y?.title ?? 'Bar chart')}</caption><thead><tr><th scope="col"></th>${head}</tr></thead><tbody>${body}</tbody></table>`;
  return { svg: svg + table, warnings };
}
