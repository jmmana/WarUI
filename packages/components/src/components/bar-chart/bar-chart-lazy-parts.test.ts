/** Delayed and failed loads of the features that change what the chart draws. */
import { afterEach, describe, expect, it } from 'vitest';
import { defineFeatures } from '../../base/features.js';
import { WarBarChart } from './war-bar-chart.js';

interface Gate {
  open: () => void;
  isBroken: boolean;
}

let serial = 0;

/** Mounts a chart whose `name` feature loads only when the returned gate opens. */
function mountGated(name: string, props: Record<string, unknown>) {
  const gate: Gate = { open: () => undefined, isBroken: false };
  const feature = WarBarChart.features[name as keyof typeof WarBarChart.features];
  const load = () =>
    new Promise<object>((resolve, reject) => {
      gate.open = () => {
        if (gate.isBroken) reject(new Error('offline'));
        else void feature.load().then(resolve);
      };
    });
  class Gated extends WarBarChart {
    static override features = defineFeatures<typeof WarBarChart.features>({
      ...WarBarChart.features,
      [name]: { props: feature.props, load },
    });
  }
  const tag = `war-bar-chart-gated-${++serial}`;
  customElements.define(tag, Gated);
  const chart = document.createElement(tag) as WarBarChart;
  Object.assign(chart, { data: [
      { label: 'a', value: 4, children: [{ label: 'b', value: 1 }] },
      { label: 'c', value: 2 },
    ], categoryKey: 'label', width: 400, ...props });
  document.body.append(chart);
  return { chart, gate };
}

const wait = () => new Promise((done) => setTimeout(done, 20));
const find = (chart: WarBarChart, selector: string) => chart.shadowRoot!.querySelector(selector);

afterEach(() => document.body.replaceChildren());

// A failed load is tried first: a module that loaded once stays registered.
describe.each([
  ['annotations', { referenceLines: [{ id: 'l', value: 2 }] }, '[data-annotation]'],
  ['encoding', { encoding: { scale: {}, legend: true } }, '.scale-key'],
  ['drill', { drilldown: { levels: [{}] } }, '[part~="bar"].drillable, .drillable'],
  ['editing', { editing: { enabled: true } }, '.edit-layer'],
  ['controls', { toolbar: true }, 'svg'],
  ['canvas', { performance: { renderMode: 'canvas', fallbackChain: ['canvas'] } }, 'canvas.paint, [part~="bar"]'],
  ['zoom', { zoom: { scrollbar: true, visibleCategories: 1 } }, '.track'],
])('lazy %s', (name, props, drawn) => {
  it('draws the chart without it after a failed load, then draws it on Retry', async () => {
    const { chart, gate } = mountGated(name, props);
    await wait();
    gate.isBroken = true;
    gate.open();
    await wait();
    expect(find(chart, '[part~="bar"]')).not.toBeNull();
    expect(find(chart, '[role="alert"]')!.textContent).toContain('could not load');
    gate.isBroken = false;
    (find(chart, '.retry') as HTMLButtonElement).click();
    await wait();
    gate.open();
    await wait();
    await chart.updateComplete;
    expect(find(chart, drawn)).not.toBeNull();
    expect(find(chart, '[role="alert"]')).toBeNull();
  });

  it('holds the first paint until the delayed load arrives', async () => {
    const { chart, gate } = mountGated(name, props);
    await wait();
    expect(find(chart, 'svg')).toBeNull();
    gate.open();
    await chart.updateComplete;
    expect(find(chart, drawn)).not.toBeNull();
  });
});

/** A painted chart that is then asked to drill, while the code is still on its way. */
async function mountDrilling() {
  const mounted = mountGated('drill', {});
  await mounted.chart.updateComplete;
  mounted.chart.drilldown = { levels: [{}] };
  const done = mounted.chart.drillDown('a');
  await wait();
  return { ...mounted, done };
}

describe('calls before the drill code arrives', () => {
  it('queues drillDown and opens the level once loaded', async () => {
    const { chart, gate, done } = await mountDrilling();
    gate.open();
    expect(await done).toBe(true);
    expect(chart.getDrillPath()).toEqual(['a']);
  });

  it('resolves false when the load fails', async () => {
    const { gate, done } = await mountDrilling();
    gate.isBroken = true;
    gate.open();
    expect(await done).toBe(false);
  });
});

describe('a feature asked for after the first paint', () => {
  it('leaves a running stream painting and repaints when it arrives', async () => {
    const { chart, gate } = mountGated('annotations', {});
    await chart.updateComplete;
    chart.referenceLines = [{ id: 'l', value: 2 }];
    await wait();
    chart.appendData({ label: 'z', value: 3 });
    chart.flush();
    await wait();
    expect(chart.shadowRoot!.querySelectorAll('[part~="bar"]')).toHaveLength(3);
    expect(find(chart, '[data-annotation]')).toBeNull();
    gate.open();
    await wait();
    expect(find(chart, '[data-annotation]')).not.toBeNull();
  });

  it('shows the note again when Retry fails a second time', async () => {
    const { chart, gate } = mountGated('annotations', { referenceLines: [{ id: 'l', value: 2 }] });
    for (let attempt = 0; attempt < 2; attempt++) {
      await wait();
      gate.isBroken = true;
      gate.open();
      await wait();
      expect(find(chart, '[role="alert"]')).not.toBeNull();
      (find(chart, '.retry') as HTMLButtonElement).click();
    }
  });
});
