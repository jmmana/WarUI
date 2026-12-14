import type { GridChartModel } from './chart-adapter-interface.js';

export interface GridChartExportOptions {
  readonly format: 'svg' | 'png';
  readonly width?: number;
  readonly height?: number;
  readonly background?: string;
}

/** Client-side SVG rendering of a chart model; size and background options are applied. No server involved. */
export function gridExportChartSvg(
  model: GridChartModel,
  opts: GridChartExportOptions,
): string {
  const width = opts.width ?? 480;
  const height = opts.height ?? 320;
  const values = model.series[0]?.values ?? [];
  const max = Math.max(1, ...values.map((v) => v ?? 0));
  const slot = values.length ? (width - 40) / values.length : 0;
  const bars = values
    .map((v, i) => {
      const h = Math.round(((v ?? 0) / max) * (height - 60));
      return `<rect x="${Math.round(20 + i * slot + slot * 0.1)}" y="${height - 30 - h}" width="${Math.round(slot * 0.8)}" height="${h}" fill="currentColor"/>`;
    })
    .join('');
  const bg = opts.background
    ? `<rect width="100%" height="100%" fill="${opts.background}"/>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${bg}${bars}</svg>`;
}

export function gridChartExportSize(svg: string): {
  width: number;
  height: number;
} {
  const w = /width="(\d+)"/.exec(svg);
  const h = /height="(\d+)"/.exec(svg);
  return { width: Number(w?.[1] ?? 0), height: Number(h?.[1] ?? 0) };
}
