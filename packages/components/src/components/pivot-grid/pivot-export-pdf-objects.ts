import type { WarPivotGridExportRow, WarPivotGridExportTable, WarPivotGridPdfOptions } from './pivot-export-types.js';
import { formatLatinText } from './pivot-export-pdf-draw.js';
import type { PdfGeometry } from './pivot-export-pdf-layout.js';

/** Font names of the two faces a PDF export uses. */
function getFontNames(fam: string) {
  const fontName =
    fam === 'courier' ? 'Courier' : fam === 'times' ? 'Times' : 'Helvetica';
  const regular = fam === 'times' ? 'Times-Roman' : fontName;
  const bold = fam === 'times' ? 'Times-Bold' : `${fontName}-Bold`;
  return { regular, bold };
}

/** Structure tree objects of a tagged PDF. */
function updateStructure(
  objs: string[],
  structBase: number,
  t: WarPivotGridExportTable,
  o: WarPivotGridPdfOptions,
  rows: readonly WarPivotGridExportRow[],
  nCols: number,
) {
  const hdrN = t.headers.length;
  const dataRows = rows.length;
  const kids = Array.from(
    { length: hdrN + dataRows },
    (_u, i) => `${structBase + 2 + i} 0 R`,
  ).join(' ');
  objs[structBase] = `<< /Type /StructTreeRoot /K ${structBase + 1} 0 R >>`;
  objs[structBase + 1] =
    `<< /Type /StructElem /S /Table /P ${structBase} 0 R /K [${kids}] /Alt (${formatLatinText(o.chartAltText ?? t.title)}) >>`;
  for (let i = 0; i < hdrN + dataRows; i++) {
    const hdrRow = i < hdrN;
    objs[structBase + 2 + i] =
      `<< /Type /StructElem /S /TR /P ${structBase + 1} 0 R /A << /O /Table /Scope ${hdrRow ? '/Column' : '/Row'} /Cells ${nCols} /Kind /${hdrRow ? 'TH' : 'TD'} >> >>`;
  }
}

/** Serializes numbered objects with their cross-reference table. */
function formatPdf(objs: string[]): Uint8Array {
  let out = '%PDF-1.4\n';
  const offsets: number[] = [];
  for (let i = 1; i < objs.length; i++) {
    if (objs[i] === undefined) continue;
    offsets[i] = out.length;
    out += `${i} 0 obj\n${objs[i]}\nendobj\n`;
  }
  const xref = out.length;
  out += `xref\n0 ${objs.length}\n0000000000 65535 f \n`;
  for (let i = 1; i < objs.length; i++)
    out += `${String(offsets[i] ?? 0).padStart(10, '0')} 00000 n \n`;
  out += `trailer\n<< /Size ${objs.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  const bytes = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
  return bytes;
}

/** Assembles the PDF objects (catalog, pages, fonts, page streams) into bytes. */
export function createPdfBytes(
  streams: string[],
  t: WarPivotGridExportTable,
  o: WarPivotGridPdfOptions,
  rows: readonly WarPivotGridExportRow[],
  g: PdfGeometry,
): Uint8Array {
  const { regular, bold } = getFontNames(g.fam);
  // Objects: 1 catalog, 2 pages, 3 F1, 4 F2, then page+content pairs, then structure.
  const objs: string[] = [];
  const kids = streams.map((_s, i) => `${5 + i * 2} 0 R`);
  const structBase = 5 + streams.length * 2;
  objs[1] = `<< /Type /Catalog /Pages 2 0 R${o.tagged ? ` /MarkInfo << /Marked true >> /StructTreeRoot ${structBase} 0 R /Lang (${t.locale || 'en'})` : ''} >>`;
  objs[2] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${streams.length} >>`;
  objs[3] = `<< /Type /Font /Subtype /Type1 /BaseFont /${regular} /Encoding /WinAnsiEncoding >>`;
  objs[4] = `<< /Type /Font /Subtype /Type1 /BaseFont /${bold} /Encoding /WinAnsiEncoding >>`;
  streams.forEach((s, i) => {
    objs[5 + i * 2] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${g.W} ${g.H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + i * 2} 0 R${o.tagged ? ' /StructParents 0' : ''} >>`;
    objs[6 + i * 2] = `<< /Length ${s.length} >>\nstream\n${s}\nendstream`;
  });
  if (o.tagged) updateStructure(objs, structBase, t, o, rows, g.nCols);
  return formatPdf(objs);
}
