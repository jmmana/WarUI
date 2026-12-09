import {
  barChartExample,
  twoSeries,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F06',
  title: 'Stacked Bars with Total Line Overlay',
  description: 'A line of stack totals over stacked bars.',
  expectedBehavior:
    'Hiding a series lowers the line; percent mode removes it, as every total is 100%.',
  code: "  series: twoSeries, stacked: true, legend: true, combo: { series: [{ type: 'line', source: 'stackTotal', label: 'Total' }] },\n  setup: (chart, target) => button(target, 'Percent mode', () => (chart.layout = chart.layout === 'percent' ? 'stacked' : 'percent')),",
  props: {
    series: twoSeries,
    stacked: true,
    legend: true,
    combo: { series: [{ type: 'line', source: 'stackTotal', label: 'Total' }] },
    setup: (chart, target) =>
      button(
        target,
        'Percent mode',
        () =>
          (chart.layout = chart.layout === 'percent' ? 'stacked' : 'percent'),
      ),
  },
});
