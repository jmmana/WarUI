import { afterEach, expect, it, vi } from 'vitest';
import { orderPlugins } from './bar-chart-plugins.js';
import { shapePath } from './bar-chart-registry.js';
import { generateBarData, whenRendered } from './bar-chart-testing.js';
import './war-bar-chart.js';

afterEach(() => document.body.replaceChildren());

it('orders plugins, rejects bad shapes and repeats seeded data', () => {
  const ids = orderPlugins([
    { id: 'a', dependencies: ['b'] },
    { id: 'b', priority: 5 },
  ]).map((p) => p.id);
  expect(ids).toEqual(['b', 'a']);
  const bar = { x: 0, y: 0, width: 2, height: 3, value: 1 };
  const context = { ...bar, horizontal: false, category: 'a', series: 0 };
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  expect(shapePath(() => 'url(x)', context)).toBe('M0,0h2v3h-2Z');
  expect(warn).toHaveBeenCalled();
  warn.mockRestore();
  expect(generateBarData({ seed: 4 })).toEqual(generateBarData({ seed: 4 }));
});

it('updates by category, replaces options and isolates plugins', async () => {
  const chart = document.createElement('war-bar-chart');
  const onError = vi.fn();
  chart.addEventListener('war-plugin-error', onError);
  chart.data = [{ category: 'a', value: 1 }];
  chart.plugins = [
    {
      id: 'broken',
      draw: () => {
        throw new Error('no');
      },
    },
  ];
  document.body.append(chart);
  await whenRendered(chart);
  expect(chart.updateBar('a', { value: 9 })).toBe(true);
  expect(chart.updateBar('z', {})).toBe(false);
  await chart.updateComplete;
  expect(chart.getBars()[0]!.value).toBe(9);
  expect(onError).toHaveBeenCalled();
  chart.setOptions({ grid: true });
  chart.setOptions({ showValues: true }, { mode: 'replace' });
  expect([chart.grid, chart.showValues]).toEqual([false, true]);
});
