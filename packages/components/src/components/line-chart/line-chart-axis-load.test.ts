import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import './war-line-chart.js';
import type { WarLineChart } from './war-line-chart.js';
import { linePartLoaders, lineParts } from './line-chart-parts.js';
import { isAxisStyled } from './line-chart-records.js';

// The layout is held in the browser only; this run loads lit's server build.
vi.mock('lit', async (original) => ({
  ...(await original<typeof import('lit')>()),
  isServer: false,
}));

const realAxis = linePartLoaders.axis;

// Only the tests delay the part: the first transform of the module must not.
beforeAll(() => realAxis());

beforeEach(() => {
  delete lineParts.axis;
});

afterEach(() => {
  linePartLoaders.axis = realAxis;
  document.body.replaceChildren();
});

/** Holds the download of the axis part until the returned function is called. */
function holdAxis(): () => void {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  linePartLoaders.axis = () => gate.then(realAxis);
  return release;
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

const rows = [
  { category: 'Department of planning', value: 0.12, share: 0.12 },
  { category: 'Department of finance', value: 0.34, share: 0.34 },
];
const second = [{ yField: 'share', name: 'Share', axis: 'y2' }];

async function mount(props: Record<string, unknown>): Promise<WarLineChart> {
  const chart = document.createElement('war-line-chart');
  Object.assign(chart, { label: 'Sales', width: 320, data: rows, ...props });
  document.body.append(chart);
  await settle();
  return chart;
}
const cells = (chart: WarLineChart) =>
  [...chart.shadowRoot!.querySelectorAll('tbody td')].map((n) =>
    n.textContent!.trim(),
  );

describe('second axis values follow their axis', () => {
  it('keeps the decimals once the axis part arrives', async () => {
    const release = holdAxis();
    const chart = await mount({ series: second, y2Axis: { nice: false } });
    release();
    await settle();
    expect(cells(chart)).toEqual(['0.12', '0.34']);
  });

  it('follows a change of y2Axis alone', async () => {
    const chart = await mount({
      series: second,
      y2Axis: { min: 0, max: 1000 },
    });
    chart.y2Axis = { min: 0, max: 0.5, tickInterval: 0.05 };
    await settle();
    expect(cells(chart)).toEqual(['0.12', '0.34']);
  });
});

describe('nothing is drawn on a layout that would change', () => {
  it.each([
    ['overflow', { xAxis: { labels: { overflow: 'rotate' } } }],
    ['maxWidth', { xAxis: { labels: { maxWidth: 40 } } }],
    ['maxLines', { xAxis: { labels: { maxLines: 3 } } }],
    ['autoSkip', { xAxis: { labels: { autoSkip: false } } }],
    ['x title', { xAxis: { title: 'Team' } }],
    ['y title', { yAxis: { title: 'Revenue' } }],
    ['padding', { yAxis: { padding: 0.2 } }],
  ])('%s: the line appears once, in its place', async (_, props) => {
    const release = holdAxis();
    const chart = await mount(props);
    const line = () => chart.shadowRoot!.querySelector('.line');
    expect(line()).toBeNull();
    release();
    await settle();
    const drawn = line()!.getAttribute('d');
    await settle();
    expect(line()!.getAttribute('d')).toBe(drawn);
  });

  it('draws plainly when the part fails', async () => {
    linePartLoaders.axis = () => Promise.reject(new Error('offline'));
    const chart = await mount({ yAxis: { title: 'Revenue' } });
    expect(chart.shadowRoot!.querySelector('.line')).not.toBeNull();
  });
});

it('LINE-A06-F05 says the axis is off zero without downloading a part', async () => {
  const chart = await mount({
    data: [{ category: 'a', value: 940 }],
    yAxis: { includeZero: false },
  });
  expect(isAxisStyled(chart as never)).toBe(false);
  expect(
    chart.shadowRoot!.querySelector('.axis-y')!.getAttribute('aria-label'),
  ).toContain('does not start at zero');
});
