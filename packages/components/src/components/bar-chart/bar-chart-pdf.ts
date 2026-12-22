/** Built-in PDF 1.7 writer of `war-bar-chart`: vector or raster pages, metadata and tags. No dependencies. */

export type PdfPageSize = 'A4' | 'A3' | 'Letter' | 'Legal' | [number, number];

export interface WarBarChartPdf {
  pageSize?: PdfPageSize;
  orientation?: 'portrait' | 'landscape';
  /** Millimetres; one number for all sides. Default 15. */
  margins?:
    number | { top?: number; right?: number; bottom?: number; left?: number };
  /** `{page}`, `{pages}`, `{date}` and `{title}` are replaced. */
  header?: string;
  footer?: string;
  metadata?: {
    title?: string;
    author?: string;
    subject?: string;
    keywords?: string;
  };
  /** `vector` draws paths and text; `raster` embeds a picture. Default `vector`. */
  mode?: 'vector' | 'raster';
  /** Pixel ratio of the raster picture. Default 2. */
  scale?: number;
  /** Adds MarkInfo, a structure tree, Figure alt text and the language. */
  tagged?: boolean;
  /** Language of the document, e.g. `en-US`. */
  language?: string;
  /** Alt text of the chart; generated when missing. */
  description?: string;
  /** Adds a tagged table of the data after the chart. */
  table?: { head: string[]; rows: string[][] };
  /** Fonts to embed by name; TrueType binaries. */
  fonts?: Record<string, ArrayBuffer | Uint8Array>;
}

/** Page sizes in PDF points. */
export const pageSizes: Record<string, [number, number]> = {
  A4: [595.28, 841.89],
  A3: [841.89, 1190.55],
  Letter: [612, 792],
  Legal: [612, 1008],
};

const MM = 72 / 25.4;

export function pageBox(
  size: PdfPageSize | undefined,
  orientation: 'portrait' | 'landscape' = 'portrait',
): [number, number] {
  const [w, h] = Array.isArray(size)
    ? size
    : (pageSizes[size ?? 'A4'] ?? pageSizes.A4!);
  return orientation === 'landscape'
    ? [Math.max(w, h), Math.min(w, h)]
    : [Math.min(w, h), Math.max(w, h)];
}

export function marginBox(margins: WarBarChartPdf['margins']): {
  top: number;
  right: number;
  bottom: number;
  left: number;
} {
  const m =
    typeof margins === 'number'
      ? { top: margins, right: margins, bottom: margins, left: margins }
      : (margins ?? {});
  const pick = (v: number | undefined) => (v ?? 15) * MM;
  return {
    top: pick(m.top),
    right: pick(m.right),
    bottom: pick(m.bottom),
    left: pick(m.left),
  };
}

export {
  createPdf as buildPdf,
  applyTokens as fillTokens,
} from './bar-chart-pdf-build.js';
export type { PdfInput } from './bar-chart-pdf-build.js';
export { parseColor } from './bar-chart-pdf-color.js';
export { parseOps as pathOps } from './bar-chart-pdf-path.js';
export { computeRasterise as rasterise } from './bar-chart-pdf-raster.js';
export {
  computeFontSize as fontSize,
  computeSvgOps as svgOps,
} from './bar-chart-pdf-svg.js';
export {
  computeLatin1 as latin1,
  computeTextWidth as textWidth,
  computeWinAnsi as winAnsi,
} from './bar-chart-pdf-text.js';
export { PdfWriter } from './bar-chart-pdf-writer.js';
export type { PdfImage } from './bar-chart-pdf-writer.js';
