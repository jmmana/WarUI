import { afterEach, describe, expect, it } from 'vitest';
import './full.js';

const data = [
  { category: 'c0', m: 5, lo: 4, hi: 6, lo2: 2, hi2: 8 },
  { category: 'c1', m: 7, lo: 6, hi: 8, lo2: 4, hi2: 10 },
];
const line = {
  id: 'mean',
  yField: 'm',
  name: 'Mean',
  color: 'var(--war-color-danger)',
};
const range = {
  id: 'range',
  yField: 'm',
  noLine: true,
  linkedTo: 'mean',
  band: { low: 'lo', high: 'hi' },
};
async function mount(
  series: Record<string, unknown>[],
  legend?: Record<string, unknown>,
) {
  const chart = document.createElement('war-line-chart');
  const issues: string[] = [];
  chart.addEventListener('war-data-issue', (e) => {
    const { detail } = e as CustomEvent<{ issues: { code: string }[] }>;
    issues.push(...detail.issues.map((i) => i.code));
  });
  Object.assign(chart, {
    label: 'Model',
    width: 420,
    animation: false,
    data,
    series,
    legend,
  });
  document.body.append(chart);
  await chart.updateComplete;
  const all = (selector: string) => [
    ...chart.shadowRoot!.querySelectorAll(selector),
  ];
  const bands = () => all('svg[part="svg"] path.band');
  return { chart, issues, all, bands };
}
afterEach(() => (document.body.innerHTML = ''));

describe('bands linked to a line', () => {
  it('LINE-A04-F09 takes the line colour and one legend entry', async () => {
    const { chart, all, bands } = await mount([
      line,
      range,
      { ...range, id: 'wide', band: { low: 'lo2', high: 'hi2' } },
    ]);
    expect(all('.legend-item')).toHaveLength(1);
    expect(bands().map((b) => b.getAttribute('fill'))).toEqual([
      'var(--war-color-danger)',
      'var(--war-color-danger)',
    ]);
    expect(all('tbody tr:first-child td')).toHaveLength(1);
    chart.setSeriesVisibility('mean', false);
    await chart.updateComplete;
    expect(bands()).toHaveLength(0);
    chart.setSeriesVisibility('mean', true);
    await chart.updateComplete;
    expect(bands()).toHaveLength(2);
  });

  it('LINE-A04-F09 keeps its own colour when it sets one', async () => {
    const { bands } = await mount([
      line,
      { ...range, color: 'var(--war-color-info)' },
    ]);
    expect(bands()[0]!.getAttribute('fill')).toBe('var(--war-color-info)');
  });

  it('LINE-A04-F09 has its own entry with groupLinked off', async () => {
    const { all, bands } = await mount([line, range], { groupLinked: false });
    expect(all('.legend-item')).toHaveLength(2);
    expect(bands()[0]!.getAttribute('fill')).toBe('var(--war-color-danger)');
  });

  it('LINE-A04-F09 warns for a missing id and stands alone', async () => {
    const { all, bands, issues } = await mount([
      line,
      { ...range, linkedTo: 'nothing' },
    ]);
    expect(issues).toEqual(['missing-link']);
    expect(all('.legend-item')).toHaveLength(2);
    expect(bands()).toHaveLength(1);
  });

  it('LINE-A04-F09 ignores a circle of links', async () => {
    const { all, issues } = await mount([
      { ...range, id: 'a', linkedTo: 'b' },
      { ...range, id: 'b', linkedTo: 'a' },
    ]);
    expect(all('.legend-item')).toHaveLength(2);
    expect(issues).toEqual([]);
  });

  it('LINE-A04-F09 splits and joins again when groupLinked changes', async () => {
    const { chart, all, bands } = await mount([line, range]);
    for (const [groupLinked, count] of [
      [false, 2],
      [true, 1],
    ] as const) {
      chart.legend = { groupLinked };
      await chart.updateComplete;
      expect(all('.legend-item')).toHaveLength(count);
      expect(bands()).toHaveLength(1);
    }
  });
});
