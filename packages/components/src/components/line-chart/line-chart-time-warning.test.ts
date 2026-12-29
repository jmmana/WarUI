// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import { setDevMode } from '../../base/dev-warn.js';
import type { WarLineChart } from './war-line-chart.js';

async function settle(chart: WarLineChart): Promise<void> {
  for (let i = 0; i < 4; i++) {
    await chart.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

afterEach(() => {
  setDevMode(false);
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('unreadable times', () => {
  it('are warned about once per data, also when the chart draws again', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    const rows = () => [
      { category: '2024-03-01', value: 1 },
      { category: 'bogus', value: 2 },
      { category: 'nope', value: 3 },
      { category: '2024-03-02', value: 4 },
    ];
    for (let mount = 0; mount < 2; mount++) {
      warn.mockClear();
      const chart = document.createElement('war-line-chart');
      Object.assign(chart, {
        label: 'Sales',
        width: 600,
        xAxis: { type: 'time' },
        data: rows(),
      });
      document.body.append(chart);
      await settle(chart);
      chart.requestUpdate();
      await settle(chart);
      expect(warn.mock.calls.flat()).toEqual([
        '[war-line-chart] Some x values are not valid times and were left out',
      ]);
    }
  });
});
