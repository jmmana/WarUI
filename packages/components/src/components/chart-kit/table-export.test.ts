import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { unpackXlsx } from '../../../../core/src/grid/xlsx-test-helpers.js';
import type { WarBarChart } from '../bar-chart/war-bar-chart.js';
import '../bar-chart/war-bar-chart.js';
import type { WarLineChart } from '../line-chart/war-line-chart.js';
import '../line-chart/war-line-chart.js';
import type { WarPieChart } from '../pie-chart/war-pie-chart.js';
import '../pie-chart/war-pie-chart.js';

const blobs: Blob[] = [];
let create: typeof URL.createObjectURL;

beforeEach(() => {
  create = URL.createObjectURL.bind(URL);
  URL.createObjectURL = (blob) => (blobs.push(blob as Blob), 'blob:x');
});

afterEach(() => {
  URL.createObjectURL = create;
  blobs.length = 0;
  document.body.replaceChildren();
});

async function mount<T extends HTMLElement>(
  tag: string,
  properties: object,
): Promise<T> {
  const element = document.createElement(tag) as T;
  Object.assign(element, properties);
  document.body.append(element);
  await (element as T & { updateComplete: Promise<unknown> }).updateComplete;
  return element;
}

const readSheet = async (blob: Blob) =>
  unpackXlsx(new Uint8Array(await blob.arrayBuffer()))[
    'xl/worksheets/sheet1.xml'
  ]!;

describe('chart data table export (issue 3795)', () => {
  it('writes the pie table as guarded CSV and typed XLSX', async () => {
    const chart = await mount<WarPieChart>('war-pie-chart', {
      data: [['=cmd', 3]],
    });
    expect(await chart.exportCsv({ bom: true })).toBe(true);
    const bytes = new Uint8Array(await blobs[0]!.arrayBuffer());
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    expect(await blobs[0]!.text()).toContain("'=cmd,3");
    await chart.exportXlsx();
    expect(await readSheet(blobs[1]!)).toContain('<v>3</v>');
  });

  it('keeps every formula start as text, in CSV and in XLSX', async () => {
    const chart = await mount<WarPieChart>('war-pie-chart', {
      data: [
        ['=1+1', 1],
        ['+1', 2],
        ['-1', 3],
        ['@SUM(A1)', 4],
      ],
    });
    await chart.exportCsv();
    const csv = await blobs[0]!.text();
    for (const text of ["'=1+1,", "'+1,", "'-1,", "'@SUM(A1),"])
      expect(csv).toContain(text);
    await chart.exportXlsx();
    expect(await readSheet(blobs[1]!)).not.toContain('<f>');
  });

  it('writes the bar chart rows, with ISO categories as dates', async () => {
    const chart = await mount<WarBarChart>('war-bar-chart', {
      data: [{ day: '2024-03-01', sales: 7 }],
      categoryKey: 'day',
      valueKey: 'sales',
    });
    await chart.exportCsv();
    expect(await blobs[0]!.text()).toContain('2024-03-01,7');
    await chart.exportXlsx();
    const sheet = await readSheet(blobs[1]!);
    expect(sheet).toContain('<v>45352</v>');
    expect(sheet).toContain('<v>7</v>');
  });

  it('writes the visible series of a line chart', async () => {
    const chart = await mount<WarLineChart>('war-line-chart', {
      data: [{ month: 'Jan', sales: 5 }],
      categoryKey: 'month',
      valueKey: 'sales',
    });
    await chart.exportCsv();
    expect(await blobs[0]!.text()).toContain('Jan,5');
  });

  it('writes line chart ISO categories as dates and values as numbers', async () => {
    const chart = await mount<WarLineChart>('war-line-chart', {
      data: [{ day: '2024-03-01', sales: 7.5 }],
      categoryKey: 'day',
      valueKey: 'sales',
    });
    expect(await chart.exportXlsx()).toBe(true);
    const sheet = await readSheet(blobs[0]!);
    expect(sheet).toContain('<v>45352</v>');
    expect(sheet).toContain('<v>7.5</v>');
  });

  it('writes pie values and shares as numeric cells', async () => {
    const chart = await mount<WarPieChart>('war-pie-chart', {
      data: [
        ['North', 30],
        ['South', 10],
      ],
    });
    await chart.exportXlsx();
    const sheet = await readSheet(blobs[0]!);
    for (const cell of ['<v>30</v>', '<v>75</v>', '<v>25</v>'])
      expect(sheet).toContain(cell);
    expect(sheet).not.toMatch(
      /t="(?:s|inlineStr|str)"[^>]*>(?:<is>)?<[tv]>75</u,
    );
  });
});
