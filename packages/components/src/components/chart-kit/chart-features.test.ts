import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarPieChart } from '../pie-chart/war-pie-chart.js';
import { chartFeatureLoaders } from './chart-features.js';
import { warChartTestUtils } from './chart-test-utils.js';

const data = [
  { label: 'A', value: 50 },
  { label: 'B', value: 30 },
];
async function mount(props: Partial<WarPieChart> = {}) {
  const element = new WarPieChart();
  Object.assign(element, { data, noAnimation: true }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('token export (A08-F12)', () => {
  it('lists every token, one line each', async () => {
    const chart = await mount({ theme: 'dark' });
    const lines = (await chart.exportTokens()).split('\n');
    expect(lines).toContain(
      '--war-color-primary: ' +
        chart.style.getPropertyValue('--war-color-primary') +
        ';',
    );
    expect(
      lines.filter((l) => l.startsWith('--war-chart-color-')),
    ).toHaveLength(12);
  });
});

describe('writing mode (A09-F12)', () => {
  it('reflects the mode and the line height', async () => {
    const chart = await mount({ writingMode: 'vertical-rl', lineHeight: 1.8 });
    expect(chart.getAttribute('writing-mode')).toBe('vertical-rl');
    expect(chart.style.getPropertyValue('--war-chart-line-height')).toBe('1.8');
    chart.lineHeight = undefined;
    await chart.updateComplete;
    expect(chart.style.getPropertyValue('--war-chart-line-height')).toBe('');
  });
});

describe('lazy features (A11-F06)', () => {
  it('loads export code on first use and shows a placeholder', async () => {
    const real = chartFeatureLoaders.export;
    let release!: () => void;
    chartFeatureLoaders.export = () =>
      new Promise((resolve) => (release = () => void real().then(resolve)));
    const chart = await mount();
    expect(chart.loadedFeatures).toEqual([]);
    const pending = chart.loadFeature();
    await chart.updateComplete;
    expect(chart.shadowRoot!.querySelector('.feature')?.textContent).toMatch(
      /Loading/,
    );
    release();
    await pending;
    await chart.updateComplete;
    expect(chart.loadedFeatures).toEqual(['export']);
    expect(chart.shadowRoot!.querySelector('.feature')).toBeNull();
    chartFeatureLoaders.export = real;
  });
  it('falls back to a plain message when loading fails', async () => {
    const real = chartFeatureLoaders.export;
    chartFeatureLoaders.export = () => Promise.reject(new Error('offline'));
    const chart = await mount();
    const seen = vi.fn();
    chart.addEventListener('war-feature-error', seen);
    await expect(chart.toPNG()).rejects.toThrow('offline');
    await chart.updateComplete;
    expect(seen).toHaveBeenCalled();
    expect(chart.shadowRoot!.querySelector('.feature')?.textContent).toMatch(
      /could not be loaded/,
    );
    chartFeatureLoaders.export = real;
    await chart.loadFeature();
    expect(chart.loadedFeatures).toEqual(['export']);
  });
  it('loads at once when lazy is off', async () => {
    const chart = await mount({ lazy: false });
    await vi.waitFor(() => expect(chart.loadedFeatures).toEqual(['export']));
  });
});

describe('test utilities (A10-F12)', () => {
  it.each(['html', 'react', 'angular', 'vue', 'blazor'] as const)(
    'drive the chart from a %s handle',
    async (framework) => {
      const chart = await mount({ selectionMode: 'multiple' });
      const handle = {
        html: chart,
        react: { current: chart },
        angular: { nativeElement: chart },
        vue: { value: { $el: chart } },
        blazor: { element: chart },
      }[framework];
      const utils = warChartTestUtils(framework);
      await utils.setData(handle, [
        { label: 'X', value: 1 },
        { label: 'Y', value: 2 },
      ]);
      expect(utils.read(handle).items.map((i) => i.label)).toEqual(['X', 'Y']);
      await utils.interact(handle, 'select');
      expect(utils.read(handle).selected).toHaveLength(1);
      await utils.interact(handle, 'clear');
      expect(utils.read(handle).selected).toHaveLength(0);
    },
  );
  it('rejects a handle without a chart', () => {
    expect(() => warChartTestUtils().read({ current: null })).toThrow(
      /does not hold/,
    );
  });
});
