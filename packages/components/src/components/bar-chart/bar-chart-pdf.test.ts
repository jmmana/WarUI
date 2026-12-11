import { afterEach, describe, expect, it } from 'vitest';
import {
  fillTokens,
  marginBox,
  pageBox,
  parseColor,
  pathOps,
  textWidth,
  winAnsi,
} from './bar-chart-pdf.js';
import { mount } from './bar-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());

const text = async (blob: Blob) =>
  new TextDecoder('latin1').decode(await blob.arrayBuffer());

describe('pdf helpers', () => {
  it('uses the standard point sizes and swaps them for landscape', () => {
    expect(pageBox('A4')).toEqual([595.28, 841.89]);
    expect(pageBox('Letter', 'landscape')).toEqual([792, 612]);
    expect(pageBox([200, 100])).toEqual([100, 200]);
    expect(marginBox(15).left).toBeCloseTo(42.52, 1);
  });
  it('fills header tokens and parses colours and paths', () => {
    expect(
      fillTokens('{title} {page}/{pages} {date}', {
        page: 1,
        pages: 2,
        date: 'd',
        title: 'T',
      }),
    ).toBe('T 1/2 d');
    expect(parseColor('color(srgb 1 0 0)')?.rgb).toEqual([1, 0, 0]);
    expect(parseColor('none')).toBeUndefined();
    expect(pathOps('M0 0H10V5Z')).toBe('0 0 m 10 0 l 10 5 l h');
    expect(winAnsi('a…é€')).toBe('a...é?');
    expect(textWidth('AA', 10)).toBeCloseTo(13.34, 1);
  });
});

describe('exportPDF', () => {
  it('writes a PDF 1.7 file with the page size, metadata and producer', async () => {
    const chart = await mount({});
    const pdf = await text(
      await chart.exportPDF({
        pageSize: 'A4',
        metadata: { title: 'Sales', author: 'Ana' },
        header: '{title}',
        footer: 'Page {page} of {pages}',
      }),
    );
    expect(pdf.startsWith('%PDF-1.7')).toBe(true);
    expect(pdf.trimEnd().endsWith('%%EOF')).toBe(true);
    expect(pdf).toContain('/MediaBox [0 0 595.28 841.89]');
    expect(pdf).toContain('/Producer (WarUI)');
    expect(pdf).toContain('Page 1 of 1');
    expect(pdf).toContain('/Subtype /XML');
    expect(pdf).toContain('<dc:title>');
    expect(pdf).toContain('/Type /Metadata');
  });
  it('vector mode draws paths and selectable text, with no image', async () => {
    const pdf = await text(
      await (await mount({})).exportPDF({ mode: 'vector' }),
    );
    expect(pdf).toMatch(/ h [fB]\n/);
    expect(pdf).toContain(' rg ');
    expect(pdf).toContain(') Tj');
    expect(pdf).toContain('(Jan)');
    expect(pdf).not.toContain('/Subtype /Image');
  });
  it('raster mode embeds a picture where a canvas exists and says why otherwise', async () => {
    const chart = await mount({});
    if (chart.exportCapabilities().png!.available) {
      const pdf = await text(
        await chart.exportPDF({ mode: 'raster', scale: 1 }),
      );
      expect(pdf).toContain('/Subtype /Image');
      expect(pdf).toContain('/Do');
    } else {
      await expect(chart.exportPDF({ mode: 'raster' })).rejects.toThrow();
      expect(chart.exportCapabilities().png!.reason).toBeTruthy();
    }
  });
  it('xref offsets point at their objects', async () => {
    const pdf = await text(await (await mount({})).exportPDF());
    const table = pdf.slice(pdf.indexOf('xref\n'));
    const offsets = [...table.matchAll(/(\d{10}) 00000 n/g)].map((m) =>
      Number(m[1]),
    );
    offsets.forEach((offset, i) =>
      expect(pdf.slice(offset, offset + 8)).toBe(
        `${i + 1} 0 obj\n`.slice(0, 8),
      ),
    );
    expect(pdf).toContain(`startxref\n${pdf.indexOf('xref\n0')}`);
  });
  it('tagged output has MarkInfo, a structure tree, Figure alt text, language and a table', async () => {
    const chart = await mount({ locale: 'en-US' });
    const pdf = await text(
      await chart.exportPDF({
        tagged: true,
        table: { head: ['Category', 'Value'], rows: [['Jan', '40']] },
      }),
    );
    expect(pdf).toContain('/MarkInfo << /Marked true >>');
    expect(pdf).toContain('/StructTreeRoot');
    expect(pdf).toContain('/S /Figure');
    expect(pdf).toContain('/Alt <FEFF');
    expect(pdf).toContain('/Lang (en-US)');
    expect(pdf).toContain('/S /TH');
    expect(pdf).toContain('/Scope /Column');
  });
  it('generateDescription covers the extremes and the trend and capabilities list every format', async () => {
    const chart = await mount({});
    expect(chart.generateDescription()).toContain('Highest');
    expect(chart.generateDescription()).toContain('rise');
    const caps = chart.exportCapabilities();
    expect(caps.pdf!.available).toBe(true);
    expect(caps.worker!.available).toBe(false);
    expect(caps.worker!.reason).toBeTruthy();
  });
});
