import { describe, expect, it, vi } from 'vitest';
import { createPdf, type PdfTableInput } from './pdf-export.js';

const latin1 = (bytes: Uint8Array) => new TextDecoder('latin1').decode(bytes);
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

describe('PDF watermark (F37)', () => {
  it('draws on every page behind the content with the chosen options', () => {
    const pdf = createPdf(input, {
      watermark: { text: 'DRAFT', angle: 30, opacity: 0.4, fontSize: 90, color: '#ff0000' },
    });
    const text = latin1(pdf.bytes);
    expect((text.match(/\(DRAFT\) Tj/gu) ?? []).length).toBe(pdf.pageCount);
    expect(text).toContain('/ca 0.4');
    expect(text).toContain('1 0 0 rg');
    expect(text).toContain('/Helvetica-Bold');
    expect(text).toMatch(/0\.87 0\.5 -0\.5 0\.87 /u);
    const at = text.indexOf('q /WmGs gs');
    expect(text.slice(text.lastIndexOf('stream\n', at), at)).not.toContain('BT');
  });
  it('can sit above the content and is absent by default', () => {
    const above = latin1(createPdf(input, { watermark: { text: 'Confidential', layer: 'above' } }).bytes);
    const at = above.indexOf('q /WmGs gs');
    expect(above.slice(above.lastIndexOf('stream\n', at), at)).toContain('BT');
    expect(latin1(createPdf(input).bytes)).not.toContain('WmGs');
  });
  it('handles long text and non-Latin characters without breaking the file', () => {
    const pdf = createPdf(input, { watermark: { text: 'X'.repeat(80) + 'ñ日', orientation: undefined } as never });
    expect(latin1(pdf.bytes).startsWith('%PDF')).toBe(true);
  });
});

describe('PDF fit and overflow (F43, F50)', () => {
  it('fit none applies a fixed scale', () => {
    const base = createPdf(input, { fit: 'none', horizontalOverflow: 'paginate' });
    const scaled = createPdf(input, { fit: 'none', scale: 0.5, horizontalOverflow: 'paginate' });
    expect(scaled.fontSize).toBeCloseTo(base.fontSize / 2, 5);
  });
  it('fit width shrinks columns into the printable width, down to minFontSize', () => {
    const warn = vi.fn();
    const pdf = createPdf(input, { minFontSize: 8 }, { warn });
    expect(new Set(pdf.pages.map((p) => p.chunk))).toEqual(new Set([0]));
    expect(pdf.fontSize).toBeGreaterThanOrEqual(8);
    expect(warn).toHaveBeenCalledWith('pdf-min-font-size');
  });
  it('switches to horizontal pagination when the minimum font size would be violated', () => {
    const pdf = createPdf(input, { minFontSize: 8, horizontalOverflow: 'paginate', repeatColumns: ['c0'] });
    const chunks = new Set(pdf.pages.map((p) => p.chunk));
    expect(chunks.size).toBeGreaterThan(1);
    expect(pdf.fontSize).toBe(9);
    expect(pdf.pages.every((p) => p.columns[0] === 'c0')).toBe(true);
  });
  it('shrinks a column wider than the page alone and warns', () => {
    const long: PdfTableInput = {
      columns: wide.slice(0, 3),
      rows: [{ kind: 'leaf', level: 0, text: ['a', 'b'.repeat(4000), 'c'] }],
    };
    const warn = vi.fn();
    createPdf(long, { horizontalOverflow: 'paginate', pageSize: [200, 400] }, { warn });
    expect(warn).toHaveBeenCalledWith('pdf-column-shrunk', 'c1');
  });
});
