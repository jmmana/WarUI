import { afterEach, describe, expect, it } from 'vitest';
import './full.js';

const data = [
  { label: 'Jan', m: 5, l80: 4, h80: 6, l95: 2, h95: 8 },
  { label: 'Feb', m: 7, l80: 6, h80: 8, l95: null, h95: null },
];
async function mount(tooltip?: Record<string, unknown>) {
  const chart = document.createElement('war-line-chart');
  const hovers: Record<string, unknown>[] = [];
  chart.addEventListener('war-band-hover', (e) =>
    hovers.push((e as CustomEvent<Record<string, unknown>>).detail),
  );
  Object.assign(chart, {
    label: 'Forecast',
    width: 420,
    animation: false,
    data,
    categoryKey: 'label',
    tooltip,
    series: [
      {
        id: 'm',
        yField: 'm',
        band: [
          { low: 'l80', high: 'h80' },
          { low: 'l95', high: 'h95' },
        ],
      },
    ],
  });
  document.body.append(chart);
  await chart.updateComplete;
  const press = async (key: string) => {
    chart
      .shadowRoot!.querySelector('svg[part="svg"]')!
      .dispatchEvent(new KeyboardEvent('keydown', { key }));
    await chart.updateComplete;
  };
  const text = () =>
    chart.shadowRoot!.querySelector('.tooltip .value')!.textContent!.trim();
  return { chart, hovers, press, text };
}
afterEach(() => (document.body.innerHTML = ''));

describe('band tooltip and hover', () => {
  it('LINE-A04-F17 keyboard moves report the bounds of every interval', async () => {
    const { hovers, press, text } = await mount({ showIntervals: true });
    await press('Home');
    expect(text()).toBe('5 (4 – 6) (2 – 8)');
    expect(hovers).toEqual([
      {
        seriesId: 'm',
        x: 'Jan',
        center: 5,
        low: 4,
        high: 6,
        intervals: [
          { low: 4, high: 6 },
          { low: 2, high: 8 },
        ],
      },
    ]);
    await press('ArrowRight');
    expect(text()).toBe('7 (6 – 8)');
    expect(hovers).toHaveLength(2);
  });

  it('LINE-A04-F17 bandFormat receives the whole payload', async () => {
    const { press, text } = await mount({
      bandFormat: (band: { x: string; intervals: unknown[] }) =>
        `${band.x}: ${band.intervals.length}`,
    });
    await press('Home');
    expect(text()).toBe('Jan: 2');
  });

  it('LINE-A04-F17 without showIntervals only the first band is listed', async () => {
    const { press, text } = await mount();
    await press('Home');
    expect(text()).toBe('5 (4 – 6)');
  });
});
