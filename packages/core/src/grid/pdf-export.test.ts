import { describe, expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { createPdf, type PdfTableInput } from './pdf-export.js';
import { PdfFontError, parseTrueType } from './pdf-font.js';
import {
  bidiClass,
  bidiLevels,
  createTextShaper,
  shapeArabic,
  visualOrder,
} from './pdf-text.js';

const latin1 = (bytes: Uint8Array) => new TextDecoder('latin1').decode(bytes);

/**
 * Builds a tiny TrueType font: glyph 1 is a square, glyph 2 a composite of
 * glyph 1, and every listed code point maps to glyph 1 or 2 (the last one).
 */
function testFont(codePoints: readonly number[], { fsType = 0, version = 0x00010000 } = {}) {
  const tables: Record<string, Uint8Array> = {};
  const make = (size: number, fill: (view: DataView) => void) => {
    const bytes = new Uint8Array(size);
    fill(new DataView(bytes.buffer));
    return bytes;
  };
  const square = make(10 + 2 + 2 + 4 + 16, (view) => {
    view.setInt16(0, 1);
    view.setInt16(6, 500);
    view.setInt16(8, 700);
    view.setUint16(10, 3);
    view.setUint16(12, 0);
    for (let point = 0; point < 4; point++) view.setUint8(14 + point, 1);
    [0, 500, 0, -500].forEach((dx, index) => view.setInt16(18 + index * 2, dx));
    [0, 0, 700, 0].forEach((dy, index) => view.setInt16(26 + index * 2, dy));
  });
  const composite = make(10 + 8, (view) => {
    view.setInt16(0, -1);
    view.setUint16(10, 0x0003);
    view.setUint16(12, 1);
    view.setInt16(14, 50);
    view.setInt16(16, 0);
  });
  const padded = (bytes: Uint8Array) => {
    const out = new Uint8Array((bytes.length + 3) & ~3);
    out.set(bytes);
    return out;
  };
  const glyphs = [new Uint8Array(0), padded(square), padded(composite)];
  tables.glyf = new Uint8Array(glyphs.reduce((size, glyph) => size + glyph.length, 0));
  tables.loca = make(16, (view) => {
    let offset = 0;
    glyphs.forEach((glyph, index) => {
      view.setUint32(index * 4, offset);
      offset += glyph.length;
    });
    view.setUint32(12, offset);
  });
  let position = 0;
  for (const glyph of glyphs) {
    tables.glyf.set(glyph, position);
    position += glyph.length;
  }
  tables.head = make(54, (view) => {
    view.setUint32(0, 0x00010000);
    view.setUint32(12, 0x5f0f3cf5);
    view.setUint16(18, 1000);
    view.setInt16(40, 600);
    view.setInt16(42, 800);
    view.setInt16(50, 1);
  });
  tables.hhea = make(36, (view) => {
    view.setUint32(0, 0x00010000);
    view.setInt16(4, 800);
    view.setInt16(6, -200);
    view.setUint16(34, 3);
  });
  tables.maxp = make(6, (view) => {
    view.setUint32(0, 0x00005000);
    view.setUint16(4, 3);
  });
  tables.hmtx = make(12, (view) => {
    view.setUint16(0, 500);
    view.setUint16(4, 600);
    view.setUint16(8, 650);
  });
  tables['OS/2'] = make(96, (view) => {
    view.setUint16(0, 4);
    view.setUint16(8, fsType);
    view.setInt16(68, 800);
    view.setInt16(70, -200);
    view.setInt16(88, 700);
  });
  tables.post = make(32, (view) => view.setUint32(0, 0x00030000));
  const sorted = [...new Set(codePoints)].sort((a, b) => a - b);
  tables.cmap = make(4 + 8 + 16 + sorted.length * 12, (view) => {
    view.setUint16(2, 1);
    view.setUint16(4, 3);
    view.setUint16(6, 10);
    view.setUint32(8, 12);
    view.setUint16(12, 12);
    view.setUint32(16, 16 + sorted.length * 12);
    view.setUint32(24, sorted.length);
    sorted.forEach((code, index) => {
      const record = 28 + index * 12;
      view.setUint32(record, code);
      view.setUint32(record + 4, code);
      view.setUint32(record + 8, index === sorted.length - 1 ? 2 : 1);
    });
  });
  const names = Object.keys(tables).sort();
  let size = 12 + names.length * 16;
  for (const name of names) size += (tables[name]!.length + 3) & ~3;
  return make(size, (view) => {
    view.setUint32(0, version);
    view.setUint16(4, names.length);
    let offset = 12 + names.length * 16;
    names.forEach((name, index) => {
      const record = 12 + index * 16;
      for (let char = 0; char < 4; char++) view.setUint8(record + char, name.charCodeAt(char));
      view.setUint32(record + 8, offset);
      view.setUint32(record + 12, tables[name]!.length);
      new Uint8Array(view.buffer).set(tables[name]!, offset);
      offset += (tables[name]!.length + 3) & ~3;
    });
  });
}

const cjkArabic = '山田太郎李مريمأحمدالقاهرة';
const fontCodes = [
  ...Array.from({ length: 95 }, (_, index) => 0x20 + index),
  ...[...cjkArabic].map((character) => character.codePointAt(0)!),
  ...Array.from({ length: 0x90 }, (_, index) => 0xfe70 + index),
];
const font = { data: testFont(fontCodes), name: 'TestFont' };

const columns = ['id', 'name', 'city', 'amount'].map((id) => ({
  id,
  label: id[0]!.toUpperCase() + id.slice(1),
  align: id === 'amount' ? ('end' as const) : ('start' as const),
}));
const table = (count: number, extra: Partial<PdfTableInput> = {}): PdfTableInput => ({
  columns,
  header: { rows: [columns.map(({ label }) => label)], merges: [], mode: 'merge' },
  rows: Array.from({ length: count }, (_, index) => ({
    kind: 'leaf' as const,
    level: 0,
    text: [String(index + 1), `Name ${index}`, index % 2 ? 'Lisboa' : 'Lima', (index * 1.5).toFixed(2)],
  })),
  locale: 'en-US',
  title: 'Report',
  ...extra,
});

describe('PDF layout', () => {
  it('paginates deterministically and covers every row once', () => {
    const first = createPdf(table(300));
    const second = createPdf(table(300));
    expect(first.pageCount).toBeGreaterThan(3);
    expect(second.pageCount).toBe(first.pageCount);
    expect(second.bytes).toEqual(first.bytes);
    expect(first.pages.flatMap(({ rows }) => rows)).toEqual(Array.from({ length: 300 }, (_, i) => i));
    const landscape = createPdf(table(300), { orientation: 'landscape', pageSize: 'Letter' });
    expect(landscape.width).toBe(792);
    expect(landscape.pageCount).toBeGreaterThan(first.pageCount);
    expect(createPdf(table(300), { pageSize: 'Legal' }).pageCount).toBeLessThan(first.pageCount);
  });

  it('repeats the header rows on every page unless repeatHeader is false', () => {
    const pdf = createPdf(table(200));
    expect(pdf.pages.map(({ header }) => header)).toEqual([
      'table',
      ...Array<string>(pdf.pageCount - 1).fill('repeated'),
    ]);
    expect(latin1(pdf.bytes).match(/\(City\) Tj/gu)).toHaveLength(pdf.pageCount);
    const once = createPdf(table(200), { repeatHeader: false });
    expect(once.pages.slice(1).every(({ header }) => header === 'none')).toBe(true);
    expect(latin1(once.bytes).match(/\(City\) Tj/gu)).toHaveLength(1);
  });

  it('splits overflowing columns across pages and repeats the key columns', () => {
    const wide = Array.from({ length: 12 }, (_, index) => ({
      id: `c${index}`,
      label: `Column ${index}`,
      align: 'start' as const,
    }));
    const input: PdfTableInput = {
      columns: wide,
      rows: Array.from({ length: 80 }, (_, row) => ({
        kind: 'leaf' as const,
        level: 0,
        text: wide.map((_, column) => `Value ${row}-${column} with words`),
      })),
    };
    const pdf = createPdf(input, { fitMode: 'splitColumns', keyColumns: ['c0', 'c1'] });
    const chunks = [...new Set(pdf.pages.map(({ chunk }) => chunk))];
    expect(chunks.length).toBeGreaterThan(1);
    const perChunk = chunks.map((chunk) => pdf.pages.find((page) => page.chunk === chunk)!.columns);
    for (const ids of perChunk) expect(ids.slice(0, 2)).toEqual(['c0', 'c1']);
    expect(perChunk.flatMap((ids) => ids.slice(2)).sort()).toEqual(
      wide.slice(2).map(({ id }) => id).sort(),
    );
    // Down, then over: every row appears once per column chunk.
    for (const chunk of chunks)
      expect(pdf.pages.filter((page) => page.chunk === chunk).flatMap(({ rows }) => rows)).toHaveLength(80);

    const fitted = createPdf(input);
    expect(new Set(fitted.pages.map(({ chunk }) => chunk))).toEqual(new Set([0]));
    expect(fitted.fontSize).toBeLessThan(9);
    const warn = vi.fn();
    const clipped = createPdf(input, { fitMode: 'clip' }, { warn });
    expect(clipped.pages[0]!.columns.length).toBeLessThan(12);
    expect(warn).toHaveBeenCalledWith('pdf-columns-clipped', 'c11');
  });

  it('splits a row taller than a page with a continuation marker', () => {
    const tall = table(3);
    const rows = [...tall.rows];
    rows[1] = { ...rows[1]!, text: ['2', Array.from({ length: 160 }, (_, i) => `line ${i}`).join('\n'), 'x', '1'] };
    const pdf = createPdf({ ...tall, rows });
    const pagesWithRow1 = pdf.pages.filter(({ rows: placed }) => placed.includes(1));
    expect(pagesWithRow1.length).toBeGreaterThan(1);
    expect(pagesWithRow1.slice(0, -1).every(({ continued }) => continued)).toBe(true);
    expect(latin1(pdf.bytes)).toContain('(continued on next page) Tj');
    expect(latin1(pdf.bytes)).toContain('(line 159) Tj');
  });

  it('writes one page with headers and a No rows message for an empty export', () => {
    const pdf = createPdf(table(0));
    expect(pdf.pageCount).toBe(1);
    expect(pdf.pages[0]!.header).toBe('table');
    const text = latin1(pdf.bytes);
    expect(text).toContain('(No rows) Tj');
    expect(text).toContain('(Page 1 of 1) Tj');
  });
});

describe('PDF fonts and text', () => {
  it('draws non-Latin text with the embedded font and no missing glyphs', () => {
    const warn = vi.fn();
    const input = table(2, {
      rows: [
        { kind: 'leaf', level: 0, text: ['1', '山田 太郎', 'القاهرة', '1'] },
        { kind: 'leaf', level: 0, text: ['2', 'مريم أحمد', '李', '2'] },
      ],
    });
    const pdf = createPdf(input, { font }, { warn });
    expect(warn).not.toHaveBeenCalled();
    const text = latin1(pdf.bytes);
    expect(text).toMatch(/\/BaseFont \/[A-Z]{6}\+TestFont/u);
    expect(text).toContain('/Subtype /CIDFontType2');
    expect(text).toContain('/FontFile2');
    expect(text).toContain('/CIDToGIDMap /Identity');
    // ToUnicode keeps the logical characters, so search and copy work.
    expect(text).toMatch(/<0001> <[0-9A-F]{4}>/u);
    const shaper = createTextShaper([parseTrueType(font)]);
    for (const line of shaper.lines('山田 مريم', 1000, { size: 9, bold: false }, 'ltr'))
      for (const run of line.runs) expect(run.glyphs.every((glyph) => glyph !== 0)).toBe(true);

    const fallback = vi.fn();
    createPdf(input, {}, { warn: fallback });
    expect(fallback).toHaveBeenCalledWith('pdf-missing-glyphs');
  });

  it('subsets the font and keeps the components of composite glyphs', () => {
    const parsed = parseTrueType(font);
    const lastCode = Math.max(...fontCodes);
    expect(parsed.glyph(lastCode)).toBe(2);
    const subset = parsed.subset(new Set([2]));
    const view = new DataView(subset.buffer);
    const tables = new Map<string, number>();
    for (let index = 0; index < view.getUint16(4); index++) {
      const record = 12 + index * 16;
      tables.set(String.fromCharCode(...subset.subarray(record, record + 4)), view.getUint32(record + 8));
    }
    const loca = tables.get('loca')!;
    const length = (glyph: number) => view.getUint32(loca + (glyph + 1) * 4) - view.getUint32(loca + glyph * 4);
    expect(length(1)).toBeGreaterThan(0);
    expect(length(2)).toBeGreaterThan(0);
    expect([...tables.keys()]).not.toContain('cmap');
  });

  it('rejects CFF fonts and fonts whose license forbids embedding', () => {
    expect(() => parseTrueType({ data: testFont([65], { version: 0x4f54544f }) })).toThrow(
      expect.objectContaining({ code: 'unsupported-font' }),
    );
    expect(() => parseTrueType({ data: testFont([65], { fsType: 2 }) })).toThrow(PdfFontError);
    expect(() => parseTrueType({ data: new Uint8Array(4) })).toThrow(
      expect.objectContaining({ code: 'invalid-font' }),
    );
  });

  it('joins Arabic letters with contextual forms and lam-alef ligatures', () => {
    const forms = (text: string) =>
      shapeArabic([...text].map((character) => character.codePointAt(0)!), () => true).map(({ cp }) => cp);
    expect(forms('مريم')).toEqual([0xfee3, 0xfeae, 0xfef3, 0xfee2]);
    expect(forms('لا')).toEqual([0xfefb]);
    expect(forms('سلام')).toEqual([0xfeb3, 0xfefc, 0xfee1]);
    expect(forms('a م')).toEqual([0x61, 0x20, 0xfee1]);
    // Without presentation glyphs the base letters are kept.
    expect(shapeArabic([0x645, 0x631], () => false).map(({ cp }) => cp)).toEqual([0x645, 0x631]);
  });

  it('orders right-to-left text visually with numbers and mirrored brackets', () => {
    const order = (text: string, base: 0 | 1) => {
      const characters = [...text];
      const levels = bidiLevels(characters.map((c) => bidiClass(c.codePointAt(0)!)), base);
      return visualOrder(levels).map((index) => characters[index]).join('');
    };
    expect(order('abc אבג', 0)).toBe('abc גבא');
    expect(order('אבג 123', 1)).toBe('123 גבא');
    expect(order('אב 12.5% x', 1)).toBe('x 12.5% בא');
    const shaper = createTextShaper([]);
    const [line] = shaper.lines('א (ב)', 1000, { size: 9, bold: false }, 'rtl');
    expect(line!.reordered).toBe(true);
    expect(line!.logical).toBe('א (ב)');
  });

  it('mirrors the column order and marks reordered cells for right-to-left grids', () => {
    const rtl = createPdf(table(1, { direction: 'rtl', locale: 'ar' }));
    const text = latin1(rtl.bytes);
    expect(text).toContain('/Direction /R2L');
    expect(text).toContain('/Lang (ar)');
    const x = (label: string) => Number(new RegExp(`1 0 0 1 ([\\d.]+) [\\d.]+ Tm \\(${label}\\) Tj`, 'u').exec(text)?.[1]);
    const ltr = latin1(createPdf(table(1)).bytes);
    const xl = (label: string) => Number(new RegExp(`1 0 0 1 ([\\d.]+) [\\d.]+ Tm \\(${label}\\) Tj`, 'u').exec(ltr)?.[1]);
    expect(xl('Id')).toBeLessThan(xl('Amount'));
    expect(x('Id')).toBeGreaterThan(x('Amount'));
    const arabic = createPdf(
      table(1, { rows: [{ kind: 'leaf', level: 0, text: ['1', 'مريم', 'x', '1'] }] }),
      { font },
    );
    expect(latin1(arabic.bytes)).toContain('/ActualText <FEFF06450631064A0645>');
  });
});

describe('tagged PDF', () => {
  it('tags a table structure with header cells, language and title metadata by default', () => {
    const pdf = createPdf(
      table(3, {
        header: {
          rows: [['Who', '', 'Where', 'Amount'], ['Id', 'Name', 'City', '']],
          merges: [
            { firstRow: 0, lastRow: 0, firstColumn: 0, lastColumn: 1 },
            { firstRow: 0, lastRow: 1, firstColumn: 3, lastColumn: 3 },
          ],
          mode: 'merge',
        },
      }),
    );
    const text = latin1(pdf.bytes);
    expect(text).toContain('/MarkInfo << /Marked true >>');
    expect(text).toContain('/StructTreeRoot');
    expect(text).toContain('/Lang (en-US)');
    expect(text).toContain('/Title (Report)');
    expect(text).toContain('/DisplayDocTitle true');
    expect(text).toContain('<rdf:li xml:lang="x-default">Report</rdf:li>');
    for (const role of ['Document', 'H1', 'Table', 'THead', 'TBody', 'TR', 'TH', 'TD'])
      expect(text).toContain(`/S /${role} `);
    expect(text.match(/\/S \/TD /gu)).toHaveLength(12);
    expect(text).toContain('/A << /O /Table /Scope /Column /ColSpan 2 >>');
    expect(text).toContain('/A << /O /Table /Scope /Column /RowSpan 2 >>');
    expect(text).toMatch(/\/TD << \/MCID \d+ >> BDC/u);
    expect(text).toContain('/Artifact BMC');

    const plain = latin1(createPdf(table(3), { tagged: false }).bytes);
    expect(plain).not.toContain('/StructTreeRoot');
    expect(plain).not.toContain('MCID');
  });
});

describe('grid integration', () => {
  it('exports through runExport with output targets, HTML stripped and lifecycle events', async () => {
    const grid = createGrid({
      rows: [
        { id: 'a', name: 'Ada', logo: '<img src="a.png" alt="A"> Acme', amount: 12 },
        { id: 'b', name: 'Lin', logo: '<b>Bold</b> Co', amount: 3 },
      ],
      getRowId: ({ id }) => id,
      columns: [
        { id: 'name', field: 'name', header: 'Name' },
        { id: 'logo', field: 'logo', header: 'Logo', valueFormatter: (value) => String(value) },
        { id: 'amount', field: 'amount', header: 'Amount', exportType: 'number' },
      ],
    });
    const complete = vi.fn();
    grid.on('exportComplete', complete);
    const result = await grid.runExport({
      format: 'pdf',
      output: 'blob',
      fileName: 'audit',
      pdf: { title: 'Audit', orientation: 'landscape', pageSize: 'A4', footer: 'Internal' },
    });
    expect(result.fileName).toBe('audit.pdf');
    expect(result.mimeType).toBe('application/pdf');
    const text = latin1(new Uint8Array(await result.blob!.arrayBuffer()));
    expect(text.startsWith('%PDF-1.7')).toBe(true);
    expect(text).toContain('/MediaBox [0 0 841.89 595.28]');
    expect(text).toContain('(Acme) Tj');
    expect(text).toContain('(Bold Co) Tj');
    expect(text).not.toContain('<img');
    expect(text).toContain('(Internal) Tj');
    expect(complete).toHaveBeenCalledWith(expect.objectContaining({ format: 'pdf', rowCount: 2 }));
    await expect(grid.runExport({ format: 'pdf', output: 'string' })).rejects.toThrow(/binary "pdf"/u);
    const chunks: (string | Uint8Array)[] = [];
    await grid.runExport({ format: 'pdf', output: 'callback', onChunk: (chunk) => void chunks.push(chunk) });
    expect(chunks[0]).toBeInstanceOf(Uint8Array);
    grid.dispose();
  });
});
