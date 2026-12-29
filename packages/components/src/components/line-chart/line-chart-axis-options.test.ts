// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import type { WarLineChart } from './war-line-chart.js';
import { setDevMode } from '../../base/dev-warn.js';

// The layout is held in the browser only; this run loads lit's server build.
vi.mock('lit', async (original) => ({
  ...(await original<typeof import('lit')>()),
  isServer: false,
}));

const rows = [
  { category: 'a', value: 10 },
  { category: 'b', value: 200 },
  { category: 'c', value: 30 },
];

async function settle(chart: WarLineChart): Promise<void> {
  for (let i = 0; i < 4; i++) {
    await chart.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

async function mount(props: Record<string, unknown>): Promise<WarLineChart> {
  const chart = document.createElement('war-line-chart');
  Object.assign(chart, {
    label: 'Sales',
    width: 600,
    data: rows,
    animation: false,
    ...props,
  });
  document.body.append(chart);
  await settle(chart);
  return chart;
}

const root = (chart: WarLineChart) => chart.shadowRoot!;
const described = (chart: WarLineChart) => {
  const id = root(chart).querySelector('svg')!.getAttribute('aria-describedby');
  return id ? root(chart).getElementById(id)!.textContent : '';
};
const labelAt = (chart: WarLineChart) =>
  [...root(chart).querySelectorAll('.axis-x text')].map((text) =>
    Math.round(Number(text.getAttribute('x'))),
  );
const spoken = async (chart: WarLineChart, ...keys: string[]) => {
  const svg = root(chart).querySelector('svg')!;
  for (const key of keys) {
    svg.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    await settle(chart);
  }
  return root(chart).querySelector('[aria-live]')!.textContent.trim();
};

afterEach(() => {
  setDevMode(false);
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('category axis (LINE-A06-F06)', () => {
  it('shows a listed category without data as an empty slot and a gap', async () => {
    const chart = await mount({
      xAxis: { categoryOrder: ['a', 'x', 'b', 'c'] },
    });
    expect(chart.getAxis('x').getDomain()).toEqual(['a', 'x', 'b', 'c']);
    const line = root(chart).querySelector('.series path.line')!;
    expect(line.getAttribute('d')!.match(/M/g)!.length).toBeGreaterThan(1);
  });

  it('merges a repeated category and warns', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const chart = await mount({ data: [...rows, { category: 'a', value: 5 }] });
    expect(chart.getAxis('x').getDomain()).toEqual(['a', 'b', 'c']);
    expect(String(warn.mock.calls[0]?.[0])).toContain('more than once');
  });

  it('keeps bandPadding slots free at both ends', async () => {
    const between = labelAt(await mount({}));
    const half = labelAt(await mount({ xAxis: { bandPadding: 0.5 } }));
    const edge = labelAt(await mount({ xAxis: { placement: 'edge' } }));
    const none = labelAt(await mount({ xAxis: { bandPadding: 0 } }));
    const wide = labelAt(await mount({ xAxis: { bandPadding: 2 } }));
    expect(half).toEqual(between);
    expect(none).toEqual(edge);
    expect(wide[0]!).toBeGreaterThan(between[0]!);
    expect(wide[2]!).toBeLessThan(between[2]!);
  });

  it('says the category first on a chart that declares the axis a category one', async () => {
    const plain = await mount({});
    expect(await spoken(plain, 'ArrowRight', 'ArrowUp')).toBe('value, a: 10');
    const typed = await mount({ xAxis: { type: 'category' } });
    expect(await spoken(typed, 'ArrowRight', 'ArrowUp')).toBe('a, value: 10');
  });
});

describe('values beyond a hard bound (LINE-A06-F03)', () => {
  it('tells a screen reader which value is beyond the axis', async () => {
    const chart = await mount({
      yAxis: { min: 0, max: 100, overflow: 'clamp' },
    });
    expect(described(chart)).toContain(
      'value, b: 200, value exceeds axis maximum.',
    );
    expect(await spoken(chart, 'ArrowRight', 'ArrowRight', 'ArrowUp')).toBe(
      'value, b: 200, value exceeds axis maximum',
    );
  });

  it('cuts the series at the plot under overflow clip', async () => {
    const chart = await mount({ yAxis: { min: 0, max: 100, overflow: 'clip' } });
    const clip = root(chart).querySelector('clipPath[id$="-plot"] rect')!;
    expect(Number(clip.getAttribute('height'))).toBe(chart['plotBox'].height);
    const styles = [...root(chart).querySelectorAll('style')];
    expect(styles.map((style) => style.textContent).join('')).toContain(
      '-plot)',
    );
    expect(chart.getAxis('y').getDomain()).toEqual([0, 100]);
    expect(described(chart)).toContain('value exceeds axis maximum');
  });

  it('names a value below the minimum too', async () => {
    const chart = await mount({ yAxis: { min: 20, overflow: 'clamp' } });
    expect(described(chart)).toContain('value is below axis minimum');
  });

  it('adds nothing to a chart that draws past its bounds as before', async () => {
    const chart = await mount({ yAxis: { min: 0, max: 100 } });
    expect(described(chart)).toBe('');
    expect(root(chart).querySelector('clipPath[id$="-plot"]')).toBeNull();
  });
});

describe('reversed axes (LINE-A06-F17)', () => {
  it('names the reversed axes in the description', async () => {
    const chart = await mount({
      yAxis: { reverse: true },
      xAxis: { reverse: true },
    });
    expect(described(chart)).toContain('Y axis is reversed.');
    expect(described(chart)).toContain('X axis is reversed.');
  });

  it('moves the arrow keys in data order on a reversed axis', async () => {
    const chart = await mount({ xAxis: { reverse: true } });
    expect(await spoken(chart, 'ArrowRight', 'ArrowUp')).toBe('value, a: 10');
    expect(await spoken(chart, 'ArrowRight')).toContain('a');
  });
});
