import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import type { WarLineChart } from './war-line-chart.js';
import {
  type LineChartParts,
  linePartLoaders,
  lineParts,
} from './line-chart-parts.js';

const realLoaders = { ...linePartLoaders };
const names = Object.keys(realLoaders) as (keyof LineChartParts)[];

// Only the tests delay a part: the first transform of a module must not.
beforeAll(() => Promise.all(names.map((name) => realLoaders[name]())));

beforeEach(() => {
  for (const name of names) delete lineParts[name];
});

afterEach(() => {
  Object.assign(linePartLoaders, realLoaders);
  document.body.replaceChildren();
});

/** Holds the download of one part until the returned function is called. */
function holdPart(name: keyof LineChartParts): () => void {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  const real = realLoaders[name] as () => Promise<never>;
  const held: () => Promise<never> = () => gate.then(real);
  Object.assign(linePartLoaders, { [name]: held });
  return release;
}

/** Makes one part fail to download, and counts the attempts. */
function breakPart(name: keyof LineChartParts) {
  const loader = vi.fn(() => Promise.reject(new Error('offline')));
  Object.assign(linePartLoaders, { [name]: loader });
  return loader;
}

/** Lets the downloads and the updates that follow them finish. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

const rows = [
  { category: 'Jan', value: 1 },
  { category: 'Feb', value: 3 },
  { category: 'Mar', value: 2 },
];

/** A chart of its own, with the given properties. */
async function mount(props: Partial<WarLineChart> = {}) {
  const chart = document.createElement('war-line-chart');
  Object.assign(chart, { label: 'Sales', width: 600, data: rows, ...props });
  document.body.append(chart);
  await settle();
  const find = (selector: string) =>
    chart.shadowRoot!.querySelector<HTMLElement>(selector);
  const press = (key: string) =>
    find('svg')!.dispatchEvent(new KeyboardEvent('keydown', { key }));
  return { chart, find, press };
}

it('shows the first tooltip once its code arrives', async () => {
  const release = holdPart('interaction');
  const { chart, find } = await mount();
  chart.setActive(1);
  await settle();
  expect(find('.tooltip')).toBeNull();
  release();
  await settle();
  expect(find('.tooltip')!.getAttribute('data-index')).toBe('1');
});

it('takes every early key once, in order', async () => {
  const release = holdPart('interaction');
  const { find, press } = await mount();
  press('ArrowRight');
  press('ArrowRight');
  release();
  await settle();
  expect(find('.tooltip')!.getAttribute('data-index')).toBe('1');
});

it('runs an early reload once and keeps its rows', async () => {
  const release = holdPart('source');
  const source = vi.fn(() => Promise.resolve(rows));
  const { chart, find } = await mount({ source });
  expect(source).not.toHaveBeenCalled();
  expect(find('.status')).not.toBeNull();
  release();
  await settle();
  expect(source).toHaveBeenCalledOnce();
  expect(chart.categories).toHaveLength(3);
});

it('takes live data while a part loads and draws the latest', async () => {
  const release = holdPart('curves');
  const { chart, find } = await mount({ curve: 'monotoneX' });
  chart.appendPoints([{ category: 'Apr', value: 5 }]);
  await settle();
  expect(chart.categories).toHaveLength(4);
  expect(find('.axis-x')!.textContent).toContain('Apr');
  release();
  await settle();
  expect(find('path.line')!.getAttribute('d')).toContain('C');
});

it('draws no series on a scale that is still to come', async () => {
  const release = holdPart('axis');
  const { find } = await mount({ yAxis: { type: 'log' } });
  expect(find('path.line')).toBeNull();
  release();
  await settle();
  expect(find('path.line')).not.toBeNull();
});

it.each([
  ['data', { data: [['Jan', 1]] }],
  ['curves', { curve: 'monotoneX' }],
  [
    'stroke',
    {
      series: [
        {
          yField: 'value',
          stroke: { threshold: { value: 2, above: 'a', below: 'b' } },
        },
      ],
    },
  ],
  ['area', { series: [{ yField: 'value', area: true }] }],
  ['canvas', { markers: { renderer: 'canvas' } }],
  ['axis', { yAxis: { type: 'log' } }],
  ['source', { source: () => Promise.resolve(rows) }],
] as [keyof LineChartParts, Partial<WarLineChart>][])(
  'shows an error with Retry when "%s" fails, without looping',
  async (name, props) => {
    const loader = breakPart(name);
    const { chart, find } = await mount(props);
    await chart.updateComplete;
    expect(find('.status[role="alert"]')).not.toBeNull();
    const attempts = loader.mock.calls.length;
    await settle();
    expect(loader.mock.calls.length).toBe(attempts);
    Object.assign(linePartLoaders, { [name]: realLoaders[name] });
    find('.retry')!.click();
    await settle();
    expect(find('.status')).toBeNull();
    expect(chart.categories.length).toBeGreaterThan(0);
  },
);

it('reports a tooltip that cannot load, and Retry clears it', async () => {
  breakPart('interaction');
  const { find, press } = await mount();
  press('ArrowRight');
  await settle();
  expect(find('.status[role="alert"]')).not.toBeNull();
  expect(find('path.line')).not.toBeNull();
  linePartLoaders.interaction = realLoaders.interaction;
  find('.retry')!.click();
  await settle();
  expect(find('.status')).toBeNull();
  press('ArrowRight');
  await settle();
  expect(find('.tooltip')).not.toBeNull();
});

it('does not run the source again when another part is retried', async () => {
  breakPart('interaction');
  const source = vi.fn(() => Promise.resolve(rows));
  const { find, press } = await mount({ source });
  press('ArrowRight');
  await settle();
  find('.retry')!.click();
  await settle();
  expect(source).toHaveBeenCalledOnce();
});
