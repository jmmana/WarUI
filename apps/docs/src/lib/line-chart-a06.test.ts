import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarLineChart } from '@warlockcode/warui';
import f03 from '../examples/line-chart/LINE-A06-F03.js';
import f05 from '../examples/line-chart/LINE-A06-F05.js';
import f06 from '../examples/line-chart/LINE-A06-F06.js';
import f16 from '../examples/line-chart/LINE-A06-F16.js';
import f17 from '../examples/line-chart/LINE-A06-F17.js';
import f24 from '../examples/line-chart/LINE-A06-F24.js';
import f25 from '../examples/line-chart/LINE-A06-F25.js';

vi.mock('lit', async (original) => ({
  ...(await original<typeof import('lit')>()),
  isServer: false,
}));

async function open(example: typeof f03) {
  const target = document.createElement('div');
  document.body.append(target);
  await example.render(target);
  const chart = target.querySelector('war-line-chart') as WarLineChart;
  const settle = async () => {
    for (let i = 0; i < 3; i++) {
      await chart.updateComplete;
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
  };
  await settle();
  const control = (text: string) =>
    [...target.querySelectorAll('label')]
      .find((label) => label.textContent!.startsWith(text))!
      .querySelector('select, input') as HTMLInputElement;
  const set = async (text: string, value: string | boolean) => {
    const node = control(text);
    if (typeof value === 'boolean') node.checked = value;
    else node.value = value;
    node.dispatchEvent(
      new Event(node instanceof HTMLSelectElement ? 'change' : 'input'),
    );
    await settle();
  };
  const press = async (text: string) => {
    [...target.querySelectorAll('button')]
      .find((node) => node.textContent === text)!
      .click();
    await settle();
  };
  const y = () => chart.getAxis('y').getDomain();
  const x = () => chart.getAxis('x').getDomain();
  return { chart, set, press, x, y };
}

afterEach(() => document.body.replaceChildren());

describe('LINE-A06 examples', () => {
  it('F03 keeps hard bounds and lets soft ones grow', async () => {
    const demo = await open(f03);
    await demo.press('Inject spike');
    expect(demo.y()).toEqual([0, 100000]);
    await demo.set('overflow', 'expand');
    expect(demo.y()[1]).toBeGreaterThanOrEqual(180000);
  });

  it('F05 adds zero and a baseline of its own', async () => {
    const demo = await open(f05);
    expect(demo.y()[0]).toBeGreaterThan(0);
    await demo.set('includeZero', true);
    expect(demo.y()[0]).toBe(0);
    await demo.set('data', 'negative');
    expect(Math.abs(demo.y()[1] as number)).toBe(0);
    await demo.set('baseline', '-2000');
    expect(demo.y()[0]).toBeLessThanOrEqual(-2000);
  });

  it('F06 orders by list and by value', async () => {
    const demo = await open(f06);
    await demo.set('order', 'descending by value');
    expect(demo.x()[0]).toBe('South');
    await demo.set('order', 'explicit list');
    expect(demo.x()).toContain('Islands');
    await demo.set('bandPadding', '1');
    expect(demo.chart.xAxis?.bandPadding).toBe(1);
  });

  it('F16 moves the axes to each side', async () => {
    const demo = await open(f16);
    await demo.set('X position', 'top');
    await demo.set('Y position', 'right');
    await demo.set('offset', '20');
    expect(demo.chart.xAxis?.position).toBe('top');
    expect(demo.chart.yAxis).toEqual({ position: 'right', offset: 20 });
    await demo.set('orientation', 'horizontal');
    await demo.set('direction', 'rtl');
    expect(demo.chart.orientation).toBe('horizontal');
    expect(demo.chart.dir).toBe('rtl');
  });

  it('F24 streams, holds a domain and resets it', async () => {
    const demo = await open(f24);
    await demo.set('hysteresis', '0.3');
    await demo.set('animate', false);
    expect(demo.chart.yAxis).toEqual({ animate: false, domainHysteresis: 0.3 });
    await demo.press('One point');
    await demo.set('max', '300000');
    await demo.press('setDomain');
    expect(demo.chart.getAxis('y').getDomain()).toEqual([0, 300000]);
    await demo.press('resetDomain');
    expect(demo.chart.getAxis('y').getDomain()[1]).toBeLessThan(300000);
  });

  it('F25 offers a tab stop on each axis until it is turned off', async () => {
    const demo = await open(f25);
    const stops = () =>
      demo.chart.shadowRoot!.querySelectorAll('.axis-focus').length;
    // The axis code arrives after the first draw.
    await vi.waitFor(() => expect(stops()).toBe(3), { timeout: 3000 });
    await demo.set('axis type', 'linear');
    await demo.set('description', 'Net sales by month.');
    await demo.set('template', '{name} from {min}');
    expect(demo.chart.yAxis?.description).toBe('Net sales by month.');
    expect(demo.chart.accessibility?.axisSummaryTemplate).toBe(
      '{name} from {min}',
    );
    await demo.set('focusable', false);
    expect(stops()).toBe(0);
  });

  it('F17 reverses each axis of each type', async () => {
    const demo = await open(f17);
    await demo.set('reverse X', true);
    expect(demo.x()[0]).toBe('W8');
    for (const kind of ['log', 'time', 'category']) {
      await demo.set('axis type', kind);
      expect(demo.chart.yAxis?.reverse).toBe(false);
      expect(demo.chart.xAxis?.reverse).toBe(true);
    }
  });
});
