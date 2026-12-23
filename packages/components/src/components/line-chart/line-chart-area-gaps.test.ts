import { afterEach, describe, expect, it } from 'vitest';
import './war-line-chart.js';
import './full.js';
import type { WarLineChart } from './war-line-chart.js';

const rows = [1, 4, null, 6, 3].map((a, i) => ({
  category: `c${i}`,
  a,
  b: [2, 2, 2, null, 2][i],
  low: a === null ? null : a - 1,
  high: a === null ? null : a + 1,
}));

async function mount(
  series: Record<string, unknown>,
  other: Record<string, unknown> = {},
): Promise<WarLineChart> {
  const chart = document.createElement('war-line-chart');
  Object.assign(chart, {
    label: 'Sales',
    width: 420,
    animation: false,
    data: rows,
    series: [
      { id: 'a', yField: 'a', ...series },
      { id: 'b', yField: 'b', ...other },
    ],
  });
  document.body.append(chart);
  await chart.updateComplete;
  return chart;
}
/** How many separate pieces a fill has, and how many points its top edge has. */
function measure(chart: WarLineChart, selector: string) {
  const d = chart.shadowRoot!.querySelector(selector)!.getAttribute('d')!;
  return {
    pieces: d.match(/M/g)!.length,
    points: (d.match(/[ML]/g)!.length - d.match(/M/g)!.length * 0) / 2,
  };
}

describe('fills over missing values', () => {
  afterEach(() => document.body.replaceChildren());

  it.each([
    ['the default', {}, {}, 2, 4],
    ['series connect', { missing: 'connect' }, {}, 1, 4],
    ['series zero', { missing: 'zero' }, {}, 1, 5],
    ['area connect over a gap line', {}, { gapMode: 'connect' }, 1, 4],
    ['area zero over a gap line', {}, { gapMode: 'zero' }, 1, 5],
    [
      'area break over a zero line',
      { missing: 'zero' },
      { gapMode: 'break' },
      2,
      4,
    ],
  ])('LINE-A04-F15 follows %s', async (_, series, area, pieces, points) => {
    const chart = await mount({ ...series, area });
    expect(measure(chart, 'path.area')).toEqual({ pieces, points });
  });

  it.each([
    ['gapMode break', { gapMode: 'break' }, 2],
    ['gapMode connect', { gapMode: 'connect' }, 1],
    ['gapMode zero', { gapMode: 'zero' }, 1],
    ['missing connect', { missing: 'connect' }, 1],
    // As 2.0.0 drew it: the bounds of a zeroed line are still missing.
    ['missing zero', { missing: 'zero' }, 2],
  ])('LINE-A04-F15 gives a band %s', async (_, mode, pieces) => {
    const chart = await mount({ ...mode, band: { low: 'low', high: 'high' } });
    expect(measure(chart, 'path.band').pieces).toBe(pieces);
  });

  it('LINE-A04-F15 breaks a fill between series at the gaps of either', async () => {
    const chart = await mount({ area: { between: 'b' } });
    // a is missing at 2 and b at 3: what is left of each side of them.
    expect(measure(chart, 'path.area')).toEqual({ pieces: 1, points: 2 });
  });
});
