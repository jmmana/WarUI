import { describe, expect, it } from 'vitest';
import { WarBarChart } from './war-bar-chart.js';

describe('wrapper API parity', () => {
  it('getInstance returns the element and exposes the public methods', () => {
    const chart = document.createElement('war-bar-chart') as WarBarChart;
    expect(chart.getInstance()).toBe(chart);
    for (const name of ['describeLayout', 'getDataTable', 'getSecurityReport'])
      expect(typeof (chart as unknown as Record<string, unknown>)[name]).toBe(
        'function',
      );
  });
});
