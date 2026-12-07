// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createGrid } from './create-grid.js';
import { createPdf, type PdfTableInput } from './pdf-export.js';
import { PdfFontError } from './pdf-font.js';
import { unpackXlsx } from './xlsx-test-helpers.js';

const latin1 = (bytes: Uint8Array) => new TextDecoder('latin1').decode(bytes);
const input: PdfTableInput = {
  columns: [
    { id: 'a', label: 'Alpha', align: 'start' },
    { id: 'b', label: 'Beta', align: 'start' },
  ],
  rows: Array.from({ length: 120 }, (_, i) => ({ kind: 'leaf' as const, level: 0, text: [`a${i}`, `b${i}`] })),
};

describe('PDF page setup (F29)', () => {
  it('fills page, pages and date fields on every page', () => {
    const pdf = createPdf(input, { header: 'Register {date}', footer: 'Page {page}/{pages}', date: '2026-12-07', pageNumbers: false });
    const text = latin1(pdf.bytes);
    expect(pdf.pageCount).toBeGreaterThan(1);
    expect((text.match(/\(Register 2026-12-07\)/gu) ?? []).length).toBe(pdf.pageCount);
    expect(text).toContain(`(Page 1/${pdf.pageCount})`);
    expect(text).toContain(`(Page ${pdf.pageCount}/${pdf.pageCount})`);
  });
  it('adds a cover page and repeats column headers on the data pages', () => {
    const plain = createPdf(input);
    const pdf = createPdf(input, { coverPage: { title: 'Annual register', subtitle: 'Compliance' } });
    expect(pdf.pageCount).toBe(plain.pageCount + 1);
    const text = latin1(pdf.bytes);
    expect(text).toContain('(Annual register)');
    expect(text).toContain('/S /H1');
  });
  it('writes native print settings to XLSX', () => {
    const grid = createGrid({ rows: [{ a: 1 }], columns: [{ id: 'a', field: 'a', header: 'A' }] });
    const file = grid.exportData({
      format: 'xlsx',
      download: false,
      xlsx: {
        pageSetup: { size: 'A4', orientation: 'landscape', margins: { left: 0.2 }, repeatHeaderRows: true, header: 'Report & more', footer: '{page} of {pages} {date}' },
      },
    } as never) as unknown as { bytes: Uint8Array };
    const files = unpackXlsx(file.bytes);
    const sheet = files['xl/worksheets/sheet1.xml'] ?? '';
    expect(sheet).toContain('paperSize="9" orientation="landscape"');
    expect(sheet).toContain('left="0.2"');
    expect(sheet).toContain('<oddHeader>&amp;CReport &amp;&amp; more</oddHeader>');
    expect(sheet).toContain('<oddFooter>&amp;C&amp;P of &amp;N &amp;D</oddFooter>');
    expect(files['xl/workbook.xml']).toContain('_xlnm.Print_Titles');
    expect(files['xl/workbook.xml']).toMatch(/Print_Titles.*Sheet1.*\$1:\$1/u);
  });
});

describe('PDF fonts (F27) and accessibility (F55)', () => {
  it('consumes registered fonts and refuses unsubset embedding', () => {
    expect(() => createPdf(input, { fonts: [{ family: 'X', src: { data: new Uint8Array(4) } }] })).toThrow(PdfFontError);
    expect(() => createPdf(input, { subsetFonts: false })).toThrow(/subset/u);
  });
  it('writes the table summary and keeps furniture out of the structure tree', () => {
    const text = latin1(createPdf(input, { tableSummary: 'People by letter', footer: 'f', header: 'h', watermark: { text: 'DRAFT' } }).bytes);
    expect(text).toContain('/Summary (People by letter)');
    expect(text).toContain('/Lang');
    expect(text).toContain('/Artifact BMC');
    expect(text).toContain('/S /Table');
  });
});
