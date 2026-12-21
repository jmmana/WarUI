import type { WarPivotGridExportRow, WarPivotGridExportTable, WarPivotGridPdfBuild, WarPivotGridPdfOptions } from './pivot-export-types.js';
import { measurePdf, getPageOrder, getColumnPages, getRowPages } from './pivot-export-pdf-layout.js';
import { renderPdfPage, type PdfPageInput } from './pivot-export-pdf-draw.js';
import { createPdfBytes } from './pivot-export-pdf-objects.js';

// PDF

/** Builds a PDF of the table without dependencies. */
export function createPdf(
  t: WarPivotGridExportTable,
  o: WarPivotGridPdfOptions,
  now = new Date(),
  rows: readonly WarPivotGridExportRow[] = t.rows,
): WarPivotGridPdfBuild {
  const g = measurePdf(t, o, rows);
  const colPages = getColumnPages(t, o, g);
  const rowPages = getRowPages(t, o, rows, g);
  const combos = getPageOrder(o, colPages, rowPages);
  const input: PdfPageInput = {
    t,
    o,
    rows,
    g,
    colPages,
    rowPages,
    total: combos.length,
    now,
  };
  const pagesText: string[][] = [];
  const streams = combos.map((combo, idx) => {
    const page = renderPdfPage(input, combo, idx);
    pagesText.push(page.text);
    return page.stream;
  });
  return {
    bytes: createPdfBytes(streams, t, o, rows, g),
    pages: combos.length,
    pageWidth: g.W,
    pageHeight: g.H,
    fontSize: g.fs,
    columnPages: colPages.length,
    pagesText,
  };
}

/** Plain text of a PDF built here (for tests and previews). */
export function formatPdfText(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return s;
}
