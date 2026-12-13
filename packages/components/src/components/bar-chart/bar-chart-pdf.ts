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

/** Helvetica widths of WinAnsi 32..126 in 1/1000 em. */
const widths = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278,
  278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584,
  584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556,
  833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278,
  278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222,
  500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500,
  500, 334, 260, 334, 584,
];

export function textWidth(text: string, size: number): number {
  let total = 0;
  for (const char of text) {
    const code = char.charCodeAt(0);
    total += code >= 32 && code <= 126 ? widths[code - 32]! : 556;
  }
  return (total * size) / 1000;
}

/** Text a standard Helvetica font can show; other characters become `?`. */
export function winAnsi(text: string): string {
  let out = '';
  for (const char of text) {
    const code = char.codePointAt(0)!;
    out +=
      code < 256 && code >= 32
        ? char
        : code === 0x2026
          ? '...'
          : code === 0x2013 || code === 0x2212
            ? '-'
            : code === 9
              ? ' '
              : '?';
  }
  return out;
}

const esc = (text: string) =>
  winAnsi(text)
    .replaceAll('\\', '\\\\')
    .replaceAll('(', '\\(')
    .replaceAll(')', '\\)');

const num = (value: number) => (Math.round(value * 1000) / 1000).toString();

/** Bytes of a string whose characters are all below 256. */
export function latin1(text: string): Uint8Array {
  const out = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) out[i] = text.charCodeAt(i) & 255;
  return out;
}

export function fillTokens(
  template: string | undefined,
  values: { page: number; pages: number; date: string; title: string },
): string {
  return (template ?? '')
    .replaceAll('{page}', String(values.page))
    .replaceAll('{pages}', String(values.pages))
    .replaceAll('{date}', values.date)
    .replaceAll('{title}', values.title);
}

type Rgb = [number, number, number];

/** Parses `rgb(...)`, `rgba(...)` and `#rrggbb` into 0..1 channels; undefined for none. */
export function parseColor(
  value: string | null | undefined,
): { rgb: Rgb; alpha: number } | undefined {
  if (!value || value === 'none' || value === 'transparent') return undefined;
  if (/^[a-z]+$/i.test(value) && typeof document !== 'undefined') {
    // A colour keyword: let the browser turn it into rgb() text.
    const probe = document.createElement('span');
    probe.style.color = value;
    if (probe.style.color && probe.style.color !== value.toLowerCase())
      return parseColor(probe.style.color);
    if (probe.style.color) {
      document.body.append(probe);
      const resolved = getComputedStyle(probe).color;
      probe.remove();
      if (resolved.startsWith('rgb')) return parseColor(resolved);
    }
  }
  const srgb = /^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\)$/.exec(value);
  if (srgb)
    return {
      rgb: [Number(srgb[1]), Number(srgb[2]), Number(srgb[3])],
      alpha: 1,
    };
  const fn =
    /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+%?))?\s*\)/.exec(
      value,
    );
  if (fn) {
    const a =
      fn[4] === undefined
        ? 1
        : fn[4].endsWith('%')
          ? parseFloat(fn[4]) / 100
          : parseFloat(fn[4]);
    return {
      rgb: [Number(fn[1]) / 255, Number(fn[2]) / 255, Number(fn[3]) / 255],
      alpha: a,
    };
  }
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value);
  if (hex) {
    const h =
      hex[1]!.length === 3 ? [...hex[1]!].map((c) => c + c).join('') : hex[1]!;
    return {
      rgb: [
        parseInt(h.slice(0, 2), 16) / 255,
        parseInt(h.slice(2, 4), 16) / 255,
        parseInt(h.slice(4, 6), 16) / 255,
      ],
      alpha: 1,
    };
  }
  return undefined;
}

const styleOf = (node: Element): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const part of (node.getAttribute('style') ?? '').split(';')) {
    const at = part.indexOf(':');
    if (at > 0) out[part.slice(0, at).trim()] = part.slice(at + 1).trim();
  }
  return out;
};

const read = (node: Element, name: string): string | undefined =>
  styleOf(node)[name] ?? node.getAttribute(name) ?? undefined;

/** Font size in points from a CSS length (`px`, `pt`, `rem`, `em`); 12 when unknown. */
export function fontSize(value: string | undefined): number {
  const found = /^([\d.]+)(px|pt|rem|em)?$/.exec(value ?? '');
  if (!found) return 12;
  const n = Number(found[1]);
  const unit = found[2];
  return (
    (unit === 'rem' || unit === 'em'
      ? n * 16
      : unit === 'pt'
        ? n * (4 / 3)
        : n) * 0.75
  );
}

/** `d` of a path as PDF operators; supports M L H V C Q A(as lines) Z in both cases. */
export function pathOps(d: string): string {
  const tokens = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  let i = 0;
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  let command = '';
  const out: string[] = [];
  const next = () => Number(tokens[i++]);
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i]!)) command = tokens[i++]!;
    const rel = command === command.toLowerCase();
    switch (command.toUpperCase()) {
      case 'M': {
        const nx = next() + (rel ? x : 0);
        const ny = next() + (rel ? y : 0);
        out.push(`${num(nx)} ${num(ny)} m`);
        [x, y, sx, sy] = [nx, ny, nx, ny];
        command = rel ? 'l' : 'L';
        break;
      }
      case 'L': {
        x = next() + (rel ? x : 0);
        y = next() + (rel ? y : 0);
        out.push(`${num(x)} ${num(y)} l`);
        break;
      }
      case 'H':
        x = next() + (rel ? x : 0);
        out.push(`${num(x)} ${num(y)} l`);
        break;
      case 'V':
        y = next() + (rel ? y : 0);
        out.push(`${num(x)} ${num(y)} l`);
        break;
      case 'C': {
        const p = [0, 1, 2, 3, 4, 5].map(
          (k) => next() + (rel ? (k % 2 ? y : x) : 0),
        );
        out.push(`${p.map(num).join(' ')} c`);
        [x, y] = [p[4]!, p[5]!];
        break;
      }
      case 'Q': {
        const cx = next() + (rel ? x : 0);
        const cy = next() + (rel ? y : 0);
        const ex = next() + (rel ? x : 0);
        const ey = next() + (rel ? y : 0);
        // A quadratic curve as the equivalent cubic.
        out.push(
          `${num(x + (2 / 3) * (cx - x))} ${num(y + (2 / 3) * (cy - y))} ${num(ex + (2 / 3) * (cx - ex))} ${num(ey + (2 / 3) * (cy - ey))} ${num(ex)} ${num(ey)} c`,
        );
        [x, y] = [ex, ey];
        break;
      }
      case 'A': {
        next();
        next();
        next();
        next();
        next();
        x = next() + (rel ? x : 0);
        y = next() + (rel ? y : 0);
        out.push(`${num(x)} ${num(y)} l`);
        break;
      }
      case 'Z':
        out.push('h');
        [x, y] = [sx, sy];
        break;
      default:
        i++;
    }
  }
  return out.join(' ');
}

const matrixOf = (transform: string | null): string => {
  if (!transform) return '';
  const parts: string[] = [];
  for (const [, name, args] of transform.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const v = args!
      .split(/[\s,]+/)
      .filter(Boolean)
      .map(Number);
    if (name === 'translate')
      parts.push(`1 0 0 1 ${num(v[0]!)} ${num(v[1] ?? 0)} cm`);
    else if (name === 'rotate') {
      const r = (v[0]! * Math.PI) / 180;
      const [cos, sin] = [Math.cos(r), Math.sin(r)];
      const [cx, cy] = [v[1] ?? 0, v[2] ?? 0];
      parts.push(
        `1 0 0 1 ${num(cx)} ${num(cy)} cm ${num(cos)} ${num(sin)} ${num(-sin)} ${num(cos)} 0 0 cm 1 0 0 1 ${num(-cx)} ${num(-cy)} cm`,
      );
    } else if (name === 'scale')
      parts.push(`${num(v[0]!)} 0 0 ${num(v[1] ?? v[0]!)} 0 0 cm`);
    else if (name === 'matrix') parts.push(`${v.map(num).join(' ')} cm`);
  }
  return parts.join(' ');
};

/** Content-stream operators that draw an SVG document in its own coordinates (y down). */
export function svgOps(svg: Element): string {
  const out: string[] = [];
  const paint = (
    node: Element,
    fillDefault = 'color(srgb 0 0 0)',
  ): {
    fill?: ReturnType<typeof parseColor>;
    stroke?: ReturnType<typeof parseColor>;
    width: number;
    opacity: number;
  } => {
    const fillRaw = read(node, 'fill') ?? fillDefault;
    const opacity = Number(read(node, 'opacity') ?? 1);
    return {
      fill: parseColor(fillRaw),
      stroke: parseColor(read(node, 'stroke')),
      width: Number(read(node, 'stroke-width') ?? 1) || 1,
      opacity: Number.isFinite(opacity) ? opacity : 1,
    };
  };
  const apply = (p: ReturnType<typeof paint>): string => {
    const ops: string[] = [];
    if (p.fill) ops.push(`${p.fill.rgb.map(num).join(' ')} rg`);
    if (p.stroke)
      ops.push(`${p.stroke.rgb.map(num).join(' ')} RG ${num(p.width)} w`);
    return ops.join(' ');
  };
  const finish = (p: ReturnType<typeof paint>) =>
    p.fill && p.stroke ? 'B' : p.fill ? 'f' : p.stroke ? 'S' : 'n';
  const walk = (node: Element) => {
    if (
      ['defs', 'title', 'desc', 'style', 'clippath', 'pattern'].includes(
        node.localName.toLowerCase(),
      )
    )
      return;
    const display = read(node, 'display');
    if (display === 'none' || read(node, 'visibility') === 'hidden') return;
    const m = matrixOf(node.getAttribute('transform'));
    out.push(`q ${m}`);
    const tag = node.localName;
    if (tag === 'rect') {
      const p = paint(node);
      const w = Number(node.getAttribute('width'));
      const h = Number(node.getAttribute('height'));
      if (w > 0 && h > 0 && (p.fill || p.stroke))
        out.push(
          `${apply(p)} ${num(Number(node.getAttribute('x') ?? 0))} ${num(Number(node.getAttribute('y') ?? 0))} ${num(w)} ${num(h)} re ${finish(p)}`,
        );
    } else if (tag === 'path') {
      const p = paint(node);
      const d = node.getAttribute('d');
      if (d && (p.fill || p.stroke))
        out.push(`${apply(p)} ${pathOps(d)} ${finish(p)}`);
    } else if (tag === 'line') {
      const p = paint(node, 'none');
      if (p.stroke)
        out.push(
          `${apply(p)} ${num(Number(node.getAttribute('x1')))} ${num(Number(node.getAttribute('y1')))} m ${num(Number(node.getAttribute('x2')))} ${num(Number(node.getAttribute('y2')))} l S`,
        );
    } else if (tag === 'text') {
      const content = (node.textContent ?? '').replace(/\s+/g, ' ').trim();
      if (content) {
        const size = fontSize(read(node, 'font-size'));
        const color = parseColor(read(node, 'fill')) ?? {
          rgb: [0, 0, 0] as Rgb,
          alpha: 1,
        };
        const anchor = read(node, 'text-anchor') ?? 'start';
        const width = textWidth(winAnsi(content), size);
        const x =
          Number(node.getAttribute('x') ?? 0) -
          (anchor === 'middle' ? width / 2 : anchor === 'end' ? width : 0);
        const baseline = read(node, 'dominant-baseline');
        const y =
          Number(node.getAttribute('y') ?? 0) +
          (baseline === 'middle'
            ? size * 0.35
            : baseline === 'hanging'
              ? size * 0.8
              : 0);
        out.push(
          `${color.rgb.map(num).join(' ')} rg BT /F1 ${num(size)} Tf 1 0 0 -1 ${num(x)} ${num(y)} Tm (${esc(content)}) Tj ET`,
        );
      }
    }
    if (tag !== 'text') for (const child of node.children) walk(child);
    out.push('Q');
  };
  for (const child of svg.children) walk(child);
  return out.join('\n');
}

export interface PdfImage {
  width: number;
  height: number;
  /** Raw RGB bytes, 8 bits per channel, optionally deflated. */
  data: Uint8Array;
  deflated: boolean;
}

interface Part {
  bytes: Uint8Array;
}

/** Composes the document. */
export class PdfWriter {
  private parts: Part[] = [];
  private length = 0;
  private offsets: number[] = [];

  constructor() {
    this.raw('%PDF-1.7\n%âãÏÓ\n');
  }

  private raw(text: string | Uint8Array): void {
    const bytes = typeof text === 'string' ? latin1(text) : text;
    this.parts.push({ bytes });
    this.length += bytes.length;
  }

  /** Writes object `id` with a dictionary and an optional stream. */
  object(id: number, dict: string, stream?: Uint8Array): void {
    this.offsets[id] = this.length;
    this.raw(`${id} 0 obj\n`);
    if (stream) {
      this.raw(`<< ${dict} /Length ${stream.length} >>\nstream\n`);
      this.raw(stream);
      this.raw('\nendstream\n');
    } else this.raw(`${dict}\n`);
    this.raw('endobj\n');
  }

  finish(root: number, info: number, ids: string): Uint8Array {
    const start = this.length;
    const count = this.offsets.length;
    let table = `xref\n0 ${count}\n0000000000 65535 f \n`;
    for (let id = 1; id < count; id++)
      table += `${String(this.offsets[id] ?? 0).padStart(10, '0')} 00000 n \n`;
    this.raw(
      `${table}trailer\n<< /Size ${count} /Root ${root} 0 R /Info ${info} 0 R /ID [<${ids}> <${ids}>] >>\nstartxref\n${start}\n%%EOF\n`,
    );
    const out = new Uint8Array(this.length);
    let at = 0;
    for (const part of this.parts) {
      out.set(part.bytes, at);
      at += part.bytes.length;
    }
    return out;
  }
}

const hex16 = (text: string) => {
  let h = 5381;
  for (let i = 0; i < text.length; i++)
    h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
  return h.toString(16).padStart(8, '0').repeat(4);
};

const pdfDate = (date: Date) =>
  `D:${date.getUTCFullYear()}${String(date.getUTCMonth() + 1).padStart(2, '0')}${String(date.getUTCDate()).padStart(2, '0')}${String(date.getUTCHours()).padStart(2, '0')}${String(date.getUTCMinutes()).padStart(2, '0')}${String(date.getUTCSeconds()).padStart(2, '0')}Z`;

const xmlEscape = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/** Hex string of UTF-16BE text for the information dictionary. */
const utf16 = (text: string) => {
  let out = 'FEFF';
  for (let i = 0; i < text.length; i++)
    out += text.charCodeAt(i).toString(16).padStart(4, '0');
  return `<${out}>`;
};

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

/** Builds a PDF file. */
export function buildPdf(input: PdfInput): Uint8Array {
  const { options } = input;
  const [pw, ph] = pageBox(options.pageSize, options.orientation);
  const margin = marginBox(options.margins);
  const writer = new PdfWriter();
  const meta = options.metadata ?? {};
  const title = meta.title ?? input.title;
  const dateText = new Intl.DateTimeFormat(input.locale || undefined, {
    dateStyle: 'medium',
  }).format(input.date);
  const printable = winAnsi(dateText).includes('?')
    ? new Intl.DateTimeFormat(input.locale || undefined, {
        dateStyle: 'medium',
        numberingSystem: 'latn',
      }).format(input.date)
    : dateText;
  const tagged = options.tagged === true;

  // Ids: 1 catalog, 2 pages, 3 info, 4 font, 5 xmp, 6 struct root, 7 parent tree, then pages.
  const chartPage = 8;
  const hasTable = Boolean(options.table);
  const pageCount = hasTable ? 2 : 1;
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
  const tableIds =
    tagged && hasTable
      ? { table: next++, rows: [] as number[], cells: [] as number[][] }
      : undefined;
  if (tableIds && options.table) {
    for (let r = 0; r <= options.table.rows.length; r++) {
      tableIds.rows.push(next++);
      tableIds.cells.push(options.table.head.map(() => next++));
    }
  }
  const docId = tagged ? next++ : 0;

  const header = (n: number) =>
    fillTokens(options.header, {
      page: n,
      pages: pageCount,
      date: printable,
      title,
    });
  const footer = (n: number) =>
    fillTokens(options.footer, {
      page: n,
      pages: pageCount,
      date: printable,
      title,
    });
  const band = (text: string, y: number) =>
    text
      ? `BT /F1 9 Tf 0.35 0.35 0.35 rg ${num(margin.left)} ${num(y)} Td (${esc(text)}) Tj ET`
      : '';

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
    ? `q ${num(drawn.w)} 0 0 ${num(drawn.h)} ${num(ox)} ${num(oy)} cm /Im1 Do Q`
    : `q ${num(k)} 0 0 ${num(-k)} ${num(ox)} ${num(oy + drawn.h)} cm\n/F1 12 Tf\n${input.svg ? svgOps(input.svg) : ''}\nQ`;
  const figure = tagged
    ? `/Figure <</MCID 0>> BDC\n${chartBody}\nEMC`
    : chartBody;
  const chartContent = [
    band(header(1), ph - margin.top + 4),
    figure,
    band(footer(1), margin.bottom - 12),
  ].join('\n');

  // Table page content with one marked-content id per cell.
  let tableContent = '';
  if (options.table) {
    const cols = options.table.head.length;
    const colWidth = (pw - margin.left - margin.right) / Math.max(1, cols);
    const rows = [options.table.head, ...options.table.rows];
    let y = ph - margin.top - 14;
    let mcid = 0;
    const cells: string[] = [];
    rows.forEach((row, r) => {
      row.forEach((cell, c) => {
        const text = `BT /F1 ${r ? 9 : 10} Tf 0 0 0 rg ${num(margin.left + c * colWidth)} ${num(y)} Td (${esc(cell)}) Tj ET`;
        cells.push(
          tagged
            ? `/${r ? 'TD' : 'TH'} <</MCID ${mcid++}>> BDC ${text} EMC`
            : text,
        );
      });
      y -= 14;
    });
    tableContent = [
      band(header(2), ph - margin.top + 4),
      ...cells,
      band(footer(2), margin.bottom - 12),
    ].join('\n');
  }

  writer.object(
    ids.catalog,
    `<< /Type /Catalog /Pages ${ids.pages} 0 R /Metadata ${ids.xmp} 0 R${tagged ? ` /MarkInfo << /Marked true >> /StructTreeRoot ${ids.structRoot} 0 R /Lang (${options.language ?? input.locale ?? 'en'}) /ViewerPreferences << /DisplayDocTitle true >>` : ''} >>`,
  );
  writer.object(
    ids.pages,
    `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageCount} >>`,
  );
  writer.object(
    ids.info,
    `<< /Title ${utf16(title)} /Producer (WarUI) /Creator (WarUI war-bar-chart) /CreationDate (${pdfDate(input.date)})${meta.author ? ` /Author ${utf16(meta.author)}` : ''}${meta.subject ? ` /Subject ${utf16(meta.subject)}` : ''}${meta.keywords ? ` /Keywords ${utf16(meta.keywords)}` : ''} >>`,
  );
  writer.object(
    ids.font,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
  );
  const iso = input.date.toISOString();
  writer.object(
    ids.xmp,
    '/Type /Metadata /Subtype /XML',
    latin1(
      winAnsi(
        `<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:pdf="http://ns.adobe.com/pdf/1.3/" xmlns:xmp="http://ns.adobe.com/xap/1.0/"><dc:title><rdf:Alt><rdf:li xml:lang="x-default">${xmlEscape(title)}</rdf:li></rdf:Alt></dc:title>${meta.author ? `<dc:creator><rdf:Seq><rdf:li>${xmlEscape(meta.author)}</rdf:li></rdf:Seq></dc:creator>` : ''}${meta.subject ? `<dc:description><rdf:Alt><rdf:li xml:lang="x-default">${xmlEscape(meta.subject)}</rdf:li></rdf:Alt></dc:description>` : ''}<pdf:Producer>WarUI</pdf:Producer>${meta.keywords ? `<pdf:Keywords>${xmlEscape(meta.keywords)}</pdf:Keywords>` : ''}<xmp:CreatorTool>WarUI war-bar-chart</xmp:CreatorTool><xmp:CreateDate>${iso}</xmp:CreateDate></rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>`,
      ),
    ),
  );

  const resources = `/Resources << /Font << /F1 ${ids.font} 0 R >>${input.image ? ` /XObject << /Im1 ${imageId} 0 R >>` : ''} >>`;
  const contents = [chartContent, tableContent];
  pageIds.forEach((id, i) => {
    writer.object(
      id,
      `<< /Type /Page /Parent ${ids.pages} 0 R /MediaBox [0 0 ${num(pw)} ${num(ph)}] ${resources} /Contents ${id + 1} 0 R${tagged ? ` /StructParents ${i} /Tabs /S` : ''} >>`,
    );
    writer.object(id + 1, '', latin1(contents[i]!));
  });
  if (input.image)
    writer.object(
      imageId,
      `/Type /XObject /Subtype /Image /Width ${input.image.width} /Height ${input.image.height} /ColorSpace /DeviceRGB /BitsPerComponent 8${input.image.deflated ? ' /Filter /FlateDecode' : ''}`,
      input.image.data,
    );
  if (tagged) {
    const alt = options.description ?? input.title;
    const kids = [`${docId} 0 R`];
    writer.object(
      ids.structRoot,
      `<< /Type /StructTreeRoot /K [${kids.join(' ')}] /ParentTree ${ids.parentTree} 0 R >>`,
    );
    const docKids = [figureId, ...(tableIds ? [tableIds.table] : [])];
    writer.object(
      docId,
      `<< /Type /StructElem /S /Document /P ${ids.structRoot} 0 R /K [${docKids.map((id) => `${id} 0 R`).join(' ')}] >>`,
    );
    writer.object(
      figureId,
      `<< /Type /StructElem /S /Figure /P ${docId} 0 R /Pg ${pageIds[0]} 0 R /K 0 /Alt ${utf16(alt)} >>`,
    );
    const parents = [`0 [${figureId} 0 R]`];
    if (tableIds && options.table) {
      writer.object(
        tableIds.table,
        `<< /Type /StructElem /S /Table /P ${docId} 0 R /K [${tableIds.rows.map((id) => `${id} 0 R`).join(' ')}] >>`,
      );
      const mcids: string[] = [];
      let mcid = 0;
      tableIds.rows.forEach((rowId, r) => {
        writer.object(
          rowId,
          `<< /Type /StructElem /S /TR /P ${tableIds.table} 0 R /K [${tableIds.cells[r]!.map((id) => `${id} 0 R`).join(' ')}] >>`,
        );
        tableIds.cells[r]!.forEach((cellId) => {
          writer.object(
            cellId,
            `<< /Type /StructElem /S /${r ? 'TD' : 'TH'} /P ${rowId} 0 R /Pg ${pageIds[1]} 0 R /K ${mcid}${r ? '' : ' /A << /O /Table /Scope /Column >>'} >>`,
          );
          mcids.push(`${cellId} 0 R`);
          mcid++;
        });
      });
      parents.push(`1 [${mcids.join(' ')}]`);
    }
    writer.object(ids.parentTree, `<< /Nums [${parents.join(' ')}] >>`);
  } else {
    writer.object(ids.structRoot, '<< >>');
    writer.object(ids.parentTree, '<< >>');
  }
  return writer.finish(ids.catalog, ids.info, hex16(`${title}${iso}`));
}

/** Rasterises SVG text to raw RGB (deflated when the browser can). */
export async function rasterise(
  svgText: string,
  width: number,
  height: number,
  scale: number,
): Promise<PdfImage> {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext('2d')!;
  context.fillStyle = 'color(srgb 1 1 1)';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const rgba = context.getImageData(0, 0, canvas.width, canvas.height).data;
  const rgb = new Uint8Array((rgba.length / 4) * 3);
  for (let i = 0, o = 0; i < rgba.length; i += 4, o += 3) {
    rgb[o] = rgba[i]!;
    rgb[o + 1] = rgba[i + 1]!;
    rgb[o + 2] = rgba[i + 2]!;
  }
  if (typeof CompressionStream === 'function') {
    const stream = new Blob([rgb])
      .stream()
      .pipeThrough(new CompressionStream('deflate'));
    return {
      width: canvas.width,
      height: canvas.height,
      data: new Uint8Array(await new Response(stream).arrayBuffer()),
      deflated: true,
    };
  }
  return {
    width: canvas.width,
    height: canvas.height,
    data: rgb,
    deflated: false,
  };
}
