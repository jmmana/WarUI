/** Document assembly of the `war-bar-chart` PDF writer: pages, metadata and tags. */
import { marginBox, pageBox } from './bar-chart-pdf.js';

import type { WarBarChartPdf } from './bar-chart-pdf.js';

import { computeSvgOps } from './bar-chart-pdf-svg.js';

import {
  computeEscapePdfText,
  formatNumber,
  computeLatin1,
  computeWinAnsi,
} from './bar-chart-pdf-text.js';

import {
  PdfWriter,
  computeUtf16,
  formatPdfDate,
  computeHashToHex,
} from './bar-chart-pdf-writer.js';
import type { PdfImage } from './bar-chart-pdf-writer.js';

import { createXmp, createStructure } from './bar-chart-pdf-tags.js';

import type { PdfContext, TableIds } from './bar-chart-pdf-tags.js';

export interface PdfInput {
  /** The chart as an SVG element in its own coordinates. */
  svg?: Element;
  width: number;
  height: number;
  image?: PdfImage;
  options: WarBarChartPdf;
  title: string;
  date: Date;
  locale?: string;
}

/** Replaces the page, pages, date and title tokens of a header or footer. */
export function applyTokens(
  template: string | undefined,
  values: { page: number; pages: number; date: string; title: string },
): string {
  return (template ?? '')
    .replaceAll('{page}', String(values.page))
    .replaceAll('{pages}', String(values.pages))
    .replaceAll('{date}', values.date)
    .replaceAll('{title}', values.title);
}

/** Formats the date in the locale, falling back to Latin digits for WinAnsi. */
function formatPrintableDate(input: PdfInput): string {
  const locale = input.locale || undefined;
  const dateText = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
  }).format(input.date);
  return computeWinAnsi(dateText).includes('?')
    ? new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        numberingSystem: 'latn',
      }).format(input.date)
    : dateText;
}

/** Allocates the object ids of the document. */
function computeIds(input: PdfInput, tagged: boolean, pageCount: number) {
  const { options } = input;
  // Ids: 1 catalog, 2 pages, 3 info, 4 font, 5 xmp, 6 struct root, 7 parent tree, then pages.
  const chartPage = 8;
  const ids = {
    catalog: 1,
    pages: 2,
    info: 3,
    font: 4,
    xmp: 5,
    structRoot: 6,
    parentTree: 7,
  };
  const pageIds = Array.from(
    { length: pageCount },
    (_, i) => chartPage + i * 2,
  );
  let next = chartPage + pageCount * 2;
  const imageId = input.image ? next++ : 0;
  const figureId = tagged ? next++ : 0;
  const tableIds: TableIds | undefined =
    tagged && options.table
      ? { table: next++, rows: [], cells: [] }
      : undefined;
  if (tableIds && options.table) {
    for (let r = 0; r <= options.table.rows.length; r++) {
      tableIds.rows.push(next++);
      tableIds.cells.push(options.table.head.map(() => next++));
    }
  }
  const docId = tagged ? next++ : 0;
  return { ids, pageIds, imageId, figureId, tableIds, docId };
}

/** Creates the layout, ids and strings shared by every part of the document. */
function createContext(input: PdfInput): PdfContext {
  const { options } = input;
  const [pw, ph] = pageBox(options.pageSize, options.orientation);
  const tagged = options.tagged === true;
  const pageCount = options.table ? 2 : 1;
  return {
    pw,
    ph,
    margin: marginBox(options.margins),
    title: (options.metadata ?? {}).title ?? input.title,
    printable: formatPrintableDate(input),
    tagged,
    pageCount,
    ...computeIds(input, tagged, pageCount),
  };
}

/** Creates the text of a header or footer band at a height. */
function createBand(c: PdfContext, text: string, y: number): string {
  return text
    ? `BT /F1 9 Tf 0.35 0.35 0.35 rg ${formatNumber(c.margin.left)} ${formatNumber(y)} Td (${computeEscapePdfText(text)}) Tj ET`
    : '';
}

/** Creates the header and footer bands of a page. */
function createPageBands(c: PdfContext, input: PdfInput, page: number) {
  const values = {
    page,
    pages: c.pageCount,
    date: c.printable,
    title: c.title,
  };
  return {
    header: createBand(
      c,
      applyTokens(input.options.header, values),
      c.ph - c.margin.top + 4,
    ),
    footer: createBand(
      c,
      applyTokens(input.options.footer, values),
      c.margin.bottom - 12,
    ),
  };
}

/** Creates the content stream of the chart page. */
function createChartContent(c: PdfContext, input: PdfInput): string {
  const n = formatNumber;
  const { margin, pw, ph } = c;
  // Chart fitted inside the margins, keeping its aspect ratio.
  const room = {
    w: pw - margin.left - margin.right,
    h: ph - margin.top - margin.bottom - 24,
  };
  const k = Math.min(room.w / input.width, room.h / input.height);
  const drawn = { w: input.width * k, h: input.height * k };
  const ox = margin.left + (room.w - drawn.w) / 2;
  const oy = ph - margin.top - 12 - drawn.h;
  const chartBody = input.image
    ? `q ${n(drawn.w)} 0 0 ${n(drawn.h)} ${n(ox)} ${n(oy)} cm /Im1 Do Q`
    : `q ${n(k)} 0 0 ${n(-k)} ${n(ox)} ${n(oy + drawn.h)} cm\n/F1 12 Tf\n${input.svg ? computeSvgOps(input.svg) : ''}\nQ`;
  const figure = c.tagged
    ? `/Figure <</MCID 0>> BDC\n${chartBody}\nEMC`
    : chartBody;
  const bands = createPageBands(c, input, 1);
  return [bands.header, figure, bands.footer].join('\n');
}

/** Creates the content stream of the table page, one marked-content id per cell. */
function createTableContent(c: PdfContext, input: PdfInput): string {
  const table = input.options.table;
  if (!table) return '';
  const { margin, pw, ph } = c;
  const colWidth =
    (pw - margin.left - margin.right) / Math.max(1, table.head.length);
  const rows = [table.head, ...table.rows];
  let y = ph - margin.top - 14;
  let mcid = 0;
  const cells: string[] = [];
  rows.forEach((row, r) => {
    row.forEach((cell, col) => {
      const text = `BT /F1 ${r ? 9 : 10} Tf 0 0 0 rg ${formatNumber(margin.left + col * colWidth)} ${formatNumber(y)} Td (${computeEscapePdfText(cell)}) Tj ET`;
      cells.push(
        c.tagged
          ? `/${r ? 'TD' : 'TH'} <</MCID ${mcid++}>> BDC ${text} EMC`
          : text,
      );
    });
    y -= 14;
  });
  const bands = createPageBands(c, input, 2);
  return [bands.header, ...cells, bands.footer].join('\n');
}

/** Writes the catalog, page tree, information and font objects. */
function createDocumentObjects(
  w: PdfWriter,
  c: PdfContext,
  input: PdfInput,
): void {
  const { options } = input;
  const { ids, tagged } = c;
  const meta = options.metadata ?? {};
  w.object(
    ids.catalog,
    `<< /Type /Catalog /Pages ${ids.pages} 0 R /Metadata ${ids.xmp} 0 R${tagged ? ` /MarkInfo << /Marked true >> /StructTreeRoot ${ids.structRoot} 0 R /Lang (${options.language ?? input.locale ?? 'en'}) /ViewerPreferences << /DisplayDocTitle true >>` : ''} >>`,
  );
  w.object(
    ids.pages,
    `<< /Type /Pages /Kids [${c.pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${c.pageCount} >>`,
  );
  w.object(
    ids.info,
    `<< /Title ${computeUtf16(c.title)} /Producer (WarUI) /Creator (WarUI war-bar-chart) /CreationDate (${formatPdfDate(input.date)})${meta.author ? ` /Author ${computeUtf16(meta.author)}` : ''}${meta.subject ? ` /Subject ${computeUtf16(meta.subject)}` : ''}${meta.keywords ? ` /Keywords ${computeUtf16(meta.keywords)}` : ''} >>`,
  );
  w.object(
    ids.font,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
  );
}

/** Writes the page, content and image objects. */
function createPageObjects(w: PdfWriter, c: PdfContext, input: PdfInput): void {
  const { ids, tagged, pw, ph } = c;
  const resources = `/Resources << /Font << /F1 ${ids.font} 0 R >>${input.image ? ` /XObject << /Im1 ${c.imageId} 0 R >>` : ''} >>`;
  const contents = [createChartContent(c, input), createTableContent(c, input)];
  c.pageIds.forEach((id, i) => {
    w.object(
      id,
      `<< /Type /Page /Parent ${ids.pages} 0 R /MediaBox [0 0 ${formatNumber(pw)} ${formatNumber(ph)}] ${resources} /Contents ${id + 1} 0 R${tagged ? ` /StructParents ${i} /Tabs /S` : ''} >>`,
    );
    w.object(id + 1, '', computeLatin1(contents[i]!));
  });
  if (input.image)
    w.object(
      c.imageId,
      `/Type /XObject /Subtype /Image /Width ${input.image.width} /Height ${input.image.height} /ColorSpace /DeviceRGB /BitsPerComponent 8${input.image.deflated ? ' /Filter /FlateDecode' : ''}`,
      input.image.data,
    );
}

/** Builds a PDF file. */
export function createPdf(input: PdfInput): Uint8Array {
  const writer = new PdfWriter();
  const c = createContext(input);
  const iso = input.date.toISOString();
  createDocumentObjects(writer, c, input);
  writer.object(
    c.ids.xmp,
    '/Type /Metadata /Subtype /XML',
    computeLatin1(computeWinAnsi(createXmp(c, input, iso))),
  );
  createPageObjects(writer, c, input);
  createStructure(writer, c, input);
  return writer.finish(
    c.ids.catalog,
    c.ids.info,
    computeHashToHex(`${c.title}${iso}`),
  );
}
