/**
 * GRID-A20-F13: zero-dependency PDF export. A deterministic layout model
 * paginates the normalized export model (F23) into pages with a title,
 * repeated header rows, fit modes and page numbers; the writer emits PDF 1.7
 * with embedded, subset TrueType fonts and, by default, a tagged structure
 * tree (Document, H1, Table, THead, TBody, TR, TH, TD) with the document
 * title in the metadata. Text streams are uncompressed.
 */
import type {
  ExportAdapter,
  ExportModelColumn,
  ExportModelRow,
} from './export-adapters.js';
import type { ExportHeaderMatrix } from './export-headers.js';
import {
  parseTrueType,
  type EmbeddedFont,
  type PdfFont,
  type PdfFontSource,
} from './pdf-font.js';
import {
  createPdfEncryption,
  passwordWarnings,
  type PdfEncryption,
  type PdfSecurityOptions,
} from './pdf-security.js';
import { createTextShaper, type TextLine } from './pdf-text.js';
import { crc32 } from './zip-store.js';

export type PdfPageSize =
  'A4' | 'A3' | 'Letter' | 'Legal' | readonly [number, number];
export type PdfFitMode = 'fitWidth' | 'splitColumns' | 'clip';

export interface PdfMargins {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}

export interface PdfWatermark {
  /** Latin-1 text (the built-in Helvetica Bold is used). */
  readonly text: string;
  /** Degrees counter-clockwise. Default 45. */
  readonly angle?: number;
  /** 0 to 1. Default 0.15. */
  readonly opacity?: number;
  /** Points. Default 72. */
  readonly fontSize?: number;
  /** `#rrggbb`. Default `#808080`. */
  readonly color?: string;
  /** Default `behind` the table. */
  readonly layer?: 'behind' | 'above';
}

export interface PdfFontFace {
  readonly family: string;
  readonly src: PdfFontSource;
  readonly style?: 'normal' | 'italic';
  readonly weight?: number | 'normal' | 'bold';
}

export interface PdfExportOptions {
  /** GRID-A20-F27: registered faces; tried in registration order, or in `fontFallbacks` order. */
  readonly fonts?: readonly PdfFontFace[];
  /** Family names in the order they are tried per character (families not listed follow). */
  readonly fontFallbacks?: readonly string[];
  /** GRID-A20-F54: user and owner passwords and permission flags. AES-128 encryption. */
  readonly security?: PdfSecurityOptions;
  /** Fonts are always subset to the glyphs used; `false` is rejected so a full font is never embedded by accident. */
  readonly subsetFonts?: boolean;
  /** GRID-A20-F55: text read by assistive technology as the table summary. */
  readonly tableSummary?: string;
  /** GRID-A20-F29: header text on every page; fields `{page}`, `{pages}`, `{date}`. The footer takes the same fields. */
  readonly header?: string;
  /** Date written for `{date}` (`YYYY-MM-DD`). Default: today. */
  readonly date?: string;
  /** A first page with a title and optional subtitle. */
  readonly coverPage?: { readonly title: string; readonly subtitle?: string };
  /** GRID-A20-F37: text drawn across every page. */
  readonly watermark?: PdfWatermark;
  /** GRID-A20-F43: `width` (default) shrinks columns to the printable width; `none` applies `scale`; `page` is treated as `width`. */
  readonly fit?: 'none' | 'width' | 'page';
  /** Factor applied to the font and columns when `fit` is `none`. Default 1. */
  readonly scale?: number;
  /** Smallest body font size when fitting; below it the export warns (`pdf-min-font-size`). */
  readonly minFontSize?: number;
  /** GRID-A20-F50: `paginate` splits columns across pages instead of shrinking them. */
  readonly horizontalOverflow?: 'shrink' | 'paginate';
  /** Columns repeated on every horizontal page (same as `keyColumns`). */
  readonly repeatColumns?: readonly string[];
  /** Default `A4`. A pair is `[width, height]` in points. */
  readonly pageSize?: PdfPageSize;
  readonly orientation?: 'portrait' | 'landscape';
  /** Points; a number applies to every side. Default 36 (half an inch). */
  readonly margins?: number | Partial<PdfMargins>;
  /** Repeats the column header rows on every page. Default true. */
  readonly repeatHeader?: boolean;
  /** Title on every page and in the document metadata. Default: the export `title`. */
  readonly title?: string;
  /** Footer text on every page. */
  readonly footer?: string;
  /** 'Page n of m' in the footer. Default true. */
  readonly pageNumbers?: boolean;
  /** Default `fitWidth`. */
  readonly fitMode?: PdfFitMode;
  /** Column ids repeated on every page in `splitColumns`. Default: the first column. */
  readonly keyColumns?: readonly string[];
  /** TrueType fonts, tried in order per character before the built-in Helvetica. */
  readonly font?: PdfFontSource | readonly PdfFontSource[];
  /** Body font size in points. Default 9. */
  readonly fontSize?: number;
  /** Tagged PDF with a table structure. Default true. */
  readonly tagged?: boolean;
  /** Document language. Default: the export locale. */
  readonly lang?: string;
  /** Cell borders. Default true. */
  readonly gridLines?: boolean;
  readonly author?: string;
  readonly subject?: string;
  /** Texts, for localization. */
  readonly labels?: {
    readonly noRows?: string;
    readonly continued?: string;
    readonly page?: (page: number, pages: number) => string;
  };
}

export interface PdfTableInput {
  readonly columns: readonly Pick<
    ExportModelColumn,
    'id' | 'label' | 'align'
  >[];
  readonly header?: ExportHeaderMatrix | undefined;
  readonly rows: readonly Pick<ExportModelRow, 'kind' | 'level' | 'text'>[];
  readonly direction?: 'ltr' | 'rtl';
  readonly locale?: string;
  readonly title?: string | undefined;
}

/** What one page holds, for tests and previews. */
export interface PdfPageSummary {
  /** Column chunk (always 0 unless `splitColumns` needed several). */
  readonly chunk: number;
  readonly columns: readonly string[];
  readonly header: 'table' | 'repeated' | 'none';
  /** Indexes of the model rows drawn on the page, fully or in part. */
  readonly rows: readonly number[];
  /** The last row continues on the next page. */
  readonly continued: boolean;
}

export interface PdfDocument {
  readonly bytes: Uint8Array<ArrayBuffer>;
  readonly pageCount: number;
  readonly pages: readonly PdfPageSummary[];
  readonly width: number;
  readonly height: number;
  /** Effective body font size after `fitWidth` scaling. */
  readonly fontSize: number;
}

const pageSizes: Readonly<Record<string, readonly [number, number]>> = {
  A4: [595.28, 841.89],
  A3: [841.89, 1190.55],
  Letter: [612, 792],
  Legal: [612, 1008],
};

// ---------------------------------------------------------------- model

interface StructNode {
  readonly role: string;
  readonly kids: StructNode[];
  readonly refs: { page: number; mcid: number }[];
  readonly attributes?: string;
  actualText?: string;
  number?: number;
}

interface CellDraw {
  readonly x: number;
  readonly top: number;
  readonly width: number;
  readonly lines: readonly TextLine[];
  readonly align: 'start' | 'end' | 'center';
  readonly size: number;
  readonly indent: number;
  readonly gray: number;
  /** Undefined: drawn as an artifact (page furniture or a repeated header). */
  readonly node: StructNode | undefined;
}

interface PageDraw {
  readonly cells: CellDraw[];
  readonly fills: {
    x: number;
    y: number;
    width: number;
    height: number;
    gray: number;
  }[];
  readonly rules: { x1: number; y1: number; x2: number; y2: number }[];
  summary: {
    chunk: number;
    columns: string[];
    header: PdfPageSummary['header'];
    rows: number[];
    continued: boolean;
  };
}

function margins(value: PdfExportOptions['margins']): PdfMargins {
  if (typeof value === 'number')
    return { top: value, right: value, bottom: value, left: value };
  return { top: 36, right: 36, bottom: 36, left: 36, ...value };
}

const node = (role: string, attributes?: string): StructNode => ({
  role,
  kids: [],
  refs: [],
  ...(attributes !== undefined && { attributes }),
});

export interface PdfBuildOptions {
  readonly warn?: (code: string, columnId?: string) => void;
}

/** Lays out and writes the PDF. Deterministic: the same input gives the same bytes. */
export function createPdf(
  input: PdfTableInput,
  options: PdfExportOptions = {},
  build: PdfBuildOptions = {},
): PdfDocument {
  const warn = build.warn ?? (() => undefined);
  const isList = (
    font: PdfExportOptions['font'],
  ): font is readonly PdfFontSource[] => Array.isArray(font);
  if (options.subsetFonts === false)
    throw new RangeError(
      'PDF fonts are always subset; subsetFonts: false is not supported.',
    );
  const familyRank = (face: PdfFontFace) => {
    const at = options.fontFallbacks?.indexOf(face.family) ?? -1;
    return at < 0 ? Number.MAX_SAFE_INTEGER : at;
  };
  const registered = [...(options.fonts ?? [])]
    .map((face, order) => ({ face, order }))
    .sort(
      (a, b) => familyRank(a.face) - familyRank(b.face) || a.order - b.order,
    )
    .map(({ face }) => face.src);
  const sources: readonly PdfFontSource[] = [
    ...registered,
    ...(options.font === undefined
      ? []
      : isList(options.font)
        ? options.font
        : [options.font]),
  ];
  const embedded = sources.map((source) => parseTrueType(source));
  const shaper = createTextShaper(embedded);
  const direction = input.direction ?? 'ltr';
  const rtl = direction === 'rtl';
  const tagged = options.tagged !== false;
  const base =
    typeof options.pageSize === 'string' || options.pageSize === undefined
      ? (pageSizes[options.pageSize ?? 'A4'] ?? pageSizes.A4!)
      : options.pageSize;
  const [shortSide, longSide] = [
    Math.min(base[0], base[1]),
    Math.max(base[0], base[1]),
  ];
  const [pageWidth, pageHeight] =
    options.orientation === 'landscape'
      ? [longSide, shortSide]
      : [shortSide, longSide];
  const margin = margins(options.margins);
  const contentWidth = pageWidth - margin.left - margin.right;
  if (contentWidth < 72 || pageHeight - margin.top - margin.bottom < 144)
    throw new RangeError('The PDF margins leave no room for the table.');
  const userScale =
    options.fit === 'none'
      ? Math.min(4, Math.max(0.25, options.scale ?? 1))
      : 1;
  const requestedSize = (options.fontSize ?? 9) * userScale;
  const labels = {
    noRows: options.labels?.noRows ?? 'No rows',
    continued: options.labels?.continued ?? 'continued on next page',
    page:
      options.labels?.page ??
      ((page: number, pages: number) => `Page ${page} of ${pages}`),
  };
  const title = options.title ?? input.title;
  const columns = input.columns;
  const padX = 3;
  const padY = 2;
  const leading = 1.25;

  // Natural column widths at the requested size: widest header label or cell, capped.
  const sampleRows = input.rows.slice(0, 1000);
  const leafLabels =
    input.header?.rows.at(-1) ?? columns.map((column) => column.label);
  const naturalAt = (index: number, size: number) => {
    const bold = { size, bold: true };
    const regular = { size, bold: false };
    let widest = shaper.measure(
      leafLabels[index] ?? columns[index]?.label ?? '',
      bold,
    );
    for (const row of sampleRows) {
      const text = row.text[index] ?? '';
      if (!text) continue;
      const style = row.kind === 'leaf' ? regular : bold;
      widest = Math.max(
        widest,
        shaper.measure(text, style) +
          (index === 0 && row.kind !== 'leaf' ? row.level * 10 : 0),
      );
    }
    return Math.min(contentWidth * 0.45, Math.max(size * 3, widest + padX * 2));
  };
  const natural = columns.map((_, index) => naturalAt(index, requestedSize));

  // Column chunks and widths per fit mode.
  let fitMode: PdfFitMode =
    options.fitMode ??
    (options.horizontalOverflow === 'paginate' ? 'splitColumns' : 'fitWidth');
  if (options.fit === 'none' && options.fitMode === undefined)
    fitMode =
      options.horizontalOverflow === 'paginate' ? 'splitColumns' : 'clip';
  if (fitMode === 'fitWidth' && columns.length) {
    const wide = natural.reduce((sum, width) => sum + width, 0);
    const factor = contentWidth / wide;
    if (
      factor < 1 &&
      options.minFontSize !== undefined &&
      requestedSize * factor < options.minFontSize
    ) {
      warn('pdf-min-font-size');
      if (options.horizontalOverflow === 'paginate') fitMode = 'splitColumns';
    }
  }
  let size = requestedSize;
  let chunks: { indexes: number[]; widths: number[] }[];
  if (!columns.length) chunks = [{ indexes: [], widths: [] }];
  else if (fitMode === 'fitWidth') {
    const total = natural.reduce((sum, width) => sum + width, 0);
    const scale = contentWidth / total;
    if (scale < 1)
      size = Math.max(
        options.minFontSize ?? requestedSize * 0.55,
        requestedSize * scale,
      );
    chunks = [
      {
        indexes: columns.map((_, index) => index),
        widths: natural.map((width) => width * scale),
      },
    ];
  } else if (fitMode === 'clip') {
    const indexes: number[] = [];
    let used = 0;
    columns.forEach((column, index) => {
      const width = natural[index]!;
      if (!indexes.length || used + width <= contentWidth + 0.01) {
        indexes.push(index);
        used += Math.min(width, contentWidth);
      } else warn('pdf-columns-clipped', column.id);
    });
    chunks = [
      {
        indexes,
        widths: indexes.map((index) => Math.min(natural[index]!, contentWidth)),
      },
    ];
  } else {
    const total = natural.reduce((sum, width) => sum + width, 0);
    if (total <= contentWidth + 0.01) {
      chunks = [{ indexes: columns.map((_, index) => index), widths: natural }];
    } else {
      const keyIds = options.repeatColumns ??
        options.keyColumns ?? [columns[0]!.id];
      let keys = columns.flatMap((column, index) =>
        keyIds.includes(column.id) ? [index] : [],
      );
      let keyWidths = keys.map((index) => natural[index]!);
      const keyTotal = keyWidths.reduce((sum, width) => sum + width, 0);
      if (keyTotal > contentWidth / 2) {
        keyWidths = keyWidths.map(
          (width) => (width * contentWidth) / 2 / keyTotal,
        );
      }
      if (keys.length === columns.length) {
        keys = [];
        keyWidths = [];
      }
      const room =
        contentWidth - keyWidths.reduce((sum, width) => sum + width, 0);
      chunks = [];
      let current: number[] = [];
      let used = 0;
      const flush = () => {
        chunks.push({
          indexes: [...keys, ...current],
          widths: [
            ...keyWidths,
            ...current.map((index) => Math.min(natural[index]!, room)),
          ],
        });
        current = [];
        used = 0;
      };
      columns.forEach((column, index) => {
        if (keys.includes(index)) return;
        if (
          natural[index]! >= contentWidth * 0.45 - 0.01 ||
          natural[index]! > room + 0.01
        )
          warn('pdf-column-shrunk', column.id);
        const width = Math.min(natural[index]!, room);
        if (current.length && used + width > room + 0.01) flush();
        current.push(index);
        used += width;
      });
      if (current.length || !chunks.length) flush();
    }
  }

  const lineHeight = size * leading;
  const footerHeight =
    options.footer || options.pageNumbers !== false ? size + 8 : 0;
  const bodyTop = pageHeight - margin.top;
  const bodyBottom = margin.bottom + footerHeight;
  const titleSize = size * 1.6;
  const titleLines = title
    ? shaper.lines(
        title,
        contentWidth,
        { size: titleSize, bold: true },
        direction,
      )
    : [];
  const titleHeight = titleLines.length
    ? titleLines.length * titleSize * leading + 6
    : 0;
  const repeatHeader = options.repeatHeader !== false;

  const document = node('Document');
  const pages: PageDraw[] = [];
  let titleNode: StructNode | undefined;
  if (tagged && titleLines.length) {
    titleNode = node('H1');
    document.kids.push(titleNode);
  }

  const xOf = (left: number, width: number) =>
    rtl ? margin.left + contentWidth - left - width : margin.left + left;
  const cellLines = (
    text: string,
    width: number,
    bold: boolean,
    indent: number,
  ) =>
    text === ''
      ? []
      : shaper.lines(
          text,
          Math.max(size, width - padX * 2 - indent),
          { size, bold },
          direction,
        );

  chunks.forEach((chunk, chunkIndex) => {
    const offsets: number[] = [];
    chunk.widths.reduce((left, width, position) => {
      offsets[position] = left;
      return left + width;
    }, 0);
    const tableWidth = chunk.widths.reduce((sum, width) => sum + width, 0);
    const columnIds = chunk.indexes.map((index) => columns[index]!.id);
    const table = tagged
      ? node(
          'Table',
          options.tableSummary
            ? `<< /O /Table /Summary ${textString(options.tableSummary)} >>`
            : undefined,
        )
      : undefined;
    if (table) document.kids.push(table);
    const head = table ? node('THead') : undefined;
    const body = table ? node('TBody') : undefined;
    if (head && input.header) table!.kids.push(head);
    if (body) table!.kids.push(body);

    // Header cells: positions in this chunk, with column and row spans from merges.
    interface HeaderCell {
      row: number;
      position: number;
      colSpan: number;
      rowSpan: number;
      text: string;
    }
    const headerCells: HeaderCell[] = [];
    const headerRows = input.header?.rows ?? [];
    const merges = input.header?.merges ?? [];
    const covered = new Set<string>();
    headerRows.forEach((labels, row) => {
      chunk.indexes.forEach((columnIndex, position) => {
        if (covered.has(`${row}:${position}`)) return;
        const merge = merges.find(
          (entry) =>
            entry.firstRow <= row &&
            row <= entry.lastRow &&
            entry.firstColumn <= columnIndex &&
            columnIndex <= entry.lastColumn,
        );
        let colSpan = 1;
        let rowSpan = 1;
        let text = labels[columnIndex] ?? '';
        if (merge) {
          while (
            position + colSpan < chunk.indexes.length &&
            chunk.indexes[position + colSpan] === columnIndex + colSpan &&
            columnIndex + colSpan <= merge.lastColumn
          )
            colSpan++;
          rowSpan = merge.lastRow - row + 1;
          text = headerRows[merge.firstRow]?.[merge.firstColumn] ?? text;
          for (let r = row; r < row + rowSpan; r++)
            for (let p = position; p < position + colSpan; p++)
              covered.add(`${r}:${p}`);
        }
        headerCells.push({ row, position, colSpan, rowSpan, text });
      });
    });
    const spanWidth = (position: number, span: number) =>
      chunk.widths
        .slice(position, position + span)
        .reduce((sum, width) => sum + width, 0);
    const headerLayout = headerCells.map((cell) => ({
      ...cell,
      lines: cellLines(
        cell.text,
        spanWidth(cell.position, cell.colSpan),
        true,
        0,
      ),
    }));
    const headerRowHeights = headerRows.map((_, row) =>
      Math.max(
        lineHeight + padY * 2,
        ...headerLayout
          .filter((cell) => cell.row === row && cell.rowSpan === 1)
          .map((cell) => cell.lines.length * lineHeight + padY * 2),
      ),
    );
    const headerHeight = headerRowHeights.reduce(
      (sum, height) => sum + height,
      0,
    );
    const headerNodes = new Map<HeaderCell, StructNode>();
    if (head) {
      headerRows.forEach((_, row) => {
        const tr = node('TR');
        head.kids.push(tr);
        for (const cell of headerCells.filter((entry) => entry.row === row)) {
          const attributes = `<< /O /Table /Scope /Column${cell.colSpan > 1 ? ` /ColSpan ${cell.colSpan}` : ''}${cell.rowSpan > 1 ? ` /RowSpan ${cell.rowSpan}` : ''} >>`;
          const th = node('TH', attributes);
          tr.kids.push(th);
          headerNodes.set(cell, th);
        }
      });
    }

    let page!: PageDraw;
    let y = 0;
    let firstPageOfChunk = true;
    const startPage = () => {
      page = {
        cells: [],
        fills: [],
        rules: [],
        summary: {
          chunk: chunkIndex,
          columns: columnIds,
          header: 'none',
          rows: [],
          continued: false,
        },
      };
      pages.push(page);
      y = bodyTop;
      if (titleLines.length) {
        page.cells.push({
          x: margin.left,
          top: y,
          width: contentWidth,
          lines: titleLines,
          align: 'start',
          size: titleSize,
          indent: 0,
          gray: 0,
          node: pages.length === 1 ? titleNode : undefined,
        });
        y -= titleHeight;
      }
      if (headerRows.length && (firstPageOfChunk || repeatHeader)) {
        page.summary.header = firstPageOfChunk ? 'table' : 'repeated';
        const rowTops = headerRowHeights.map(
          (_, row) =>
            y -
            headerRowHeights
              .slice(0, row)
              .reduce((sum, height) => sum + height, 0),
        );
        page.fills.push({
          x: xOf(0, tableWidth),
          y: y - headerHeight,
          width: tableWidth,
          height: headerHeight,
          gray: 0.9,
        });
        for (const cell of headerLayout) {
          const width = spanWidth(cell.position, cell.colSpan);
          const top = rowTops[cell.row]!;
          const height = headerRowHeights
            .slice(cell.row, cell.row + cell.rowSpan)
            .reduce((sum, h) => sum + h, 0);
          const x = xOf(offsets[cell.position]!, width);
          page.cells.push({
            x,
            top,
            width,
            lines: cell.lines,
            align: 'center',
            size,
            indent: 0,
            gray: 0,
            node: firstPageOfChunk ? headerNodes.get(cell) : undefined,
          });
          if (options.gridLines !== false)
            box(page, x, top - height, width, height);
        }
        y -= headerHeight;
      }
      firstPageOfChunk = false;
    };
    const capacity = () =>
      bodyTop -
      titleHeight -
      (headerRows.length && repeatHeader ? headerHeight : 0) -
      bodyBottom;
    startPage();

    if (!input.rows.length) {
      const lines = shaper.lines(
        labels.noRows,
        tableWidth,
        { size, bold: false },
        direction,
      );
      const paragraph = tagged ? node('P') : undefined;
      if (paragraph) document.kids.push(paragraph);
      page.cells.push({
        x: xOf(0, tableWidth),
        top: y - padY,
        width: tableWidth,
        lines,
        align: 'center',
        size,
        indent: 0,
        gray: 0.35,
        node: paragraph,
      });
    }

    input.rows.forEach((row, rowIndex) => {
      const bold = row.kind !== 'leaf';
      const cells = chunk.indexes.map((columnIndex, position) => {
        const indent =
          position === 0 && row.kind !== 'leaf' ? row.level * 10 : 0;
        return {
          columnIndex,
          position,
          indent,
          lines: cellLines(
            row.text[columnIndex] ?? '',
            chunk.widths[position]!,
            bold,
            indent,
          ),
        };
      });
      const tr = body ? node('TR') : undefined;
      if (tr) body!.kids.push(tr);
      const tds = cells.map(() => (tr ? node('TD') : undefined));
      if (tr) for (const td of tds) tr.kids.push(td!);
      const totalLines = Math.max(1, ...cells.map((cell) => cell.lines.length));
      let from = 0;
      while (from < totalLines) {
        const remaining = totalLines - from;
        const fits = Math.floor((y - bodyBottom - padY * 2) / lineHeight);
        const freshFits = Math.floor((capacity() - padY * 2) / lineHeight);
        let take: number;
        if (fits >= remaining) take = remaining;
        else if (fits < freshFits && (remaining <= freshFits || fits < 2)) {
          startPage();
          continue;
        } else take = Math.max(1, fits - 1); // leave a line for the continuation marker
        const height = take * lineHeight + padY * 2;
        const top = y;
        const fill =
          row.kind === 'group' ? 0.93 : row.kind === 'leaf' ? undefined : 0.96;
        if (fill !== undefined)
          page.fills.push({
            x: xOf(0, tableWidth),
            y: top - height,
            width: tableWidth,
            height,
            gray: fill,
          });
        cells.forEach((cell, position) => {
          const width = chunk.widths[position]!;
          const x = xOf(offsets[position]!, width);
          const align =
            columns[cell.columnIndex]!.align === 'end' && row.kind === 'leaf'
              ? 'end'
              : row.kind !== 'leaf' && position > 0
                ? 'end'
                : 'start';
          page.cells.push({
            x,
            top: top - padY,
            width,
            lines: cell.lines.slice(from, from + take),
            align,
            size,
            indent: cell.indent,
            gray: 0,
            node: tds[position],
          });
          if (options.gridLines !== false)
            box(page, x, top - height, width, height);
        });
        if (page.summary.rows.at(-1) !== rowIndex)
          page.summary.rows.push(rowIndex);
        y -= height;
        from += take;
        if (from < totalLines) {
          const marker = shaper.lines(
            labels.continued,
            tableWidth,
            { size: size * 0.85, bold: false },
            direction,
          );
          page.cells.push({
            x: xOf(0, tableWidth),
            top: y - 1,
            width: tableWidth,
            lines: marker,
            align: 'end',
            size: size * 0.85,
            indent: 0,
            gray: 0.4,
            node: undefined,
          });
          page.summary.continued = true;
          startPage();
        }
      }
    });
  });

  if (shaper.missing.size) warn('pdf-missing-glyphs');

  // Cover page: first, with its own heading in the structure tree.
  if (options.coverPage) {
    const cover: PageDraw = {
      cells: [],
      fills: [],
      rules: [],
      summary: {
        chunk: 0,
        columns: [],
        header: 'none',
        rows: [],
        continued: false,
      },
    };
    const heading = tagged ? node('H1') : undefined;
    if (heading) document.kids.unshift(heading);
    const coverTitle = shaper.lines(
      options.coverPage.title,
      contentWidth,
      { size: size * 2.4, bold: true },
      direction,
    );
    cover.cells.push({
      x: margin.left,
      top: pageHeight * 0.6,
      width: contentWidth,
      lines: coverTitle,
      align: 'start',
      size: size * 2.4,
      indent: 0,
      gray: 0,
      node: heading,
    });
    if (options.coverPage.subtitle) {
      const sub = shaper.lines(
        options.coverPage.subtitle,
        contentWidth,
        { size: size * 1.2, bold: false },
        direction,
      );
      cover.cells.push({
        x: margin.left,
        top: pageHeight * 0.6 - coverTitle.length * size * 2.4 * leading - 8,
        width: contentWidth,
        lines: sub,
        align: 'start',
        size: size * 1.2,
        indent: 0,
        gray: 0.3,
        node: undefined,
      });
    }
    pages.unshift(cover);
  }

  // Header, footer and page numbers, now that the page count is known.
  const today = options.date ?? new Date().toISOString().slice(0, 10);
  const fill = (text: string, index: number) =>
    text
      .replaceAll('{page}', String(index + 1))
      .replaceAll('{pages}', String(pages.length))
      .replaceAll('{date}', today);
  pages.forEach((page, index) => {
    const top = margin.bottom + size;
    const footerLines = options.footer
      ? shaper.lines(
          fill(options.footer, index),
          contentWidth * 0.6,
          { size: size * 0.9, bold: false },
          direction,
        )
      : [];
    if (options.header) {
      const headerLines = shaper.lines(
        fill(options.header, index),
        contentWidth,
        { size: size * 0.9, bold: false },
        direction,
      );
      page.cells.push({
        x: margin.left,
        top: pageHeight - margin.top + size * 1.4,
        width: contentWidth,
        lines: headerLines.slice(0, 1),
        align: 'start',
        size: size * 0.9,
        indent: 0,
        gray: 0.3,
        node: undefined,
      });
    }
    if (footerLines.length)
      page.cells.push({
        x: margin.left,
        top,
        width: contentWidth,
        lines: footerLines.slice(0, 1),
        align: 'start',
        size: size * 0.9,
        indent: 0,
        gray: 0.3,
        node: undefined,
      });
    if (options.pageNumbers !== false) {
      const lines = shaper.lines(
        labels.page(index + 1, pages.length),
        contentWidth,
        { size: size * 0.9, bold: false },
        direction,
      );
      page.cells.push({
        x: margin.left,
        top,
        width: contentWidth,
        lines,
        align: 'end',
        size: size * 0.9,
        indent: 0,
        gray: 0.3,
        node: undefined,
      });
    }
  });

  const security = options.security;
  const encryption =
    security &&
    (security.userPassword || security.ownerPassword || security.permissions)
      ? createPdfEncryption(security)
      : undefined;
  for (const code of passwordWarnings(security ?? {})) warn(code);
  const bytes = writePdf(pages, {
    encryption,
    width: pageWidth,
    height: pageHeight,
    tagged,
    document,
    title: title ?? '',
    lang: options.lang ?? input.locale ?? 'en',
    author: options.author,
    subject: options.subject,
    rtl,
    padX,
    watermark: options.watermark,
  });
  return {
    bytes,
    pageCount: pages.length,
    pages: pages.map(({ summary }) => ({ ...summary })),
    width: pageWidth,
    height: pageHeight,
    fontSize: size,
  };
}

function box(
  page: PageDraw,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  page.rules.push(
    { x1: x, y1: y, x2: x + width, y2: y },
    { x1: x, y1: y + height, x2: x + width, y2: y + height },
    { x1: x, y1: y, x2: x, y2: y + height },
    { x1: x + width, y1: y, x2: x + width, y2: y + height },
  );
}

// ---------------------------------------------------------------- writer

interface WriteOptions {
  readonly width: number;
  readonly height: number;
  readonly tagged: boolean;
  readonly document: StructNode;
  readonly title: string;
  readonly lang: string;
  readonly author: string | undefined;
  readonly subject: string | undefined;
  readonly rtl: boolean;
  readonly padX: number;
  readonly watermark: PdfWatermark | undefined;
  readonly encryption?: PdfEncryption | undefined;
}

const encoder = new TextEncoder();
const n = (value: number) => {
  const fixed = value.toFixed(2);
  return fixed.includes('.') ? fixed.replace(/\.?0+$/u, '') || '0' : fixed;
};

/** A PDF text string: printable ASCII as a literal, anything else as UTF-16BE hex. */
function textString(text: string): string {
  if (/^[\x20-\x7e]*$/u.test(text))
    return `(${text.replace(/[\\()]/gu, (match) => `\\${match}`)})`;
  let hex = 'FEFF';
  for (let index = 0; index < text.length; index++)
    hex += text.charCodeAt(index).toString(16).padStart(4, '0').toUpperCase();
  return `<${hex}>`;
}

function literalBytes(codes: readonly number[]): string {
  let out = '(';
  for (const code of codes) {
    if (code === 0x28 || code === 0x29 || code === 0x5c)
      out += `\\${String.fromCharCode(code)}`;
    else if (code >= 0x20 && code < 0x7f) out += String.fromCharCode(code);
    else out += `\\${code.toString(8).padStart(3, '0')}`;
  }
  return `${out})`;
}

function utf16Hex(text: string): string {
  let hex = '';
  for (let index = 0; index < text.length; index++)
    hex += text.charCodeAt(index).toString(16).padStart(4, '0').toUpperCase();
  return hex;
}

function escapeXml(text: string): string {
  return text.replace(
    /[<>&"']/gu,
    (character) => `&#${character.charCodeAt(0)};`,
  );
}

/** Encrypts the strings and streams of one object. Stream lengths are rewritten. */
function encryptParts(
  encryption: PdfEncryption,
  number: number,
  parts: readonly (string | Uint8Array)[],
): (string | Uint8Array)[] {
  const out: (string | Uint8Array)[] = [];
  for (const part of parts) {
    if (typeof part === 'string') {
      out.push(
        encryptStrings(part, (bytes) => encryption.encrypt(number, bytes)),
      );
      continue;
    }
    const encrypted = encryption.encrypt(number, part);
    const previous = out[out.length - 1];
    if (typeof previous === 'string')
      out[out.length - 1] = previous.replace(
        /\/Length \d+/u,
        `/Length ${encrypted.length}`,
      );
    out.push(encrypted);
  }
  return out;
}

/** Rewrites every literal and hex string of a dictionary as an encrypted hex string. */
function encryptStrings(
  text: string,
  encrypt: (bytes: Uint8Array) => Uint8Array,
): string {
  const hexOf = (bytes: Uint8Array) =>
    `<${[...encrypt(bytes)]
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()}>`;
  let out = '';
  for (let at = 0; at < text.length;) {
    const char = text[at]!;
    if ((char === '<' || char === '>') && text[at + 1] === char) {
      out += char + char;
      at += 2;
    } else if (char === '(') {
      const bytes: number[] = [];
      at++;
      while (at < text.length && text[at] !== ')') {
        if (text[at] === '\\') at++;
        bytes.push(text.charCodeAt(at++) & 255);
      }
      at++;
      out += hexOf(Uint8Array.from(bytes));
    } else if (char === '<') {
      const end = text.indexOf('>', at);
      const digits = text.slice(at + 1, end);
      out += hexOf(
        Uint8Array.from(digits.match(/../gu) ?? [], (pair) =>
          parseInt(pair, 16),
        ),
      );
      at = end + 1;
    } else {
      out += char;
      at++;
    }
  }
  return out;
}

function writePdf(
  pages: readonly PageDraw[],
  options: WriteOptions,
): Uint8Array<ArrayBuffer> {
  // Fonts in use, in first-use order, with the glyphs each one draws.
  const fonts = new Map<
    PdfFont,
    { resource: string; glyphs: Map<number, string> }
  >();
  for (const page of pages)
    for (const cell of page.cells)
      for (const line of cell.lines)
        for (const run of line.runs) {
          let entry = fonts.get(run.font);
          if (!entry)
            fonts.set(
              run.font,
              (entry = { resource: `F${fonts.size + 1}`, glyphs: new Map() }),
            );
          run.glyphs.forEach((glyph, index) => {
            if (!entry.glyphs.has(glyph))
              entry.glyphs.set(glyph, run.sources[index] ?? '');
          });
        }

  // Object numbers: 1 catalog, 2 pages, then pages, contents, fonts, structure, info, metadata.
  let next = 3;
  const pageNumbers = pages.map(() => next++);
  const contentNumbers = pages.map(() => next++);
  const fontNumbers = new Map<PdfFont, number>();
  for (const font of fonts.keys()) {
    fontNumbers.set(font, next);
    next += font.kind === 'embedded' ? 5 : 1;
  }
  const structNodes: StructNode[] = [];
  const parents = new Map<StructNode, StructNode>();
  let structRoot = 0;
  if (options.tagged) {
    const visit = (current: StructNode) => {
      current.number = next++;
      structNodes.push(current);
      for (const kid of current.kids) {
        parents.set(kid, current);
        visit(kid);
      }
    };
    visit(options.document);
    structRoot = next++;
  }
  const wmFont = options.watermark ? next++ : 0;
  const wmGs = options.watermark ? next++ : 0;
  const info = next++;
  const metadata = next++;
  const encryptNumber = options.encryption ? next++ : 0;
  const total = next;

  const objects = new Map<number, (string | Uint8Array)[]>();
  const put = (number: number, ...parts: (string | Uint8Array)[]) =>
    objects.set(number, parts);
  const stream = (
    dictionary: string,
    data: Uint8Array,
  ): (string | Uint8Array)[] => [
    `<< ${dictionary} /Length ${data.length} >>\nstream\n`,
    data,
    '\nendstream',
  ];

  // Page contents.
  const parentTree: string[] = [];
  pages.forEach((page, pageIndex) => {
    const ops: string[] = [];
    const marks: StructNode[] = [];
    const mark = options.watermark;
    const watermarkOps = (): string[] => {
      if (!mark || !mark.text) return [];
      const size = Math.max(6, mark.fontSize ?? 72);
      const angle = ((mark.angle ?? 45) * Math.PI) / 180;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const width = mark.text.length * size * 0.6;
      const x = options.width / 2 - (cos * width) / 2 + sin * size * 0.35;
      const y = options.height / 2 - (sin * width) / 2 - cos * size * 0.35;
      const hex =
        /^#([0-9a-f]{6})$/iu.exec(mark.color ?? '#808080')?.[1] ?? '808080';
      const [r, g, b] = [0, 2, 4].map((i) =>
        n(parseInt(hex.slice(i, i + 2), 16) / 255),
      );
      return [
        `/Artifact BMC q /WmGs gs ${r} ${g} ${b} rg`,
        `BT /WmF ${n(size)} Tf ${n(cos)} ${n(sin)} ${n(-sin)} ${n(cos)} ${n(x)} ${n(y)} Tm ${textString(mark.text.replace(/[^\x20-\x7e]/gu, '?'))} Tj ET`,
        'Q EMC',
      ];
    };
    if (mark?.layer !== 'above') ops.push(...watermarkOps());
    if (page.fills.length) {
      ops.push('/Artifact BMC');
      for (const fill of page.fills)
        ops.push(
          `${n(fill.gray)} g ${n(fill.x)} ${n(fill.y)} ${n(fill.width)} ${n(fill.height)} re f`,
        );
      ops.push('EMC');
    }
    if (page.rules.length) {
      ops.push('/Artifact BMC 0.6 G 0.4 w');
      const seen = new Set<string>();
      for (const rule of page.rules) {
        const key = `${n(rule.x1)} ${n(rule.y1)} m ${n(rule.x2)} ${n(rule.y2)} l`;
        if (seen.has(key)) continue;
        seen.add(key);
        ops.push(`${key} S`);
      }
      ops.push('EMC');
    }
    for (const cell of page.cells) {
      if (!cell.lines.length) continue;
      if (cell.node && options.tagged) {
        cell.node.refs.push({ page: pageIndex, mcid: marks.length });
        ops.push(`/${cell.node.role} << /MCID ${marks.length} >> BDC`);
        marks.push(cell.node);
        if (cell.lines.some((line) => line.reordered)) {
          const logical = cell.lines.map((line) => line.logical).join(' ');
          cell.node.actualText = cell.node.actualText
            ? `${cell.node.actualText} ${logical}`
            : logical;
        }
      } else ops.push('/Artifact BMC');
      ops.push(`${n(cell.gray)} g`);
      const lineHeight = cell.size * 1.25;
      cell.lines.forEach((line, index) => {
        const baseline = cell.top - index * lineHeight - cell.size * 0.95;
        const inner = cell.width - options.padX * 2 - cell.indent;
        const free = Math.max(0, inner - line.width);
        const start = options.rtl
          ? cell.align === 'end'
            ? 0
            : cell.align === 'center'
              ? free / 2
              : free
          : cell.align === 'end'
            ? free
            : cell.align === 'center'
              ? free / 2
              : 0;
        let x = cell.x + options.padX + (options.rtl ? 0 : cell.indent) + start;
        for (const run of line.runs) {
          const resource = fonts.get(run.font)!.resource;
          const shown =
            run.font.kind === 'embedded'
              ? `<${run.glyphs.map((glyph) => glyph.toString(16).padStart(4, '0')).join('')}>`
              : literalBytes(run.glyphs);
          const bold = run.fakeBold
            ? ` 2 Tr ${n(cell.size * 0.03)} w ${n(cell.gray)} G`
            : '';
          ops.push(
            `BT /${resource} ${n(cell.size)} Tf${bold} 1 0 0 1 ${n(x)} ${n(baseline)} Tm ${shown} Tj${run.fakeBold ? ' 0 Tr' : ''} ET`,
          );
          x += run.width;
        }
      });
      ops.push('EMC');
    }
    if (mark?.layer === 'above') ops.push(...watermarkOps());
    put(
      contentNumbers[pageIndex]!,
      ...stream('', encoder.encode(ops.join('\n'))),
    );
    parentTree.push(
      `${pageIndex} [${marks.map((mark) => `${mark.number} 0 R`).join(' ')}]`,
    );
    const resources = [...fonts.entries()]
      .map(([font, entry]) => `/${entry.resource} ${fontNumbers.get(font)} 0 R`)
      .join(' ');
    put(
      pageNumbers[pageIndex]!,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n(options.width)} ${n(options.height)}] /Resources << /Font << ${resources}${options.watermark ? ` /WmF ${wmFont} 0 R` : ''} >>${options.watermark ? ` /ExtGState << /WmGs ${wmGs} 0 R >>` : ''} >> /Contents ${contentNumbers[pageIndex]} 0 R${options.tagged ? ` /StructParents ${pageIndex} /Tabs /S` : ''} >>`,
    );
  });

  if (options.watermark) {
    put(
      wmFont,
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    );
    const opacity = Math.min(1, Math.max(0, options.watermark.opacity ?? 0.15));
    put(wmGs, `<< /Type /ExtGState /ca ${n(opacity)} /CA ${n(opacity)} >>`);
  }

  // Fonts.
  for (const [font, entry] of fonts) {
    const number = fontNumbers.get(font)!;
    if (font.kind === 'standard') {
      put(
        number,
        `<< /Type /Font /Subtype /Type1 /BaseFont /${font.name} /Encoding /WinAnsiEncoding >>`,
      );
      continue;
    }
    const embeddedFont = font as EmbeddedFont;
    const glyphs = [...entry.glyphs.keys()].sort((a, b) => a - b);
    const hash = crc32(encoder.encode(`${font.name}:${glyphs.join(',')}`));
    let subsetTag = '';
    for (
      let index = 0, value = hash;
      index < 6;
      index++, value = Math.floor(value / 26)
    )
      subsetTag += String.fromCharCode(65 + (value % 26));
    const baseFont = `${subsetTag}+${font.name}`;
    const file = embeddedFont.subset(new Set(glyphs));
    const widths = glyphs
      .map((glyph) => `${glyph} [${embeddedFont.advance(glyph)}]`)
      .join(' ');
    const bfchars = glyphs.filter((glyph) => entry.glyphs.get(glyph));
    const blocks: string[] = [];
    for (let index = 0; index < bfchars.length; index += 100) {
      const slice = bfchars.slice(index, index + 100);
      blocks.push(
        `${slice.length} beginbfchar\n${slice
          .map(
            (glyph) =>
              `<${glyph.toString(16).padStart(4, '0')}> <${utf16Hex(entry.glyphs.get(glyph)!)}>`,
          )
          .join('\n')}\nendbfchar`,
      );
    }
    const cmap = `/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n${blocks.join('\n')}\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`;
    const [descendant, descriptor, fontFile, toUnicode] = [
      number + 1,
      number + 2,
      number + 3,
      number + 4,
    ];
    put(
      number,
      `<< /Type /Font /Subtype /Type0 /BaseFont /${baseFont} /Encoding /Identity-H /DescendantFonts [${descendant} 0 R] /ToUnicode ${toUnicode} 0 R >>`,
    );
    put(
      descendant,
      `<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${baseFont} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${descriptor} 0 R /DW 1000 /W [${widths}] /CIDToGIDMap /Identity >>`,
    );
    put(
      descriptor,
      `<< /Type /FontDescriptor /FontName /${baseFont} /Flags 4 /FontBBox [${font.bbox.join(' ')}] /ItalicAngle ${n(font.italicAngle)} /Ascent ${font.ascent} /Descent ${font.descent} /CapHeight ${font.capHeight} /StemV 80 /FontFile2 ${fontFile} 0 R >>`,
    );
    put(fontFile, ...stream(`/Length1 ${file.length}`, file));
    put(toUnicode, ...stream('', encoder.encode(cmap)));
  }

  // Structure tree.
  if (options.tagged) {
    for (const current of structNodes) {
      const parent = parents.get(current);
      const kids = [
        ...current.kids.map((kid) => `${kid.number} 0 R`),
        ...current.refs.map(
          (ref) =>
            `<< /Type /MCR /Pg ${pageNumbers[ref.page]} 0 R /MCID ${ref.mcid} >>`,
        ),
      ];
      put(
        current.number!,
        `<< /Type /StructElem /S /${current.role} /P ${parent ? `${parent.number} 0 R` : `${structRoot} 0 R`}${kids.length ? ` /K [${kids.join(' ')}]` : ''}${current.attributes ? ` /A ${current.attributes}` : ''}${current.actualText ? ` /ActualText ${textString(current.actualText)}` : ''} >>`,
      );
    }
    put(
      structRoot,
      `<< /Type /StructTreeRoot /K ${options.document.number} 0 R /ParentTree << /Nums [${parentTree.join(' ')}] >> /ParentTreeNextKey ${pages.length} >>`,
    );
  }

  const xmp = encoder.encode(
    `<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:pdf="http://ns.adobe.com/pdf/1.3/"><dc:format>application/pdf</dc:format><dc:title><rdf:Alt><rdf:li xml:lang="x-default">${escapeXml(options.title)}</rdf:li></rdf:Alt></dc:title>${options.author ? `<dc:creator><rdf:Seq><rdf:li>${escapeXml(options.author)}</rdf:li></rdf:Seq></dc:creator>` : ''}<pdf:Producer>WarGrid</pdf:Producer></rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="r"?>`,
  );
  put(metadata, ...stream('/Type /Metadata /Subtype /XML', xmp));
  put(
    info,
    `<< /Title ${textString(options.title)}${options.author ? ` /Author ${textString(options.author)}` : ''}${options.subject ? ` /Subject ${textString(options.subject)}` : ''} /Producer (WarGrid) /Creator (WarGrid) >>`,
  );
  put(
    2,
    `<< /Type /Pages /Kids [${pageNumbers.map((number) => `${number} 0 R`).join(' ')}] /Count ${pages.length} >>`,
  );
  put(
    1,
    `<< /Type /Catalog /Pages 2 0 R /Metadata ${metadata} 0 R /Lang ${textString(options.lang)} /ViewerPreferences << /DisplayDocTitle true${options.rtl ? ' /Direction /R2L' : ''} >>${options.tagged ? ` /MarkInfo << /Marked true >> /StructTreeRoot ${structRoot} 0 R` : ''} >>`,
  );

  // Serialize with a cross-reference table.
  const chunks: Uint8Array[] = [];
  let length = 0;
  const emit = (part: string | Uint8Array) => {
    const bytes = typeof part === 'string' ? encoder.encode(part) : part;
    chunks.push(bytes);
    length += bytes.length;
  };
  emit('%PDF-1.7\n%');
  emit(Uint8Array.of(0xe2, 0xe3, 0xcf, 0xd3, 0x0a));
  const offsets: number[] = [];
  for (let number = 1; number < total; number++) {
    offsets[number] = length;
    emit(`${number} 0 obj\n`);
    const parts = objects.get(number) ?? ['null'];
    for (const part of options.encryption
      ? encryptParts(options.encryption, number, parts)
      : parts)
      emit(part);
    emit('\nendobj\n');
  }
  if (options.encryption) {
    offsets[encryptNumber] = length;
    emit(`${encryptNumber} 0 obj\n${options.encryption.dictionary}\nendobj\n`);
  }
  const xref = length;
  emit(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let number = 1; number < total; number++)
    emit(`${String(offsets[number]).padStart(10, '0')} 00000 n \n`);
  const body = new Uint8Array(length);
  let position = 0;
  for (const chunk of chunks) {
    body.set(chunk, position);
    position += chunk.length;
  }
  const id =
    options.encryption?.idHex ??
    [crc32(body), crc32(body.subarray(0, body.length >> 1)), body.length, total]
      .map((value) => (value >>> 0).toString(16).padStart(8, '0'))
      .join('');
  const trailer = encoder.encode(
    `trailer\n<< /Size ${total} /Root 1 0 R /Info ${info} 0 R${options.encryption ? ` /Encrypt ${encryptNumber} 0 R` : ''} /ID [<${id}> <${id}>] >>\nstartxref\n${xref}\n%%EOF\n`,
  );
  const out = new Uint8Array(body.length + trailer.length);
  out.set(body);
  out.set(trailer, body.length);
  return out;
}

// ---------------------------------------------------------------- adapter

interface PdfState {
  readonly rows: ExportModelRow[];
}

/** The `pdf` export format: `grid.runExport({ format: 'pdf', pdf: { ... } })`. */
export function createPdfExportAdapter(): ExportAdapter<PdfState> {
  return {
    id: 'pdf',
    label: 'PDF',
    extension: 'pdf',
    mimeType: 'application/pdf',
    binary: true,
    capabilities: { groupedHeaders: true, totals: true },
    begin: () => ({ rows: [] }),
    writeRows: (state, rows) => {
      state.rows.push(...rows);
    },
    end: (state, context) => {
      const pdf = (context.options.pdf ?? {}) as PdfExportOptions;
      return createPdf(
        {
          columns: context.columns,
          header: context.header,
          rows: state.rows,
          direction: context.direction,
          locale: context.locale,
          title: pdf.title ?? context.title,
        },
        pdf,
        { warn: (code, columnId) => context.warn(code, columnId) },
      ).bytes;
    },
  };
}
