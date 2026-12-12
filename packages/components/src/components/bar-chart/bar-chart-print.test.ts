import { afterEach, describe, expect, it } from 'vitest';
import { autoRows, pageCaption, pageRanges } from './bar-chart-print.js';
import { mount } from './bar-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());

const many = Array.from({ length: 25 }, (_, i) => ({
  month: `c${i}`,
  sales: i * 3 + 1,
}));

describe('print pagination', () => {
  it('puts every row on exactly one page', () => {
    const ranges = pageRanges(25, 10);
    expect(ranges).toEqual([
      [0, 10],
      [10, 20],
      [20, 25],
    ]);
    expect(pageRanges(0, 10)).toEqual([[0, 0]]);
    expect(autoRows(720, 24)).toBe(30);
  });
  it('fills the caption template', () => {
    expect(pageCaption('Page {n} of {total}', 2, 3)).toBe('Page 2 of 3');
    expect(pageCaption(undefined, 1, 1)).toBe('Page 1 of 1');
  });
  const words = (svg: string) =>
    [
      ...new DOMParser()
        .parseFromString(svg, 'image/svg+xml')
        .querySelectorAll('text'),
    ].map((node) => node.textContent.trim());
  it('renders one frame per page on the same value scale with each category once', async () => {
    const chart = await mount({
      data: many,
      print: { paginate: true, rowsPerPage: 10, pageCaption: 'P {n}/{total}' },
    });
    const pages = await chart.getPrintPages();
    expect(pages).toHaveLength(3);
    expect(pages.map((p) => p.caption)).toEqual(['P 1/3', 'P 2/3', 'P 3/3']);
    const labels = pages.flatMap((p) =>
      words(p.svg).filter((w) => /^c\d+$/.test(w)),
    );
    expect(new Set(labels).size).toBe(25);
    expect(labels).toHaveLength(25);
    const ticks = pages.map((p) =>
      words(p.svg)
        .filter((w) => /^[\d.]+$/.test(w))
        .join('|'),
    );
    expect(ticks[0]!.length).toBeGreaterThan(0);
    expect(new Set(ticks).size).toBe(1);
    const bare = await mount({
      data: many,
      print: { paginate: true, rowsPerPage: 10, repeatAxes: false },
    });
    const second = (await bare.getPrintPages())[1]!.svg;
    expect(words(second).filter((w) => /^[\d.]+$/.test(w))).toHaveLength(0);
  });
  it('without paginate there is one page and the host avoids breaking inside', async () => {
    const chart = await mount({ data: many, print: { paginate: false } });
    expect(await chart.getPrintPages()).toHaveLength(1);
    expect(chart.hasAttribute('data-paginate')).toBe(false);
    const paged = await mount({ data: many, print: { paginate: true } });
    expect(paged.hasAttribute('data-paginate')).toBe(true);
  });
});

describe('print layout', () => {
  it('writes an @page rule, a fitted chart, a semantic table with a repeating head and the legend', async () => {
    const chart = await mount({
      data: many,
      series: [{ key: 'sales', label: 'Sales' }],
      print: {
        orientation: 'landscape',
        fit: 'page',
        includeDataTable: true,
        includeLegend: true,
        pageBreak: 'before-table',
      },
    });
    const html = chart.printMarkup();
    expect(html).toContain('@page{size:landscape}');
    expect(html).toContain('max-height:90vh');
    expect(html).toContain('<thead><tr><th scope="col">');
    expect(html).toContain('thead{display:table-header-group}');
    expect(html).toContain('<th scope="row">c0</th>');
    expect(html).toContain('break-before:page');
    expect(html).toContain('class="legend"');
    const plain = await mount({
      data: many,
      print: { includeTitle: false, pageBreak: 'avoid' },
    });
    expect(plain.printMarkup()).not.toContain('<h1>');
    expect(plain.printMarkup()).not.toContain('<table>');
    expect(plain.printMarkup()).toContain('break-inside:avoid');
  });
  it('the table comes from the same rows as the CSV', async () => {
    const chart = await mount({
      data: many,
      print: { includeDataTable: true },
    });
    const html = chart.printMarkup();
    const rowsInTable = (html.match(/<th scope="row">/g) ?? []).length;
    expect(rowsInTable).toBe(chart.toCSV().split('\r\n').length - 1);
  });
});
