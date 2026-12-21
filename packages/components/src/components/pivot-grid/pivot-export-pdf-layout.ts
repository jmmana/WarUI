import type { WarPivotGridExportRow, WarPivotGridExportTable, WarPivotGridPdfOptions } from './pivot-export-types.js';

const PAGES = {
  a4: [595.28, 841.89],
  letter: [612, 792],
  legal: [612, 1008],
} as const;

/** Page size, margins, font size and column widths of a PDF export. */
export interface PdfGeometry {
  W: number;
  H: number;
  m: { top: number; right: number; bottom: number; left: number };
  fs: number;
  factor: number;
  colW: number[];
  nCols: number;
  labelEm: number;
  lineH: number;
  fam: string;
}

/** Measures the page, the font and the column widths. */
export function measurePdf(
  t: WarPivotGridExportTable,
  o: WarPivotGridPdfOptions,
  rows: readonly WarPivotGridExportRow[],
): PdfGeometry {
  const [w0, h0] = PAGES[o.pageSize ?? 'a4'];
  const land = (o.orientation ?? 'portrait') === 'landscape';
  const W = land ? h0 : w0;
  const H = land ? w0 : h0;
  const m =
    typeof o.margins === 'number'
      ? { top: o.margins, right: o.margins, bottom: o.margins, left: o.margins }
      : (o.margins ?? { top: 36, right: 36, bottom: 36, left: 36 });
  const base = o.fontSize ?? 9;
  const minFs = o.minFontSize ?? 6;
  const fam = o.fontFamily ?? 'helvetica';
  const factor = fam === 'courier' ? 0.6 : fam === 'times' ? 0.48 : 0.52;
  const lines: string[][] = [
    ...t.headers,
    ...rows.map((r) => [...r.labels, ...r.formatted]),
  ];
  const nCols = Math.max(...lines.map((l) => l.length), 1);
  const colW = Array.from(
    { length: nCols },
    (_u, c) => Math.max(...lines.map((l) => (l[c] ?? '').length), 3) * factor,
  );
  const usable = W - m.left - m.right;
  const labelEm = colW.slice(0, t.labelCols).reduce((a, b) => a + b, 0);
  const totalEm = colW.reduce((a, b) => a + b, 0) + nCols * 0.8;
  let fs = base;
  if ((o.fitMode ?? 'fitWidth') === 'fitWidth' && totalEm * base > usable)
    fs = Math.max(minFs, usable / totalEm);
  return { W, H, m, fs, factor, colW, nCols, labelEm, lineH: fs * 1.4, fam };
}

/** Width in points of a column. */
export const computeColumnWidth = (g: PdfGeometry, c: number): number =>
  ((g.colW[c] ?? 3) + 0.8) * g.fs;

/** Splits the value columns into pages that fit the page width. */
export function getColumnPages(
  t: WarPivotGridExportTable,
  o: WarPivotGridPdfOptions,
  g: PdfGeometry,
): number[][] {
  const repeatLabels = o.repeatRowLabels ?? true;
  const usable = g.W - g.m.left - g.m.right;
  const bodyCols = Array.from(
    { length: g.nCols - t.labelCols },
    (_u, i) => i + t.labelCols,
  );
  const colPages: number[][] = [];
  let cur: number[] = [];
  let acc = g.labelEm * g.fs + t.labelCols * 0.8 * g.fs;
  const labelW = acc;
  for (const c of bodyCols) {
    if (cur.length && acc + computeColumnWidth(g, c) > usable) {
      colPages.push(cur);
      cur = [];
      acc = repeatLabels ? labelW : 0;
    }
    cur.push(c);
    acc += computeColumnWidth(g, c);
  }
  if (cur.length || !colPages.length) colPages.push(cur);
  return colPages;
}

/** Splits the rows into pages, keeping groups together on request. */
export function getRowPages(
  t: WarPivotGridExportTable,
  o: WarPivotGridPdfOptions,
  rows: readonly WarPivotGridExportRow[],
  g: PdfGeometry,
): number[][] {
  const furniture =
    (o.header ? g.lineH * 1.5 : 0) + (o.footer ? g.lineH * 1.5 : 0);
  const avail = g.H - g.m.top - g.m.bottom - furniture;
  const perPage = Math.max(2, Math.floor(avail / g.lineH));
  const hdrN = t.headers.length;
  const repeatHdr = o.repeatColumnHeaders ?? true;
  const rowPages: number[][] = [];
  let page: number[] = [];
  const room = (first: boolean) => perPage - (first || repeatHdr ? hdrN : 0);
  const groupOf = (r: WarPivotGridExportRow) => r.path[0] ?? '';
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i] as WarPivotGridExportRow;
    if (
      o.keepGroupsTogether &&
      page.length &&
      groupOf(r) !== groupOf(rows[i - 1] as WarPivotGridExportRow)
    ) {
      let n = 0;
      while (
        i + n < rows.length &&
        groupOf(rows[i + n] as WarPivotGridExportRow) === groupOf(r)
      )
        n++;
      if (
        n <= room(rowPages.length === 0) &&
        page.length + n > room(rowPages.length === 0)
      ) {
        rowPages.push(page);
        page = [];
      }
    }
    if (page.length >= room(rowPages.length === 0)) {
      rowPages.push(page);
      page = [];
    }
    page.push(i);
  }
  if (page.length || !rowPages.length) rowPages.push(page);
  return rowPages;
}

/** Order in which the row and column pages are printed. */
export function getPageOrder(
  o: WarPivotGridPdfOptions,
  colPages: number[][],
  rowPages: number[][],
): { rp: number; cp: number }[] {
  const combos: { rp: number; cp: number }[] = [];
  if ((o.pageOrder ?? 'downThenOver') === 'downThenOver')
    for (let cp = 0; cp < colPages.length; cp++)
      for (let rp = 0; rp < rowPages.length; rp++) combos.push({ rp, cp });
  else
    for (let rp = 0; rp < rowPages.length; rp++)
      for (let cp = 0; cp < colPages.length; cp++) combos.push({ rp, cp });
  return combos;
}
