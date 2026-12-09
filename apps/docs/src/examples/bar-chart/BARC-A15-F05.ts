import {
  barChartExample,
  twoSeries,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F05',
  title: 'High-Contrast Theme and Forced-Colors Support',
  description: 'A high-contrast theme, plus system forced colors.',
  expectedBehavior: 'Bars gain 2px outlines and strong grid lines.',
  code: "  series: twoSeries, grid: true, appearance: { theme: 'high-contrast' },\n  setup: (chart, target) => button(target, 'Light theme', () => (chart.appearance = { theme: 'light' })),",
  props: {
    series: twoSeries,
    grid: true,
    appearance: { theme: 'high-contrast' },
    setup: (chart, target) =>
      button(
        target,
        'Light theme',
        () => (chart.appearance = { theme: 'light' }),
      ),
  },
});
