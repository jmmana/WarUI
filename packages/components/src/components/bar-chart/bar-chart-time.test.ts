import { describe, expect, it } from 'vitest';
import {
  formatDuration,
  formatTime,
  fromLocal,
  timeTicks,
  toMs,
} from './bar-chart-time.js';

describe('time values', () => {
  it('accepts dates, epoch ms and ISO strings', () => {
    const ms = Date.UTC(2024, 0, 2);
    expect(toMs(new Date(ms))).toBe(ms);
    expect(toMs(ms)).toBe(ms);
    expect(toMs('2024-01-02')).toBe(ms);
    expect(toMs('2024-01-02T00:00:00Z')).toBe(ms);
    expect(toMs('nope')).toBeNaN();
  });
  it('month ticks follow months of different lengths', () => {
    const ticks = timeTicks(
      Date.UTC(2024, 0, 15),
      Date.UTC(2024, 5, 20),
      6,
      'UTC',
      'month',
    );
    expect(ticks.map((t) => new Date(t).toISOString().slice(0, 10))).toEqual([
      '2024-02-01',
      '2024-03-01',
      '2024-04-01',
      '2024-05-01',
      '2024-06-01',
    ]);
  });
  it('day ticks are local midnights and survive a DST change', () => {
    const zone = 'America/New_York';
    const ticks = timeTicks(
      Date.UTC(2024, 2, 8, 12),
      Date.UTC(2024, 2, 12, 12),
      6,
      zone,
      'day',
    );
    expect(ticks).toHaveLength(4);
    expect(new Set(ticks).size).toBe(4);
    const gaps = ticks.slice(1).map((t, i) => (t - ticks[i]!) / 3_600_000);
    expect(gaps).toEqual([24, 23, 24]);
    expect(formatTime(ticks[1]!, zone, 'time')).toBe('00:00');
  });
  it('week ticks start on Monday and zones shift the boundary', () => {
    const w = timeTicks(
      Date.UTC(2024, 0, 3),
      Date.UTC(2024, 0, 20),
      5,
      'UTC',
      'week',
    );
    expect(w.map((t) => new Date(t).getUTCDay())).toEqual([1, 1]);
    expect(fromLocal(2024, 0, 1, 0, 'Asia/Kolkata')).toBe(
      Date.UTC(2023, 11, 31, 18, 30),
    );
  });
  it('duration labels use the largest sensible units', () => {
    expect(formatDuration(3_600_000)).toBe('1h');
    expect(formatDuration(5_400_000)).toBe('1h 30m');
    expect(formatDuration(45_000)).toBe('45s');
    expect(formatDuration(0)).toBe('0s');
    expect(formatDuration(97_200_000)).toBe('1d 3h');
  });
});

describe('time axis in the chart', () => {
  it('draws floating bars on calendar ticks with zoned labels', async () => {
    const { mount, texts, all } = await import('./bar-chart-test-kit.js');
    const chart = await mount({
      data: [
        { task: 'Plan', start: '2024-01-10', end: '2024-02-15' },
        {
          task: 'Build',
          start: new Date(Date.UTC(2024, 1, 1)),
          end: Date.UTC(2024, 3, 1),
        },
      ],
      categoryKey: 'task',
      series: [
        { key: 'end', label: 'Span', valueStart: 'start', valueEnd: 'end' },
      ],
      orientation: 'horizontal',
      valueAxis: { type: 'time', timeInterval: 'month', timeZone: 'UTC' },
      width: 700,
    });
    expect(all(chart, '.bar')).toHaveLength(2);
    expect(texts(chart, '.value-tick').length).toBeGreaterThanOrEqual(3);
    expect(texts(chart, '.value-tick')[0]).toMatch(/Feb 1, 2024/);
    document.body.replaceChildren();
  });
  it('labels durations in the largest units', async () => {
    const { mount, texts } = await import('./bar-chart-test-kit.js');
    const chart = await mount({
      data: [{ month: 'a', sales: 5_400_000 }],
      valueAxis: { type: 'duration' },
    });
    expect(texts(chart, '.value-tick')).toContain('1h 30m');
    document.body.replaceChildren();
  });
});
