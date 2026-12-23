/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment */
import type { BarChartHost } from '../bar-chart-host.js';
import { getTongue } from '../bar-chart-series-text.js';
import { buildPdf, rasterise, type WarBarChartPdf } from '../bar-chart-pdf.js';

type Host = Record<string, any>;
/** Builds the PDF file of the chart, as vector drawing or raster picture. */
export async function createPdfExport(host: Host, options: WarBarChartPdf = {}): Promise<Blob> {
    const pdf: WarBarChartPdf = { ...host.exportOptions?.pdf, ...options };
    await document.fonts?.ready;
    const svgText = host.toSVG();
    const root = new DOMParser().parseFromString(
      svgText,
      'image/svg+xml',
    ).documentElement;
    const width = Number(root.getAttribute('width'));
    const height = Number(root.getAttribute('height'));
    const description =
      pdf.description ??
      host.exportOptions?.accessibility?.description ??
      host.generateDescription();
    const bytes = buildPdf({
      svg: pdf.mode === 'raster' ? undefined : root,
      image:
        pdf.mode === 'raster'
          ? await rasterise(
              svgText,
              width,
              height,
              pdf.scale ?? host.exportOptions?.scale ?? 2,
            )
          : undefined,
      width,
      height,
      options: {
        ...pdf,
        description,
        language: pdf.language ?? (getTongue(host as BarChartHost) || 'en'),
        table: pdf.table,
      },
      title: host.exportOptions?.title ?? host.label,
      date: new Date(),
      locale: getTongue(host as BarChartHost) || undefined,
    });
    return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

/** Former name, kept for deep imports of this module. */
export { createPdfExport as exportPdf };
