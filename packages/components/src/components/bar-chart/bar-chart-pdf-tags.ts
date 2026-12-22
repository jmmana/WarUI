/** Metadata packet and tagged structure of the `war-bar-chart` PDF writer. */
import type { PdfInput } from './bar-chart-pdf-build.js';
import { computeUtf16, computeEscapeXml } from './bar-chart-pdf-writer.js';
import type { PdfWriter } from './bar-chart-pdf-writer.js';
import type { marginBox } from './bar-chart-pdf.js';

export interface TableIds {
  table: number;
  rows: number[];
  cells: number[][];
}

export interface PdfContext {
  pw: number;
  ph: number;
  margin: ReturnType<typeof marginBox>;
  title: string;
  printable: string;
  tagged: boolean;
  pageCount: number;
  ids: Record<
    'catalog' | 'pages' | 'info' | 'font' | 'xmp' | 'structRoot' | 'parentTree',
    number
  >;
  pageIds: number[];
  imageId: number;
  figureId: number;
  tableIds: TableIds | undefined;
  docId: number;
}

/** Creates the XMP metadata packet. */
export function createXmp(c: PdfContext, input: PdfInput, iso: string): string {
  const meta = input.options.metadata ?? {};
  const title = computeEscapeXml(c.title);
  const author = meta.author
    ? `<dc:creator><rdf:Seq><rdf:li>${computeEscapeXml(meta.author)}</rdf:li></rdf:Seq></dc:creator>`
    : '';
  const subject = meta.subject
    ? `<dc:description><rdf:Alt><rdf:li xml:lang="x-default">${computeEscapeXml(meta.subject)}</rdf:li></rdf:Alt></dc:description>`
    : '';
  const keywords = meta.keywords
    ? `<pdf:Keywords>${computeEscapeXml(meta.keywords)}</pdf:Keywords>`
    : '';
  return `<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:pdf="http://ns.adobe.com/pdf/1.3/" xmlns:xmp="http://ns.adobe.com/xap/1.0/"><dc:title><rdf:Alt><rdf:li xml:lang="x-default">${title}</rdf:li></rdf:Alt></dc:title>${author}${subject}<pdf:Producer>WarUI</pdf:Producer>${keywords}<xmp:CreatorTool>WarUI war-bar-chart</xmp:CreatorTool><xmp:CreateDate>${iso}</xmp:CreateDate></rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>`;
}

/** Writes the table structure elements and returns the parent-tree entry. */
function createTableStructure(
  w: PdfWriter,
  c: PdfContext,
  tableIds: TableIds,
): string {
  const refs = (list: number[]) => list.map((id) => `${id} 0 R`).join(' ');
  w.object(
    tableIds.table,
    `<< /Type /StructElem /S /Table /P ${c.docId} 0 R /K [${refs(tableIds.rows)}] >>`,
  );
  const mcids: string[] = [];
  let mcid = 0;
  tableIds.rows.forEach((rowId, r) => {
    w.object(
      rowId,
      `<< /Type /StructElem /S /TR /P ${tableIds.table} 0 R /K [${refs(tableIds.cells[r]!)}] >>`,
    );
    tableIds.cells[r]!.forEach((cellId) => {
      w.object(
        cellId,
        `<< /Type /StructElem /S /${r ? 'TD' : 'TH'} /P ${rowId} 0 R /Pg ${c.pageIds[1]} 0 R /K ${mcid}${r ? '' : ' /A << /O /Table /Scope /Column >>'} >>`,
      );
      mcids.push(`${cellId} 0 R`);
      mcid++;
    });
  });
  return `1 [${mcids.join(' ')}]`;
}

/** Writes the structure tree of a tagged document, or empty placeholders. */
export function createStructure(
  w: PdfWriter,
  c: PdfContext,
  input: PdfInput,
): void {
  const { ids, docId, figureId, tableIds } = c;
  if (!c.tagged) {
    w.object(ids.structRoot, '<< >>');
    w.object(ids.parentTree, '<< >>');
    return;
  }
  const alt = input.options.description ?? input.title;
  w.object(
    ids.structRoot,
    `<< /Type /StructTreeRoot /K [${docId} 0 R] /ParentTree ${ids.parentTree} 0 R >>`,
  );
  const docKids = [figureId, ...(tableIds ? [tableIds.table] : [])];
  w.object(
    docId,
    `<< /Type /StructElem /S /Document /P ${ids.structRoot} 0 R /K [${docKids.map((id) => `${id} 0 R`).join(' ')}] >>`,
  );
  w.object(
    figureId,
    `<< /Type /StructElem /S /Figure /P ${docId} 0 R /Pg ${c.pageIds[0]} 0 R /K 0 /Alt ${computeUtf16(alt)} >>`,
  );
  const parents = [`0 [${figureId} 0 R]`];
  if (tableIds && input.options.table)
    parents.push(createTableStructure(w, c, tableIds));
  w.object(ids.parentTree, `<< /Nums [${parents.join(' ')}] >>`);
}
