import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import './full.js';
import { setDevMode } from '../../base/dev-warn.js';
import type { WarLineChart } from './war-line-chart.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  setDevMode(false);
});

const data = [10, 80, 20].map((v, i) => ({
  category: `${i}`,
  value: v,
  sd: -2,
}));

async function mount(props: object) {
  const chart: WarLineChart = document.createElement('war-line-chart');
  Object.assign(chart, { label: 'Sales', width: 600, data, ...props });
  document.body.append(chart);
  await chart.updateComplete;
  await chart.updateComplete;
  return chart;
}

const all = (chart: WarLineChart, selector: string) => [
  ...chart.shadowRoot!.querySelectorAll(selector),
];

const above = { yField: 'value', area: { layer: 'above' } };
const FILLS = '.frame > svg .fill-group path.area';

describe('LINE-A04-F19 fills above the lines of a canvas', () => {
  for (const props of [
    { renderer: 'canvas' },
    { markers: { renderer: 'canvas' } },
  ])
    it(`draws them over the canvas with ${JSON.stringify(props)}`, async () => {
      const chart = await mount({ ...props, series: [above] });
      const [fill] = all(chart, FILLS);
      const cover = fill!.closest('svg')!;
      expect(cover.getAttribute('class')).toBe('above-layer');
      expect(all(chart, FILLS)).toHaveLength(1);
      const canvas = chart.shadowRoot!.querySelector('canvas')!;
      expect(
        canvas.compareDocumentPosition(cover) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    });

  it('keeps one drawing for SVG lines and for fills below', async () => {
    const drawn = await mount({ series: [above] });
    expect(all(drawn, '.above-layer')).toHaveLength(0);
    const below = await mount({
      renderer: 'canvas',
      series: [{ yField: 'value', area: true }],
    });
    expect(all(below, '.above-layer')).toHaveLength(0);
    expect(all(below, FILLS)).toHaveLength(1);
    // A canvas with nothing over it writes no stray text beside it.
    const frame = below.shadowRoot!.querySelector('.frame')!;
    const loose = [...frame.childNodes].filter((n) => n.nodeType === 3);
    expect(loose.map((n) => n.textContent!.trim()).join('')).toBe('');
  });

  it('follows a change of renderer', async () => {
    const chart = await mount({ series: [above] });
    chart.renderer = 'canvas';
    await chart.updateComplete;
    expect(all(chart, '.above-layer path.area')).toHaveLength(1);
    chart.renderer = 'svg';
    await chart.updateComplete;
    expect(all(chart, FILLS)).toHaveLength(1);
    expect(all(chart, '.above-layer')).toHaveLength(0);
  });

  it('has no second drawing when the chart lies on its side', async () => {
    const chart = await mount({
      renderer: 'canvas',
      orientation: 'horizontal',
      series: [above],
    });
    expect(all(chart, 'svg[data-orientation]')).toHaveLength(1);
    expect(all(chart, 'canvas')).toHaveLength(1);
    expect(all(chart, '.above-layer')).toHaveLength(0);
    expect(all(chart, 'path.area')).toHaveLength(0);
  });

  it('gives them the forced-colors fallback too', async () => {
    const chart = await mount({
      renderer: 'canvas',
      a11y: { highContrast: true },
      series: [above],
    });
    const [fill] = all(chart, '.above-layer path.area');
    expect(fill!.getAttribute('style')).toMatch(/fill:url\(#.*forced-0\)/);
  });
});

describe('LINE-A04-F11 a negative spread', () => {
  const warned = async (band: object) => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await mount({ series: [{ yField: 'value', band }] });
    return warn.mock.calls.flat().join(' ');
  };

  it('says a computed band takes its size', async () => {
    const text = await warned({ compute: { spreadKey: 'sd' } });
    expect(text).toContain('a negative spread counts by its size');
    expect(text).not.toContain('lower bound above');
  });

  it('says what `spread` really does with it', async () => {
    const text = await warned({ spread: 'sd' });
    expect(text).toContain('puts the lower bound above the upper one');
    expect(text).not.toContain('counts by its size');
  });
});
