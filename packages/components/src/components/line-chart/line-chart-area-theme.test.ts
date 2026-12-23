/** `theme.area`, the formula of computed bands and the paged table. */
import { afterEach, describe, expect, it } from 'vitest';
import type { WarLineChart } from './war-line-chart.js';
import './full.js';

async function mount(props: Record<string, unknown>) {
  const chart = document.createElement('war-line-chart');
  Object.assign(chart, {
    data: [
      { category: 'a', value: 1, up: 2, down: 1, lo: 0, hi: 3 },
      { category: 'b', value: 4, up: 1, down: 2, lo: 2, hi: 6 },
    ],
    width: 400,
    label: 'Test',
    animation: false,
    ...props,
  });
  document.body.append(chart);
  await chart.updateComplete;
  return chart;
}
const all = (c: WarLineChart, sel: string) => [
  ...c.shadowRoot!.querySelectorAll(sel),
];
const fills = (c: WarLineChart, name: string) =>
  all(c, 'svg[part="svg"] path.area, svg[part="svg"] path.band').map((p) =>
    p.getAttribute(name),
  );
afterEach(() => (document.body.innerHTML = ''));

describe('theme.area', () => {
  const theme = {
    area: {
      opacity: 0.6,
      colors: ['var(--war-color-info)', 'var(--war-color-success)'],
    },
  };

  it('LINE-A04-F21 colours fills that have no option of their own', async () => {
    const c = await mount({
      theme,
      series: [
        { yField: 'value', area: true },
        { yField: 'hi', area: { color: 'var(--war-color-danger)' } },
        { type: 'range', lowKey: 'lo', highKey: 'hi' },
      ],
    });
    const [first, own, range] = fills(c, 'fill');
    expect(first).toContain('var(--war-color-info)');
    expect(own).toContain('var(--war-color-danger)');
    expect(range).toContain('var(--war-color-info)');
    expect(fills(c, 'fill-opacity')).toEqual(['0.6', '0.6', '0.6']);
  });

  it('LINE-A04-F21 gives way to options and keeps the string theme', async () => {
    const c = await mount({
      theme,
      defaults: { area: { opacity: 0.3 } },
      series: [{ yField: 'value', area: true }],
    });
    expect(fills(c, 'fill-opacity')).toEqual(['0.3']);
    c.theme = 'dark';
    await c.updateComplete;
    expect(c.getAttribute('theme')).toBe('dark');
    expect(fills(c, 'fill')[0]).toContain('--war-line-area-color-1');
  });
});

describe('computed bands', () => {
  it('LINE-A04-F11 states an asymmetric formula and the raw values', async () => {
    const c = await mount({
      series: [
        {
          yField: 'value',
          band: {
            compute: {
              upperSpreadKey: 'up',
              lowerSpreadKey: 'down',
              multiplier: 2,
            },
          },
        },
      ],
    });
    expect(all(c, 'tbody td')[0]!.textContent.trim()).toBe(
      '1 (-1 – 5) [Series 1 +2up −2down, up = 2, down = 1]',
    );
  });
});

describe('large decimated data', () => {
  const data = Array.from({ length: 1200 }, (_, i) => ({
    category: String(i),
    lo: i,
    hi: i + 5,
  }));
  const series = [
    { type: 'range', lowKey: 'lo', highKey: 'hi', decimation: 'minmax' },
  ];

  it('LINE-A04-F25 pages the hidden table and reaches every row', async () => {
    const c = await mount({ data, series });
    const rows = () => all(c, 'tbody tr').length;
    expect(rows()).toBe(500);
    const more = () =>
      c.shadowRoot!.querySelector<HTMLButtonElement>('.table-more')!;
    expect(more().textContent).toBe('500 of 1200 rows. Show more');
    more().focus();
    expect(more().classList.contains('sr-only')).toBe(false);
    for (const shown of [1000, 1200]) {
      more().click();
      await c.updateComplete;
      expect(rows()).toBe(shown);
    }
    expect(more()).toBeNull();
  });

  it('LINE-A04-F25 writes the whole table without decimation', async () => {
    const c = await mount({
      data,
      series: [{ type: 'range', lowKey: 'lo', highKey: 'hi' }],
    });
    expect(all(c, 'tbody tr')).toHaveLength(1200);
  });
});

describe('tooltip', () => {
  it('LINE-A04-F17 a tap opens it and the next one closes it', async () => {
    const c = await mount({ series: [{ yField: 'value', area: true }] });
    const svg = c.shadowRoot!.querySelector('svg[part="svg"]')!;
    const tap = async () => {
      svg.dispatchEvent(new Event('pointerleave'));
      svg.dispatchEvent(new MouseEvent('click', { clientX: 100 }));
      await new Promise((done) => setTimeout(done));
      await c.updateComplete;
      return all(c, '.tooltip').length;
    };
    expect([await tap(), await tap(), await tap()]).toEqual([1, 0, 1]);
  });
});
