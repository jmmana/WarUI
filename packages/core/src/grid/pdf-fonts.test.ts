import { describe, expect, it, vi } from 'vitest';
import { createPdf, type PdfTableInput } from './pdf-export.js';
import { PdfFontError } from './pdf-font.js';
import { buildTestFont } from './pdf-test-font.js';

const latin1 = (bytes: Uint8Array) => new TextDecoder('latin1').decode(bytes);
const ascii = Array.from({ length: 95 }, (_, i) => 0x20 + i);
const input = (text: string): PdfTableInput => ({
  columns: [{ id: 'a', label: 'A', align: 'start' }],
  header: { rows: [['A']], merges: [], mode: 'merge' },
  rows: [{ kind: 'leaf', level: 0, text: [text] }],
  locale: 'en-US',
  title: 'T',
});
const brand = {
  family: 'Brand',
  src: { data: buildTestFont(ascii), name: 'BrandFont' },
};
const cjk = {
  family: 'Cjk',
  src: { data: buildTestFont([...ascii, 0x5c71, 0x7530]), name: 'CjkFont' },
};

describe('GRID-A20-F27 registered PDF fonts', () => {
  it('embeds registered fonts and subsets them', () => {
    const text = latin1(createPdf(input('Hello'), { fonts: [brand] }).bytes);
    expect(text).toMatch(/\/BaseFont \/[A-Z]{6}\+BrandFont/u);
    expect(text).toContain('/FontFile2');
  });
  it('falls back to the next font for missing characters and warns when none has them', () => {
    const warn = vi.fn();
    const both = createPdf(
      input('Hi 山田'),
      { fonts: [brand, cjk], fontFallbacks: ['Brand', 'Cjk'] },
      { warn },
    );
    expect(warn).not.toHaveBeenCalled();
    expect(latin1(both.bytes)).toMatch(/\+CjkFont/u);
    createPdf(input('山田'), { fonts: [brand] }, { warn });
    expect(warn).toHaveBeenCalledWith('pdf-missing-glyphs');
  });
  it('orders families by fontFallbacks and refuses to skip subsetting', () => {
    const doc = createPdf(input('A'), {
      fonts: [brand, cjk],
      fontFallbacks: ['Cjk'],
    });
    expect(latin1(doc.bytes).indexOf('CjkFont')).toBeGreaterThan(-1);
    expect(() => createPdf(input('A'), { subsetFonts: false })).toThrow(
      RangeError,
    );
  });
  it('aborts with a clear error when a font file is not usable', () => {
    expect(() =>
      createPdf(input('A'), {
        fonts: [{ family: 'Bad', src: { data: new Uint8Array(4) } }],
      }),
    ).toThrow(PdfFontError);
  });
});
