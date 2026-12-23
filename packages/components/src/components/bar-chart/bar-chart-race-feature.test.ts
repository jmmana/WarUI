/** The race motion arrives with `race`; a chart without it, or whose load fails, still draws. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineFeatures, featureModule } from '../../base/features.js';
import { WarBarChart } from './war-bar-chart.js';

const data = [
  { category: 'a', value: 1 },
  { category: 'b', value: 2 },
];
const swapped = [
  { category: 'a', value: 3 },
  { category: 'b', value: 2 },
];

async function mount(
  props: Record<string, unknown>,
  tag = 'war-bar-chart',
): Promise<{ chart: WarBarChart; moved: () => number }> {
  const chart = document.createElement(tag) as WarBarChart;
  let count = 0;
  chart.addEventListener('war-transition-start', () => count++);
  Object.assign(chart, { data, width: 400, ...props });
  document.body.append(chart);
  await vi.dynamicImportSettled();
  await chart.updateComplete;
  return { chart, moved: () => count };
}

const original: unknown = Reflect.get(SVGElement.prototype, 'animate');
afterEach(() => {
  document.body.replaceChildren();
  Object.assign(SVGElement.prototype, { animate: original });
});

describe('war-bar-chart race feature', () => {
  it('is not requested without race', async () => {
    const { chart } = await mount({});
    expect(featureModule(chart, 'race')).toBeUndefined();
  });

  it('slides the bars that change rank once it has loaded', async () => {
    SVGElement.prototype.animate = () =>
      ({
        finished: Promise.resolve(),
        cancel: () => undefined,
      }) as unknown as Animation;
    const { chart, moved } = await mount({ race: { sortBy: 'value' } });
    expect(featureModule(chart, 'race')).toBeDefined();
    chart.appendData(swapped);
    await chart.updateComplete;
    expect(moved()).toBe(1);
  });

  it('draws and updates the chart when its code cannot load', async () => {
    class Offline extends WarBarChart {
      static override features = defineFeatures<typeof WarBarChart.features>({
        ...WarBarChart.features,
        race: {
          props: { race: undefined },
          load: () => Promise.reject(new Error('offline')),
        },
      });
    }
    customElements.define('war-bar-chart-offline-race', Offline);
    const { chart, moved } = await mount(
      { race: { sortBy: 'value' } },
      'war-bar-chart-offline-race',
    );
    chart.appendData(swapped);
    await chart.updateComplete;
    // The two appended records draw beside the first two.
    expect(chart.shadowRoot!.querySelectorAll('[part~="bar"]')).toHaveLength(4);
    expect(moved()).toBe(0);
  });
});
