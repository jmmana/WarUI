import {
  barChartExample,
  twoSeries,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F22',
  title: 'Print Layout Mode',
  description: 'Print styles hide controls and keep the chart on one page.',
  expectedBehavior:
    'Open print preview: the chart fits the page without toolbar or tooltip.',
  code: "  series: twoSeries, legend: true, toolbar: true, appearance: { autoPatterns: true },\n  setup: (_, target) => button(target, 'Print preview', () => window.print()),",
  props: {
    series: twoSeries,
    legend: true,
    toolbar: true,
    appearance: { autoPatterns: true },
    setup: (_, target) => button(target, 'Print preview', () => window.print()),
  },
});
