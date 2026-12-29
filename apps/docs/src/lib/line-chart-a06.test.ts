import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { WarLineChart } from '@warlockcode/warui';
import f01 from '../examples/line-chart/LINE-A06-F01.js';
import f02 from '../examples/line-chart/LINE-A06-F02.js';
import f04 from '../examples/line-chart/LINE-A06-F04.js';
import f07 from '../examples/line-chart/LINE-A06-F07.js';
import f08 from '../examples/line-chart/LINE-A06-F08.js';
import f09 from '../examples/line-chart/LINE-A06-F09.js';
import f10 from '../examples/line-chart/LINE-A06-F10.js';
import f12 from '../examples/line-chart/LINE-A06-F12.js';
import f15 from '../examples/line-chart/LINE-A06-F15.js';
import f18 from '../examples/line-chart/LINE-A06-F18.js';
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
  const text = (selector: string) =>
    [...chart.shadowRoot!.querySelectorAll(selector)]
      .map((node) => node.textContent!.trim())
      .join(' ');
  return { chart, set, press, text, x, y };
}

// The first render imports the whole package: slow when cold on a loaded machine,
// so it is paid here and not inside the first test's timeout.
beforeAll(async () => {
  await import('@warlockcode/warui');
}, 120_000);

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

  it('F01, F02 and F04 change the domain from their controls', async () => {
    const first = await open(f01);
    await first.set('dataset', 'all negative');
    expect(first.y()[1]).toBeLessThanOrEqual(0);
    const nice = await open(f02);
    await nice.set('nice', false);
    expect(nice.y()).toEqual([13, 983]);
    await nice.set('tickValues', '100, 900');
    await nice.set('tickInterval', '250');
    await nice.set('tickCount', '8');
    await nice.set('height', '200');
    expect(nice.chart.height).toBe(200);
    const padded = await open(f04);
    const before = padded.y()[1] as number;
    await padded.set('end padding', '40');
    expect(padded.y()[1]).toBeGreaterThan(before);
    await padded.set('unit', 'pixel');
    await padded.set('start padding', '10');
    await padded.set('nice', true);
    await padded.set('marker size', '10');
    expect(padded.chart.yAxis?.padding).toEqual({
      start: 10,
      end: 40,
      unit: 'pixel',
    });
  });

  it('F07 to F10 drive the category and time axes', async () => {
    const labels = await open(f07);
    await labels.set('overflow', 'truncate');
    await labels.set('rotation', '-45');
    await labels.set('maxWidth', '60');
    await labels.set('width', '800');
    expect(labels.chart.xAxis?.labels).toEqual({
      overflow: 'truncate',
      rotation: -45,
      maxWidth: 60,
    });
    const time = await open(f08);
    await time.set('visible span', '5 years');
    await time.set('input format', 'ISO');
    await time.set('timeUnit', 'year');
    await time.set('minUnit', 'day');
    expect(time.text('.axis-x text')).toContain('2027');
    const zones = await open(f09);
    await zones.set('timeZone', 'Asia/Kolkata');
    await zones.set('showTimeZone', true);
    expect(zones.chart.xAxis?.timeZone).toBe('Asia/Kolkata');
    expect(zones.text('.axis-x text')).toContain('+05:30');
    const summer = await open(f10);
    expect(summer.text('.axis-x text')).toContain('+');
    await summer.set('transition', 'spring forward');
    await summer.set('timeZone', 'America/New_York');
    await summer.set('dstLabelPolicy', 'none');
    await summer.set('hour ticks', false);
    expect(summer.chart.xAxis?.timeUnit).toBe('auto');
  });

  it('F12 and F15 write log and locale ticks', async () => {
    const log = await open(f12);
    await log.set('logBase', '2');
    await log.set('minorTicks', false);
    await log.set('nonPositive', 'error');
    await log.set('label format', 'compact');
    await log.press('Inject zero');
    expect(log.text('.axis-error')).not.toBe('');
    const local = await open(f15);
    await local.set('locale', 'de-DE');
    await local.set('number style', 'currency');
    await local.set('decimal places', '1');
    expect(local.text('.axis-y text')).toMatch(/\d,\d\s\$/);
    await local.set('number style', 'compact');
    await local.set('custom formatter', true);
    expect(local.text('.axis-y text')).toContain('#0:');
  });

  it('F18 binds series to each axis and hides an empty one', async () => {
    const demo = await open(f18);
    const second = () => demo.chart.shadowRoot!.querySelector('.axis-y2');
    await demo.set('colorLink', false);
    await demo.set('second axis type', 'log');
    await demo.set('hide rate', true);
    expect(second()).toBeNull();
    await demo.set('keepWhenEmpty', true);
    expect(second()).not.toBeNull();
    await demo.set('hide rate', false);
    await demo.set('rate axis', 'y');
    await demo.set('spend axis', 'y2');
    expect(demo.chart.series).toMatchObject([{ axis: 'y2' }, { axis: 'y' }]);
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
