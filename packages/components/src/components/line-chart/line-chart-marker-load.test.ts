import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import type { WarLineChart } from './war-line-chart.js';
import { linePartLoaders, lineParts } from './line-chart-parts.js';

// The load on demand happens in the browser; this run loads lit's server build.
vi.mock('lit', async (original) => ({
  ...(await original<typeof import('lit')>()),
  isServer: false,
}));

const real = linePartLoaders.marks;

// Only the tests delay the part: the first transform of the module must not.
beforeAll(() => real());

beforeEach(() => {
  delete lineParts.marks;
});

afterEach(() => {
  linePartLoaders.marks = real;
  document.body.replaceChildren();
});

/** Holds the download of the marker options until the returned function is called. */
function holdMarks(): () => void {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  linePartLoaders.marks = () => gate.then(real);
  return release;
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 20));
const rows = [
  { category: 'a', value: 1 },
  { category: 'b', value: 3 },
];

async function mount(props: Record<string, unknown>): Promise<WarLineChart> {
  const chart = document.createElement('war-line-chart');
  Object.assign(chart, { label: 'Sales', width: 320, data: rows, ...props });
  document.body.append(chart);
  await settle();
  return chart;
}
const all = (chart: WarLineChart, selector: string) => [
  ...chart.shadowRoot!.querySelectorAll(selector),
];
const drawn = (chart: WarLineChart) => all(chart, '.series [part="marker"]');
const square = { markers: { shape: 'square', mode: 'always' } };

it('draws plain circles without downloading the marker options', async () => {
  const load = vi.fn(real);
  linePartLoaders.marks = load;
  const chart = await mount({ markers: { mode: 'always' } });
  expect(all(chart, '.series circle[part="marker"]')).toHaveLength(2);
  expect(load).not.toHaveBeenCalled();
});

it.each([
  ['a shape', square],
  ['a high contrast', { markers: { highContrast: true } }],
  ['a render callback', { markers: { render: () => ({ path: 'M0 0h1' }) } }],
  ['a style callback', { markers: { style: () => ({ size: 9 }) } }],
  ['a size field', { markers: { sizeField: 'value' } }],
  ['a record', { data: [{ ...rows[0], marker: { size: 9 } }, rows[1]] }],
])('holds the markers of %s until their code arrives', async (_, props) => {
  const release = holdMarks();
  const chart = await mount(props);
  expect(all(chart, '.line')).toHaveLength(1);
  expect(drawn(chart)).toHaveLength(0);
  release();
  await settle();
  expect(drawn(chart)).toHaveLength(2);
  expect(all(chart, '.legend .swatch')).toHaveLength(1);
});

it('falls back to circles when the download fails, and retries', async () => {
  linePartLoaders.marks = () => Promise.reject(new Error('offline'));
  const chart = await mount(square);
  expect(all(chart, '.series circle[part="marker"]')).toHaveLength(2);
  linePartLoaders.marks = real;
  all(chart, 'button')
    .find((b) => b.textContent.includes('Retry'))!
    .dispatchEvent(new MouseEvent('click'));
  await settle();
  expect(all(chart, '.series path[part="marker"]')).toHaveLength(2);
});
