import type { WarPivotGridExportRow, WarPivotGridExportTable, WarPivotGridPdfOptions } from './pivot-export-types.js';
import { formatDate } from './pivot-export-names.js';
import { computeColumnWidth, type PdfGeometry } from './pivot-export-pdf-layout.js';

/** Escapes text for a PDF string, replacing characters outside Latin-1. */
export const formatLatinText = (s: string): string =>
  [...s]
    .map((ch) => (ch.charCodeAt(0) < 256 ? ch : '?'))
    .join('')
    .replace(/[\\()]/g, (m) => `\\${m}`);

/** What drawing one page needs. */
export interface PdfPageInput {
  t: WarPivotGridExportTable;
  o: WarPivotGridPdfOptions;
  rows: readonly WarPivotGridExportRow[];
  g: PdfGeometry;
  colPages: number[][];
  rowPages: number[][];
  total: number;
  now: Date;
}

/** Replaces the page, title and date placeholders of a header or footer. */
function formatPlaceholders(
  input: PdfPageInput,
  s: string,
  n: number,
): string {
  return s
    .replace(/\{page\}/g, String(n))
    .replace(/\{pages\}/g, String(input.total))
    .replace(/\{title\}/g, input.t.title)
    .replace(/\{date\}/g, formatDate(input.now));
}

/** Draws one page and returns its content stream and its text. */
export function renderPdfPage(
  input: PdfPageInput,
  { rp, cp }: { rp: number; cp: number },
  idx: number,
): { stream: string; text: string[] } {
  const { t, o, rows, g } = input;
  const { fs, m, lineH, factor } = g;
  const repeatLabels = o.repeatRowLabels ?? true;
  const text: string[] = [];
  const ops: string[] = [];
  const cols = [
    ...(repeatLabels || cp === 0
      ? Array.from({ length: t.labelCols }, (_u, i) => i)
      : []),
    ...(input.colPages[cp] ?? []),
  ];
  let y = g.H - m.top;
  const put = (s: string, x: number, yy: number, b: boolean, right = false) => {
    const width = s.length * factor * fs;
    ops.push(
      `BT /${b ? 'F2' : 'F1'} ${fs.toFixed(2)} Tf ${(right ? x - width : x).toFixed(2)} ${yy.toFixed(2)} Td (${formatLatinText(s)}) Tj ET`,
    );
    text.push(s);
  };
  if (o.header) {
    put(formatPlaceholders(input, o.header, idx + 1), m.left, y - fs, true);
    y -= lineH * 1.5;
  }
  const drawLine = (cells: string[], b: boolean, numericFrom: number) => {
    let x = m.left;
    for (const c of cols) {
      const cw = computeColumnWidth(g, c);
      const v = cells[c] ?? '';
      if (c >= numericFrom) put(v, x + cw - 0.4 * fs, y - fs, b, true);
      else put(v, x, y - fs, b);
      x += cw;
    }
    y -= lineH;
  };
  if (idx === 0 || (o.repeatColumnHeaders ?? true) || rp === 0)
    for (const h of t.headers) drawLine(h, true, t.labelCols);
  for (const i of input.rowPages[rp] ?? []) {
    const r = rows[i] as WarPivotGridExportRow;
    drawLine([...r.labels, ...r.formatted], r.kind !== 'value', t.labelCols);
  }
  if (o.footer)
    put(formatPlaceholders(input, o.footer, idx + 1), m.left, m.bottom, false);
  return { stream: ops.join('\n'), text };
}
