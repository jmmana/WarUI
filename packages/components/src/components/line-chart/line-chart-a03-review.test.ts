import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import './full.js';
import type { WarLineChart } from './war-line-chart.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const data = [10, 80, 20, 70].map((value, i) => ({ category: `${i}`, value }));

/** A chart with one series, after its first update. */
async function mount(props: Partial<WarLineChart> = {}) {
  const chart: WarLineChart = document.createElement('war-line-chart');
  Object.assign(chart, { label: 'Sales', width: 600, data, ...props });
  document.body.append(chart);
  await chart.updateComplete;
  return chart;
}

const getPath = (chart: WarLineChart) =>
  chart.shadowRoot!.querySelector('path.line')!.getAttribute('d');

/** A screen whose density can change: the listeners it has, and a trigger. */
function stubScreen() {
  const listeners = new Set<() => void>();
  vi.stubGlobal('devicePixelRatio', 1);
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: false,
    addEventListener: (_: string, run: () => void) => {
      if (query.includes('resolution')) listeners.add(run);
    },
    removeEventListener: (_: string, run: () => void) => listeners.delete(run),
  }));
  const change = (ratio: number) => {
    vi.stubGlobal('devicePixelRatio', ratio);
    for (const run of [...listeners]) run();
  };
  return { listeners, change };
}

describe('line chart review fixes (A03)', () => {
  it('copies no drawn element when the series change', async () => {
    const chart = await mount({ series: [{ yField: 'value' }] });
    const clone = vi.spyOn(Element.prototype, 'cloneNode');
    chart.series = [{ yField: 'value', name: 'Other' }];
    await chart.updateComplete;
    const copied = clone.mock.contexts.filter((el) =>
      (el as Element).hasAttribute?.('data-curve'),
    );
    expect(copied).toHaveLength(0);
  });

  for (const [what, redraw] of [
    ['new data', { data: [...data].reverse() }],
    ['a new size', { width: 400 }],
  ] as const)
    it(`does not put an old line back when ${what} arrives during a morph`, async () => {
      const chart = await mount({ animation: { duration: 80 } });
      chart.curve = 'stepAfter';
      await chart.updateComplete;
      Object.assign(chart, redraw);
      await chart.updateComplete;
      const fresh = getPath(chart);
      await new Promise((resolve) => setTimeout(resolve, 200));
      expect(getPath(chart)).toBe(fresh);
    });

  it('listens to the screen density only while on the page', async () => {
    const screen = stubScreen();
    const chart = await mount({
      series: [{ yField: 'value', stroke: { width: 1, crisp: true } }],
    });
    expect(screen.listeners.size).toBe(1);
    chart.remove();
    expect(screen.listeners.size).toBe(0);
    // The density changed while it was away: it is drawn again on return.
    screen.change(2);
    const before = getPath(chart);
    document.body.append(chart);
    await chart.updateComplete;
    expect(screen.listeners.size).toBe(1);
    await vi.waitFor(() => expect(getPath(chart)).not.toBe(before));
  });

  it('follows each change of density', async () => {
    const screen = stubScreen();
    const chart = await mount({
      series: [{ yField: 'value', stroke: { width: 1, crisp: true } }],
    });
    for (const ratio of [2, 1]) {
      const before = getPath(chart);
      screen.change(ratio);
      await chart.updateComplete;
      expect(getPath(chart)).not.toBe(before);
      expect(screen.listeners.size).toBe(1);
    }
  });

  it('adds the colour scale to the legend only when asked', async () => {
    const valueGradient = [
      { value: 10, color: 'var(--war-color-primary)' },
      { value: 80, color: 'var(--war-color-danger)' },
    ];
    const scales = async (stroke: object) => {
      const chart = await mount({ series: [{ yField: 'value', stroke }] });
      return chart.shadowRoot!.querySelectorAll('.legend-scale').length;
    };
    expect(await scales({ valueGradient })).toBe(0);
    expect(await scales({ valueGradient, valueLegend: true })).toBe(1);
  });
});
