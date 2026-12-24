import { afterEach, describe, expect, it } from 'vitest';
import './full.js';

const rows = Array.from({ length: 5000 }, (_, i) => ({
  category: `c${i}`,
  m: 10,
  lo: i === 2345 ? -40 : 8,
  hi: i === 1234 ? 90 : 12,
  gap: i === 3000 ? null : 12,
}));
async function getBandPath(series: Record<string, unknown>) {
  const chart = document.createElement('war-line-chart');
  Object.assign(chart, {
    label: 'Latency',
    width: 420,
    animation: false,
    data: rows,
    series: [{ id: 'm', yField: 'm', noLine: true, ...series }],
  });
  document.body.append(chart);
  await chart.updateComplete;
  return chart
    .shadowRoot!.querySelector('svg[part="svg"] path.band')!
    .getAttribute('d')!;
}
const getHeights = (d: string) =>
  [...d.matchAll(/[ML](-?[\d.]+)[ ,](-?[\d.]+)/g)].map((m) => Number(m[2]));
afterEach(() => (document.body.innerHTML = ''));

describe('thinned bands', () => {
  it('LINE-A04-F25 minmax keeps both extremes with far fewer points', async () => {
    const band = { low: 'lo', high: 'hi' };
    const full = await getBandPath({ band });
    const thin = await getBandPath({ band, decimation: 'minmax' });
    expect(getHeights(thin).length).toBeLessThan(getHeights(full).length / 2);
    expect(Math.min(...getHeights(thin))).toBe(Math.min(...getHeights(full)));
    expect(Math.max(...getHeights(thin))).toBe(Math.max(...getHeights(full)));
  });

  it('LINE-A04-F25 keeps the gaps', async () => {
    const d = await getBandPath({
      band: { low: 'lo', high: 'gap' },
      decimation: 'minmax',
    });
    expect(d.match(/M/g)).toHaveLength(2);
  });
});
