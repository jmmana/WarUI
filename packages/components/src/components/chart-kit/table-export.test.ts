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
});
