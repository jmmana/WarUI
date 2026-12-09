import { afterEach, expect, it, vi } from 'vitest';
import { contrast } from './bar-chart-access.js';
import { hideForSpace } from './bar-chart-adapt.js';
import {
  createBarChartModel,
  getThemeTokens,
  registerTheme,
} from './bar-chart-theme.js';
import './war-bar-chart.js';

const data = ['alpha', 'beta', 'gamma'].map((category, i) => ({
  category,
  value: i + 1,
}));

afterEach(() => document.body.replaceChildren());

it('resolves themes and builds a headless model', () => {
  registerTheme({ name: 'a', extends: 'dark', tokens: { '--x': '1' } });
  registerTheme({ name: 'b', extends: 'a', tokens: { '--y': '2' } });
  expect(getThemeTokens('b')).toEqual({
    base: 'dark',
    tokens: { '--x': '1', '--y': '2' },
  });
  const model = createBarChartModel({
    data,
    categoryKey: 'category',
    series: [{ key: 'value' }],
    width: 300,
    height: 200,
  });
  expect(model.bars.map((b) => b.category)).toEqual(['alpha', 'beta', 'gamma']);
});

it('measures contrast and hides elements by priority', () => {
  const paint = (v: number) => `${'rg'}b(${v}, ${v}, ${v})`;
  expect(contrast(paint(0), paint(255))).toBeCloseTo(21);
  expect(
    hideForSpace(600, 200, {
      minPlotSize: { height: 100 },
      hidePriority: ['legend', 'toolbar'],
      neverHide: ['legend'],
    }).map((h) => h.element),
  ).toEqual(['toolbar']);
});

it('adds keys, themes the host and audits', async () => {
  const chart = document.createElement('war-bar-chart');
  Object.assign(chart, {
    data,
    accessibility: { typeAhead: true },
    appearance: { theme: 'dark' },
  });
  document.body.append(chart);
  await chart.updateComplete;
  await chart.featuresReady;
  await chart.updateComplete;
  expect(chart.dataset.warTheme).toBe('dark');
  const bar = () => chart.shadowRoot!.querySelector<SVGElement>('.bar')!;
  bar().dispatchEvent(new KeyboardEvent('keydown', { key: 'g' }));
  await vi.waitFor(() =>
    expect(chart.shadowRoot!.activeElement?.getAttribute('aria-label')).toMatch(
      /^gamma/,
    ),
  );
  expect(chart.audit().find((r) => r.criterion === '1.3.1')?.status).toBe(
    'fail',
  );
});
