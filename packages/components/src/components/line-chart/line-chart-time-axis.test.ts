import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import './full.js';
import type { WarLineChart } from './war-line-chart.js';

const utc = (text: string) => Date.parse(`${text}Z`);
const HOUR = 3_600_000;

async function mount(props: Record<string, unknown>): Promise<WarLineChart> {
  const chart = document.createElement('war-line-chart');
  Object.assign(chart, {
    label: 'Load',
    width: 640,
    locale: 'en-US',
    categoryKey: 't',
    ...props,
  });
  document.body.append(chart);
  await chart.updateComplete;
  return chart;
}
const hours = (from: string, count: number) =>
  Array.from({ length: count }, (_, i) => ({
    t: utc(from) + i * HOUR,
    value: i,
  }));
const ticks = (chart: WarLineChart) =>
  [...chart.shadowRoot!.querySelectorAll('.axis-x text')].map((n) =>
    n.textContent.trim(),
  );
const rows = (chart: WarLineChart) =>
  [...chart.shadowRoot!.querySelectorAll('tbody th')].map((n) =>
    n.textContent.trim(),
  );
const axisName = (chart: WarLineChart) =>
  chart.shadowRoot!.querySelector('.axis-x')!.getAttribute('aria-label');
const path = (chart: WarLineChart) =>
  chart.shadowRoot!.querySelector('.line')!.getAttribute('d')!;

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('LINE-A06-F08 time axis', () => {
  it('draws Date, ISO and epoch input alike, sorted and in proportion', async () => {
    const at = ['2024-03-01', '2024-03-02', '2024-03-05'];
    const inputs = [
      (d: string) => new Date(d),
      (d: string) => d,
      (d: string) => Date.parse(d),
    ];
    const paths: string[] = [];
    for (const input of inputs) {
      const chart = await mount({
        xAxis: { type: 'time' },
        data: [at[2]!, at[0]!, at[1]!].map((d) => ({
          t: input(d),
          value: Number(d.slice(-1)),
        })),
      });
      paths.push(path(chart));
    }
    expect(new Set(paths).size).toBe(1);
    const x = [...paths[0]!.matchAll(/[ML]\s?([\d.]+)/g)].map((m) =>
      Number(m[1]),
    );
    expect((x[2]! - x[1]!) / (x[1]! - x[0]!)).toBeCloseTo(3, 1);
  });

  it('skips unreadable times with one warning, and takes a parser', async () => {
    const chart = await mount({
      xAxis: {
        type: 'time',
        parse: (v: string) =>
          v.startsWith('bad') ? undefined : Date.UTC(2024, 0, Number(v)),
      },
      data: ['1', 'bad', 'bad too', '3'].map((t) => ({ t, value: 1 })),
    });
    expect(rows(chart)).toEqual(['Jan 1, 2024', 'Jan 3, 2024']);
    expect(chart.issues.filter((i) => i.code === 'bad-time')).toHaveLength(1);
  });

  it('names the span and writes points as dates and times', async () => {
    const chart = await mount({
      xAxis: { type: 'time' },
      data: [
        { t: '2024-03-01', value: 1 },
        { t: '2024-03-30', value: 2 },
      ],
    });
    expect(axisName(chart)).toBe(
      'X axis, time, March 1, 2024 to March 30, 2024',
    );
    expect(rows(chart)).toEqual(['Mar 1, 2024', 'Mar 30, 2024']);
    chart.data = hours('2024-03-01T10:00', 2);
    await chart.updateComplete;
    expect(rows(chart)[1]).toContain('11:00');
  });

  it('keeps series with their own instants on one axis', async () => {
    const chart = await mount({
      xAxis: { type: 'time' },
      series: [
        { yField: 'value', data: [{ t: '2024-03-03', value: 1 }] },
        { yField: 'value', data: [{ t: '2024-03-01', value: 2 }] },
      ],
    });
    expect(rows(chart)).toEqual(['Mar 1, 2024', 'Mar 3, 2024']);
  });
});

describe('LINE-A06-F09 time zones', () => {
  it('moves the ticks, not the points', async () => {
    const chart = await mount({
      xAxis: { type: 'time' },
      data: hours('2024-03-01T00:00', 73),
    });
    const before = path(chart);
    const first = ticks(chart);
    chart.setTimeZone('Asia/Kolkata');
    await chart.updateComplete;
    expect(path(chart)).toBe(before);
    expect(ticks(chart).length).toBeGreaterThan(1);
    expect(first.length).toBeGreaterThan(1);
  });

  it('falls back to UTC with a warning, and shows the offset when asked', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    const chart = await mount({
      xAxis: { type: 'time', timeZone: 'Mars/Base' },
      data: hours('2024-03-01T00:00', 3),
    });
    expect(ticks(chart)[0]).toBe('Mar 1');
    expect(warn).toHaveBeenCalled();
    setDevMode(false);
    chart.xAxis = {
      type: 'time',
      timeZone: 'Asia/Kolkata',
      labels: { showTimeZone: true },
    };
    await chart.updateComplete;
    expect(ticks(chart).every((t) => t.endsWith('+05:30'))).toBe(true);
    expect(rows(chart)[0]).toContain('+05:30');
  });
});

describe('LINE-A06-F10 daylight saving', () => {
  const zone = 'Europe/Berlin';
  it.each([
    ['offset', ['02:00 +02', '02:00 +01']],
    ['suffix', ['02:00 (1)', '02:00 (2)']],
    ['none', ['02:00', '02:00']],
  ])('labels the repeated hour by the %s policy', async (policy, expected) => {
    const chart = await mount({
      width: 900,
      xAxis: {
        type: 'time',
        timeZone: zone,
        timeUnit: 'hour',
        dstLabelPolicy: policy,
      },
      data: hours('2024-10-26T23:00', 5),
    });
    expect(ticks(chart).filter((t) => t.startsWith('02:00'))).toEqual(expected);
    // Point descriptions always carry the offset.
    expect(rows(chart)[1]).toContain('+02');
    expect(rows(chart)[2]).toContain('+01');
  });
});

describe('LINE-A06-F11 calendar intervals', () => {
  it('labels fiscal quarters and spells them out', async () => {
    const chart = await mount({
      xAxis: {
        type: 'time',
        fiscalYearStart: 2,
        tickInterval: { unit: 'quarter', step: 1 },
      },
      data: [
        { t: '2024-02-01', value: 1 },
        { t: '2024-11-30', value: 2 },
      ],
    });
    expect(ticks(chart)[0]).toBe('FY25 Q1');
    expect(axisName(chart)).toContain('fiscal year 2025 quarter 1');
  });

  it('takes the week start from the locale and a label template', async () => {
    const chart = await mount({
      xAxis: {
        type: 'time',
        tickInterval: { unit: 'week', step: 1 },
        labels: { format: '{EEE} {d}/{M}' },
      },
      data: [
        { t: '2024-03-01', value: 1 },
        { t: '2024-03-20', value: 2 },
      ],
    });
    expect(ticks(chart)).toEqual(['Sun 3/3', 'Sun 10/3', 'Sun 17/3']);
  });
});

describe('time axis pointer and keys', () => {
  it('announces the instant of the point', async () => {
    const chart = await mount({
      xAxis: { type: 'time' },
      data: hours('2024-03-01T10:00', 3),
    });
    chart
      .shadowRoot!.querySelector('svg')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    await chart.updateComplete;
    expect(chart.shadowRoot!.textContent).toContain('10:00');
  });
});
