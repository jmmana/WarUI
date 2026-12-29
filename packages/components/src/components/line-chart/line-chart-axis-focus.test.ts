// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import { setDevMode } from '../../base/dev-warn.js';
import type { WarLineChart } from './war-line-chart.js';

// The layout is held in the browser only; this run loads lit's server build.
vi.mock('lit', async (original) => ({
  ...(await original<typeof import('lit')>()),
  isServer: false,
}));

const data = [
  { category: 'Jan', sales: 10, cost: 5 },
  { category: 'Feb', sales: 900, cost: null },
  { category: 'Mar', sales: 100, cost: 40 },
];
const series = [
  { yField: 'sales', name: 'Sales' },
  { yField: 'cost', name: 'Cost', axis: 'y2' },
];
const props = {
  xAxis: { title: { text: 'Month' }, focusable: true },
  yAxis: {
    title: { text: 'Revenue' },
    unit: 'USD',
    type: 'log',
    focusable: true,
  },
  y2Axis: { focusable: true, reverse: true },
};

async function settle(chart: WarLineChart): Promise<void> {
  for (let i = 0; i < 4; i++) {
    await chart.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

async function mount(extra: Record<string, unknown> = {}) {
  const chart = document.createElement('war-line-chart');
  Object.assign(chart, {
    label: 'Sales',
    width: 600,
    data,
    series,
    animation: false,
    ...props,
    ...extra,
  });
  document.body.append(chart);
  await settle(chart);
  const root = chart.shadowRoot!;
  const stops = () => [...root.querySelectorAll<SVGElement>('.axis-focus')];
  const stop = (id: string) =>
    root.querySelector<SVGElement>(`[data-axis-focus="${id}"]`)!;
  const panel = () =>
    root.querySelector('.axis-panel')?.textContent?.trim() ?? '';
  const press = async (id: string, key: string) => {
    stop(id).dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );
    await settle(chart);
    return panel();
  };
  const focus = async (id: string) => {
    stop(id).dispatchEvent(new FocusEvent('focus'));
    await settle(chart);
    return panel();
  };
  return { chart, root, stops, panel, press, focus };
}

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('focusable axes', () => {
  it('are tab stops in reading order, named by title and unit', async () => {
    const { stops } = await mount();
    const read = (name: string) => stops().map((s) => s.getAttribute(name));
    expect(read('data-axis-focus')).toEqual(['x', 'y', 'y2']);
    expect(read('tabindex')).toEqual(['0', '0', '0']);
    expect(read('aria-label')).toEqual(['Month', 'Revenue (USD)', 'Y axis 2']);
  });

  it('are none on a chart that did not ask', async () => {
    const { stops, root } = await mount({
      xAxis: {},
      yAxis: { title: 'Revenue' },
      y2Axis: {},
    });
    expect(stops()).toEqual([]);
    expect(root.querySelector('.axis-panel')).toBeNull();
  });

  it('say the type, the range and what is unusual', async () => {
    const { focus } = await mount();
    expect(await focus('y')).toMatch(
      /^Revenue \(USD\): logarithmic scale from .+ to .+\.$/,
    );
    const second = await focus('y2');
    expect(second).toContain('Y axis 2 is reversed. It has gaps.');
    expect(await focus('x')).toBe('Month: category scale from Jan to Mar.');
  });

  it('read their ticks with arrows, Home and End', async () => {
    const { chart, focus, press } = await mount();
    const move = vi.spyOn(chart, 'setActive');
    await focus('x');
    expect(await press('x', 'ArrowRight')).toBe('Jan');
    expect(await press('x', 'ArrowRight')).toBe('Feb');
    expect(await press('x', 'End')).toBe('Mar');
    expect(await press('x', 'ArrowLeft')).toBe('Feb');
    expect(await press('x', 'Home')).toBe('Jan');
    expect(move).not.toHaveBeenCalled();
    await focus('y');
    expect(await press('y', 'End')).toMatch(/USD$/);
  });

  it('read plain numbers and categories where the labels are blank', async () => {
    const { focus, press } = await mount({
      xAxis: { ...props.xAxis, labels: { formatter: () => '' } },
      yAxis: {
        ...props.yAxis,
        type: 'linear',
        labels: { formatter: () => '' },
      },
    });
    expect(await focus('y')).toMatch(/linear scale from 0 to [\d,]+\.$/);
    expect(await press('y', 'End')).toMatch(/^[\d,]+ USD$/);
    expect(await focus('x')).toBe('Month: category scale from Jan to Mar.');
  });

  it('give the focus back to the chart with Escape', async () => {
    const { root, press } = await mount();
    const focus = vi.spyOn(root.querySelector<SVGElement>('svg')!, 'focus');
    await press('y', 'Escape');
    expect(focus).toHaveBeenCalled();
  });

  it('take a description and a template in place of the summary', async () => {
    const { focus } = await mount({
      yAxis: { ...props.yAxis, description: 'Sales in dollars.' },
      accessibility: { axisSummaryTemplate: '{name} runs {min} to {max}' },
    });
    expect(await focus('y')).toBe('Sales in dollars.');
    expect(await focus('x')).toBe('Month runs Jan to Mar');
  });

  it('warn about a focusable axis without a title', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    await mount();
    expect(warn.mock.calls.flat().join(' ')).toContain('no `title`');
    setDevMode(false);
  });

  it('tell their unit and description without being focusable', async () => {
    const { root } = await mount({
      xAxis: {},
      yAxis: { unit: 'USD' },
      y2Axis: { description: 'Cost per month.' },
    });
    const id = root.querySelector('svg')!.getAttribute('aria-describedby')!;
    expect(root.getElementById(id)!.textContent).toContain(
      'USD. Cost per month.',
    );
  });
});
