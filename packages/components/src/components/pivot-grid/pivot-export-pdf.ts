import type { WarPivotGridExportRow, WarPivotGridExportTable, WarPivotGridPdfBuild, WarPivotGridPdfOptions } from './pivot-export-types.js';
import { measurePdf, orderPages, paginateColumns, paginateRows } from './pivot-export-pdf-layout.js';
import { drawPdfPage, type PdfPageInput } from './pivot-export-pdf-draw.js';
import { assemblePdf } from './pivot-export-pdf-objects.js';

// PDF

/** Builds a PDF of the table without dependencies. */
export function buildPdf(
  t: WarPivotGridExportTable,
  o: WarPivotGridPdfOptions,
  now = new Date(),
  rows: readonly WarPivotGridExportRow[] = t.rows,
): WarPivotGridPdfBuild {
  const g = measurePdf(t, o, rows);
  const colPages = paginateColumns(t, o, g);
  const rowPages = paginateRows(t, o, rows, g);
  const combos = orderPages(o, colPages, rowPages);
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
    const page = drawPdfPage(input, combo, idx);
    pagesText.push(page.text);
    return page.stream;
  });
  return {
    bytes: assemblePdf(streams, t, o, rows, g),
    pages: combos.length,
    pageWidth: g.W,
    pageHeight: g.H,
    fontSize: g.fs,
    columnPages: colPages.length,
    pagesText,
  };
}

/** Plain text of a PDF built here (for tests and previews). */
export function pdfText(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return s;
}
