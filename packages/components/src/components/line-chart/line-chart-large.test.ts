import { describe, expect, it } from 'vitest';
import { getNiceDomain } from './line-chart-scale.js';
import { getExtent } from '../../base/get-extent.js';
import { getTickInstants } from './parts/time-labels.js';
import type { LineChartHost } from './line-chart-host.js';

const many = Array.from({ length: 200_000 }, (_, i) => i);

describe('data too long to spread into one call', () => {
  it('LINE-A03-F26 finds the ends of 200000 values', () => {
    expect(getExtent(many)).toEqual([0, 199_999]);
    expect(getExtent([])).toEqual([Infinity, -Infinity]);
    expect(getNiceDomain(many).max).toBe(200_000);
  });

  it('LINE-A06-F08 ticks a time axis of 200000 instants', () => {
    const start = Date.UTC(2024, 0, 1);
    const instants = many.map((i) => start + i * 60_000);
    const time = {
      zone: 'UTC',
      locale: 'en-US',
      weekStart: 0,
      fiscalYearStart: 1,
    };
    const chart = { xAxis: { type: 'time' } } as unknown as LineChartHost;
    const { found } = getTickInstants(chart, instants, 600, time);
    expect(found.length).toBeGreaterThan(2);
    expect(found.length).toBeLessThanOrEqual(12);
    expect(found[0]).toBeGreaterThanOrEqual(start);
    expect(found.at(-1)).toBeLessThanOrEqual(instants.at(-1)!);
  });
});
